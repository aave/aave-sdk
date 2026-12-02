import type {
  AaveClient,
  SigningError,
  TimeoutError,
  TransactionError,
  TransactionExecutionResult,
  UnexpectedError as UnexpectedErrorType,
  ValidationError,
} from '@aave/client';
import { UnexpectedError } from '@aave/client';
import { prepareOrder, submitOrder } from '@aave/client/actions';
import type {
  Erc20Approval,
  InsufficientBalanceError,
  OrderApproval,
  OrderReceipt,
  OrderTransactionRequest,
  OrderTypedData,
  PositionSwapApproval,
  PrepareOrderRequest,
  QuoteExpiredError,
  SubmitOrderRequest,
} from '@aave/graphql';
import { okAsync, type ResultAsync, type Signature } from '@aave/types';

/**
 * What an order handler resolves to: the signature over typed data or a permit,
 * or the result of a transaction once it is mined.
 */
export type OrderHandlerResult = Signature | TransactionExecutionResult;

export type OrderHandlerError =
  | SigningError
  | TimeoutError
  | TransactionError
  | UnexpectedErrorType;

/**
 * Signs or sends one step of an order.
 *
 * Resolve typed data (`OrderTypedData`, an adapter approval, a permit) with its
 * signature, and a transaction with its result once mined.
 */
export type OrderHandler<TPlan> = (
  plan: TPlan,
) => ResultAsync<OrderHandlerResult, OrderHandlerError>;

export type OrderError =
  | OrderHandlerError
  | ValidationError<InsufficientBalanceError>
  | ValidationError<QuoteExpiredError>;

function isSignature(result: OrderHandlerResult): result is Signature {
  return typeof result === 'string';
}

export function trySignatureFrom(
  result: OrderHandlerResult,
): ResultAsync<Signature, UnexpectedErrorType> {
  return isSignature(result)
    ? okAsync(result)
    : UnexpectedError.from(
        'Expected the handler to return a signature',
      ).asResultAsync();
}

export function transactionFrom(
  result: OrderHandlerResult,
): ResultAsync<TransactionExecutionResult, UnexpectedErrorType> {
  return isSignature(result)
    ? UnexpectedError.from(
        'Expected the handler to send the transaction',
      ).asResultAsync()
    : okAsync(result);
}

type Approvals = Pick<
  PrepareOrderRequest,
  'permitSig' | 'adapterContractSignature'
>;

/**
 * Runs a quote's approvals in order, keeping the signatures `prepareOrder` takes.
 */
export function approve<
  TApproval extends Erc20Approval | PositionSwapApproval | OrderApproval,
>(
  approvals: ReadonlyArray<TApproval>,
  handler: OrderHandler<TApproval>,
): ResultAsync<Approvals, OrderHandlerError> {
  return approvals.reduce<ResultAsync<Approvals, OrderHandlerError>>(
    (previous, approval) =>
      previous.andThen((collected) =>
        handler(approval).andThen((result) => {
          const step: Erc20Approval | PositionSwapApproval | OrderApproval =
            approval;
          switch (step.__typename) {
            case 'Erc20Approval':
            case 'OrderErc20Approval':
              if (isSignature(result) && step.byPermit) {
                const permitSig: Approvals['permitSig'] = {
                  value: result,
                  deadline: step.byPermit.message.deadline,
                };
                return okAsync({ ...collected, permitSig });
              }
              return transactionFrom(result).map(() => collected);

            case 'PositionSwapAdapterContractApproval':
            case 'OrderAdapterApproval':
              return trySignatureFrom(result).map(
                (adapterContractSignature) => ({
                  ...collected,
                  adapterContractSignature,
                }),
              );

            case 'PositionSwapAdapterTransactionApproval':
            case 'OrderAdapterTransactionApproval':
              return transactionFrom(result).map(() => collected);
          }
        }),
      ),
    okAsync({}),
  );
}

const orderSubmittedListeners = new WeakMap<AaveClient, Set<() => void>>();

/**
 * Calls `listener` each time an order hook submits an order through `client`.
 * Returns the unsubscribe function.
 */
export function onOrderSubmitted(
  client: AaveClient,
  listener: () => void,
): () => void {
  let listeners = orderSubmittedListeners.get(client);
  if (!listeners) {
    listeners = new Set();
    orderSubmittedListeners.set(client, listeners);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Submits an order, sending its transaction when the backend returns one.
 */
export function submit(
  client: AaveClient,
  request: SubmitOrderRequest,
  handler: OrderHandler<OrderTransactionRequest>,
): ResultAsync<OrderReceipt, OrderError> {
  const notify = () => {
    for (const listener of orderSubmittedListeners.get(client) ?? []) {
      listener();
    }
  };
  return submitOrder(client, request).andThen((plan) => {
    notify();
    switch (plan.__typename) {
      case 'OrderTransactionRequest':
        // Again once mined: polls while it was pending may have found nothing.
        return handler(plan)
          .andThen(transactionFrom)
          .map(() => {
            notify();
            return plan.orderReceipt;
          });

      case 'OrderReceipt':
        return okAsync(plan);
    }
  });
}

/**
 * Prepares an order, has the handler sign it, and submits the signature with
 * the rotated quote id.
 */
export function signAndSubmit(
  client: AaveClient,
  request: PrepareOrderRequest,
  handler: OrderHandler<OrderTypedData | OrderTransactionRequest>,
): ResultAsync<OrderReceipt, OrderError> {
  return prepareOrder(client, request).andThen((order) =>
    handler(order.data)
      .andThen(trySignatureFrom)
      .andThen((signature) =>
        submit(
          client,
          { bySignature: { quoteId: order.newQuoteId, signature } },
          handler,
        ),
      ),
  );
}
