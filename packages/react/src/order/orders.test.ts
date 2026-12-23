import type { TransactionExecutionResult } from '@aave/client';
import {
  CancelOrderMutation,
  LeverageQuoteQuery,
  OrderStatusQuery,
  PendingOrdersQuery,
  PrepareCancelOrderQuery,
  PrepareOrderQuery,
  SubmitOrderMutation,
  SupplySwapQuoteQuery,
  TokenSwapQuoteQuery,
} from '@aave/graphql';
import {
  bigDecimal,
  chainId,
  evmAddress,
  okAsync,
  ResultAsync,
  signatureFrom,
  txHash,
} from '@aave/types';
import { act, waitFor } from '@testing-library/react';
import { graphql, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { renderHookWithinContext } from '../test-utils';
import { approve, type OrderHandlerResult } from './helpers';
import { useCancelOrder } from './useCancelOrder';
import { useLeverage } from './useLeverage';
import { useOrderStatus, usePendingOrders } from './useOrderStatus';
import { useSupplySwapOrder } from './usePositionSwapOrder';
import { useSupplySwapQuoteAction } from './useSwapQuotes';
import { useTokenSwapOrder } from './useTokenSwapOrder';

const user = evmAddress('0x000000000000000000000000000000000000dEaD');
const token = evmAddress('0x0000000000000000000000000000000000000001');
const signature = signatureFrom(`0x${'ab'.repeat(65)}`);
const mined: TransactionExecutionResult = {
  txHash: txHash(
    '0x1111111111111111111111111111111111111111111111111111111111111111',
  ),
  operation: null,
};

const decimal = {
  __typename: 'DecimalValue',
  raw: '1',
  decimals: 0,
  value: '1',
};
const amount = {
  __typename: 'TokenAmount',
  usdPerToken: '1',
  amount: decimal,
  usd: '1',
};
const percent = { ...decimal, __typename: 'PercentValue', formatted: '1' };
const quote = {
  __typename: 'SwapQuote',
  accuracy: 'ACCURATE',
  quoteId: 'swap-quote',
  orderQuoteId: 'order-quote',
  suggestedSlippage: percent,
  selectedSlippage: null,
  sell: amount,
  buy: amount,
  costs: {
    __typename: 'SwapQuoteCosts',
    networkCosts: amount,
    partnerFee: amount,
    flashloanFee: null,
    providerFee: amount,
  },
  finalSell: amount,
  finalBuy: amount,
};
const transaction = {
  __typename: 'TransactionRequest',
  to: token,
  from: user,
  data: '0x',
  value: '0',
  chainId: 1,
  operation: null,
};
const typedData = {
  __typename: 'OrderTypedData',
  types: {},
  primaryType: 'Order',
  domain: { name: 'n', version: '1', chainId: 1, verifyingContract: token },
  message: {},
};
const permit = {
  types: { EIP712Domain: [], Permit: [] },
  primaryType: 'Permit',
  domain: typedData.domain,
  message: {
    owner: user,
    spender: token,
    value: '1',
    nonce: '0',
    deadline: 42,
  },
};
const receipt = { __typename: 'OrderReceipt', orderId: 'order-1' };

const server = setupServer();
const requests: Record<string, unknown>[] = [];

function respond(
  document: Parameters<typeof graphql.query>[0],
  value: unknown,
) {
  return graphql.query(document, ({ variables }) => {
    requests.push({ op: document, ...variables });
    return HttpResponse.json({ data: { value } });
  });
}

function respondMutation(
  document: Parameters<typeof graphql.mutation>[0],
  value: unknown,
) {
  return graphql.mutation(document, ({ variables }) => {
    requests.push({ op: document, ...variables });
    return HttpResponse.json({ data: { value } });
  });
}

function requestOf(document: unknown) {
  return requests.find((r) => r.op === document)?.request;
}

function countOf(document: unknown) {
  return requests.filter((r) => r.op === document).length;
}

// Answers each status poll with the next typename, repeating the last one.
function respondStatuses(typenames: string[]) {
  let calls = 0;
  return graphql.query(OrderStatusQuery, ({ variables }) => {
    requests.push({ op: OrderStatusQuery, ...variables });
    const __typename = typenames[Math.min(calls, typenames.length - 1)];
    calls += 1;
    return HttpResponse.json({
      data: { value: { __typename, orderId: 'order-1' } as never },
    });
  });
}

// Answers each pending-orders poll with the next page of typenames (null fails),
// repeating the last one.
function respondPendingPages(pages: (string[] | null)[]) {
  let calls = 0;
  return graphql.query(PendingOrdersQuery, ({ variables }) => {
    requests.push({ op: PendingOrdersQuery, ...variables });
    const page = pages[Math.min(calls, pages.length - 1)];
    calls += 1;
    if (!page) {
      return HttpResponse.json({ errors: [{ message: 'boom' }] });
    }
    return HttpResponse.json({
      data: {
        value: {
          __typename: 'PaginatedOrdersResult',
          items: page.map((__typename) => ({ __typename, orderId: 'order-1' })),
          pageInfo: {
            __typename: 'PaginatedResultInfo',
            prev: null,
            next: null,
          },
        } as never,
      },
    });
  });
}

const handler = vi.fn(
  (plan: { __typename: string }): ResultAsync<OrderHandlerResult, never> => {
    switch (plan.__typename) {
      case 'OrderTypedData':
      case 'PositionSwapAdapterContractApproval':
      case 'OrderAdapterApproval':
        return okAsync(signature);
      case 'Erc20Approval':
      case 'OrderErc20Approval':
        return 'byPermit' in plan && plan.byPermit
          ? okAsync(signature)
          : okAsync(mined);
      default:
        return okAsync(mined);
    }
  },
);

describe('Given the order hooks', () => {
  beforeAll(() => server.listen());
  afterEach(() => {
    server.resetHandlers();
    requests.length = 0;
    handler.mockClear();
  });
  afterAll(() => server.close());

  const tokenSwap = {
    market: {
      market: token,
      chainId: chainId(1),
      sell: { erc20: token },
      buy: { native: true as const },
      amount: bigDecimal('1'),
      kind: 'SELL' as never,
      user,
    },
  };

  const supplySwap = {
    market: {
      sellPosition: 'supply' as never,
      buyReserve: 'reserve' as never,
      amount: bigDecimal('1'),
      user,
    },
  };

  describe(`When '${useTokenSwapOrder.name}' gets an intent quote with a permit`, () => {
    it('Then it signs the permit, prepares with it and submits the rotated quote id', async () => {
      server.use(
        respond(TokenSwapQuoteQuery, {
          __typename: 'SwapByIntentWithApprovalRequired',
          quote,
          approvals: [
            {
              __typename: 'Erc20Approval',
              byTransaction: transaction,
              byPermit: permit,
            },
          ],
        }),
        respond(PrepareOrderQuery, {
          __typename: 'PreparedOrder',
          newQuoteId: 'rotated',
          data: typedData,
        }),
        respondMutation(SubmitOrderMutation, receipt),
      );
      const { result } = renderHookWithinContext(() =>
        useTokenSwapOrder(handler),
      );

      const outcome = await act(() => result.current[0](tokenSwap));

      expect(outcome._unsafeUnwrap()).toMatchObject({ orderId: 'order-1' });
      expect(requestOf(PrepareOrderQuery)).toEqual({
        quoteId: 'order-quote',
        permitSig: { value: signature, deadline: 42 },
      });
      expect(requestOf(SubmitOrderMutation)).toEqual({
        bySignature: { quoteId: 'rotated', signature },
      });
    });
  });

  describe(`When the quote expires before '${useTokenSwapOrder.name}' prepares the order`, () => {
    it('Then it fails with a QuoteExpiredError validation error and submits nothing', async () => {
      server.use(
        respond(TokenSwapQuoteQuery, {
          __typename: 'SwapByIntentWithApprovalRequired',
          quote,
          approvals: [
            {
              __typename: 'Erc20Approval',
              byTransaction: transaction,
              byPermit: permit,
            },
          ],
        }),
        respond(PrepareOrderQuery, {
          __typename: 'QuoteExpiredError',
          expiredAt: '2026-12-02T12:00:00Z',
        }),
        respondMutation(SubmitOrderMutation, receipt),
      );
      const { result } = renderHookWithinContext(() =>
        useTokenSwapOrder(handler),
      );

      const outcome = await act(() => result.current[0](tokenSwap));

      const error = outcome._unsafeUnwrapErr();
      expect(error.name).toBe('ValidationError');
      expect(error.cause).toMatchObject({
        __typename: 'QuoteExpiredError',
        expiredAt: '2026-12-02T12:00:00Z',
      });
      expect(requestOf(SubmitOrderMutation)).toBeUndefined();
    });
  });

  describe(`When '${useTokenSwapOrder.name}' gets a transaction quote`, () => {
    it('Then it sends the approval, submits by transaction and sends the order transaction', async () => {
      server.use(
        respond(TokenSwapQuoteQuery, {
          __typename: 'SwapByTransactionWithApprovalRequired',
          quote,
          approvals: [
            {
              __typename: 'Erc20Approval',
              byTransaction: transaction,
              byPermit: null,
            },
          ],
        }),
        respondMutation(SubmitOrderMutation, {
          __typename: 'OrderTransactionRequest',
          transaction,
          orderReceipt: receipt,
        }),
      );
      const { result } = renderHookWithinContext(() =>
        useTokenSwapOrder(handler),
      );

      const outcome = await act(() => result.current[0](tokenSwap));

      expect(outcome._unsafeUnwrap()).toMatchObject({ orderId: 'order-1' });
      expect(requestOf(SubmitOrderMutation)).toEqual({
        byTransaction: { quoteId: 'order-quote' },
      });
      expect(handler.mock.calls.map(([plan]) => plan.__typename)).toEqual([
        'Erc20Approval',
        'OrderTransactionRequest',
      ]);
    });
  });

  describe(`When '${useTokenSwapOrder.name}' gets no liquidity`, () => {
    it('Then it fails with a ValidationError and never prepares', async () => {
      server.use(
        respond(TokenSwapQuoteQuery, {
          __typename: 'InsufficientLiquidityError',
          reason: 'no route',
        }),
      );
      const { result } = renderHookWithinContext(() =>
        useTokenSwapOrder(handler),
      );

      const outcome = await act(() => result.current[0](tokenSwap));

      expect(outcome._unsafeUnwrapErr().name).toBe('ValidationError');
      expect(requestOf(PrepareOrderQuery)).toBeUndefined();
    });
  });

  describe(`When '${useSupplySwapOrder.name}' gets an adapter approval`, () => {
    it('Then it passes the adapter signature to prepareOrder', async () => {
      server.use(
        respond(SupplySwapQuoteQuery, {
          __typename: 'PositionSwapByIntentApprovalsRequired',
          quote,
          approvals: [
            {
              __typename: 'PositionSwapAdapterTransactionApproval',
              byTransaction: transaction,
            },
            {
              __typename: 'PositionSwapAdapterContractApproval',
              bySignature: typedData,
            },
          ],
        }),
        respond(PrepareOrderQuery, {
          __typename: 'PreparedOrder',
          newQuoteId: 'rotated',
          data: typedData,
        }),
        respondMutation(SubmitOrderMutation, receipt),
      );
      const { result } = renderHookWithinContext(() =>
        useSupplySwapOrder(handler),
      );

      const outcome = await act(() =>
        result.current[0]({
          market: {
            sellPosition: 'supply' as never,
            buyReserve: 'reserve' as never,
            amount: bigDecimal('1'),
            user,
          },
        }),
      );

      expect(outcome._unsafeUnwrap()).toMatchObject({ orderId: 'order-1' });
      expect(requestOf(PrepareOrderQuery)).toEqual({
        quoteId: 'order-quote',
        adapterContractSignature: signature,
      });
    });
  });

  describe(`When '${useSupplySwapOrder.name}' gets an intent quote`, () => {
    it('Then it signs the order and submits the signature', async () => {
      server.use(
        respond(SupplySwapQuoteQuery, {
          __typename: 'PositionSwapByIntentApprovalsRequired',
          quote,
          approvals: [],
        }),
        respond(PrepareOrderQuery, {
          __typename: 'PreparedOrder',
          newQuoteId: 'rotated',
          data: typedData,
        }),
        respondMutation(SubmitOrderMutation, receipt),
      );
      const { result } = renderHookWithinContext(() =>
        useSupplySwapOrder(handler),
      );

      const outcome = await act(() => result.current[0](supplySwap));

      expect(outcome._unsafeUnwrap()).toMatchObject({ orderId: 'order-1' });
      expect(requestOf(SubmitOrderMutation)).toEqual({
        bySignature: { quoteId: 'rotated', signature },
      });
      expect(handler.mock.calls.map(([plan]) => plan.__typename)).toEqual([
        'OrderTypedData',
      ]);
    });
  });

  describe(`When '${useSupplySwapOrder.name}' gets a transaction quote`, () => {
    it('Then it sends the approval, submits by transaction and sends the order transaction, never preparing', async () => {
      server.use(
        respond(SupplySwapQuoteQuery, {
          __typename: 'SwapByTransactionWithApprovalRequired',
          quote,
          approvals: [
            {
              __typename: 'Erc20Approval',
              byTransaction: transaction,
              byPermit: null,
            },
          ],
        }),
        respondMutation(SubmitOrderMutation, {
          __typename: 'OrderTransactionRequest',
          transaction,
          orderReceipt: receipt,
        }),
      );
      const { result } = renderHookWithinContext(() =>
        useSupplySwapOrder(handler),
      );

      const outcome = await act(() => result.current[0](supplySwap));

      expect(outcome._unsafeUnwrap()).toMatchObject({ orderId: 'order-1' });
      expect(requestOf(SubmitOrderMutation)).toEqual({
        byTransaction: { quoteId: 'order-quote' },
      });
      expect(requestOf(PrepareOrderQuery)).toBeUndefined();
      expect(handler.mock.calls.map(([plan]) => plan.__typename)).toEqual([
        'Erc20Approval',
        'OrderTransactionRequest',
      ]);
    });
  });

  describe(`When '${useCancelOrder.name}' is answered with a transaction`, () => {
    it('Then it signs, sends the cancel transaction and waits for the order to show cancelled', async () => {
      server.use(
        respondStatuses(['OrderOpen', 'OrderOpen', 'OrderCancelled']),
        respond(PrepareCancelOrderQuery, {
          __typename: 'PrepareCancelOrderResult',
          data: typedData,
        }),
        respondMutation(CancelOrderMutation, transaction),
      );
      const { result } = renderHookWithinContext(() => useCancelOrder(handler));

      const outcome = await act(() =>
        result.current[0]({ id: 'order-1' as never }),
      );

      expect(outcome._unsafeUnwrap()).toEqual({
        __typename: 'OrderCancelledResult',
        orderId: 'order-1',
      });
      expect(handler.mock.calls.map(([plan]) => plan.__typename)).toEqual([
        'OrderTypedData',
        'TransactionRequest',
      ]);
      expect(countOf(OrderStatusQuery)).toBe(3);
    });

    it('Then it fails with CannotCancelOrderError if the order fills first', async () => {
      server.use(
        respondStatuses(['OrderOpen', 'OrderFulfilled']),
        respond(PrepareCancelOrderQuery, {
          __typename: 'PrepareCancelOrderResult',
          data: typedData,
        }),
        respondMutation(CancelOrderMutation, transaction),
      );
      const { result } = renderHookWithinContext(() => useCancelOrder(handler));

      const outcome = await act(() =>
        result.current[0]({ id: 'order-1' as never }),
      );

      expect(outcome._unsafeUnwrapErr().name).toBe('CannotCancelOrderError');
    });

    it('Then it fails when the handler signs the cancel transaction instead of sending it', async () => {
      server.use(
        respondStatuses(['OrderOpen']),
        respond(PrepareCancelOrderQuery, {
          __typename: 'PrepareCancelOrderResult',
          data: typedData,
        }),
        respondMutation(CancelOrderMutation, transaction),
      );
      const { result } = renderHookWithinContext(() =>
        useCancelOrder(() => okAsync(signature)),
      );

      const outcome = await act(() =>
        result.current[0]({ id: 'order-1' as never }),
      );

      expect(outcome._unsafeUnwrapErr().name).toBe('UnexpectedError');
    });
  });

  describe(`When '${useCancelOrder.name}' gets an order that already filled`, () => {
    it('Then it fails with CannotCancelOrderError and never prepares', async () => {
      server.use(respondStatuses(['OrderFulfilled']));
      const { result } = renderHookWithinContext(() => useCancelOrder(handler));

      const outcome = await act(() =>
        result.current[0]({ id: 'order-1' as never }),
      );

      expect(outcome._unsafeUnwrapErr().name).toBe('CannotCancelOrderError');
      expect(requestOf(PrepareCancelOrderQuery)).toBeUndefined();
    });
  });

  describe(`When '${useOrderStatus.name}' watches an open order`, () => {
    it('Then it polls until the order is final, then stops', async () => {
      server.use(respondStatuses(['OrderOpen', 'OrderOpen', 'OrderFulfilled']));
      const { result } = renderHookWithinContext(() =>
        useOrderStatus({ id: 'order-1' as never }),
      );

      await waitFor(() =>
        expect(result.current.data?.__typename).toBe('OrderFulfilled'),
      );
      await new Promise((resolve) => setTimeout(resolve, 50));

      expect(countOf(OrderStatusQuery)).toBe(3);
    });
  });

  describe(`When '${usePendingOrders.name}' polls an open order and one poll fails`, () => {
    it('Then it keeps polling until the order is final', async () => {
      server.use(
        respondPendingPages([['OrderOpen'], null, ['OrderFulfilled']]),
      );
      const { result } = renderHookWithinContext(() =>
        usePendingOrders({ user }),
      );

      await waitFor(() =>
        expect(result.current.data?.items[0]?.__typename).toBe(
          'OrderFulfilled',
        ),
      );
      await new Promise((resolve) => setTimeout(resolve, 50));

      expect(countOf(PendingOrdersQuery)).toBe(3);
    });
  });

  describe(`When an order is submitted while '${usePendingOrders.name}' shows no open order`, () => {
    it('Then it polls again until the new order is final', async () => {
      server.use(
        respondPendingPages([[], ['OrderOpen'], ['OrderFulfilled']]),
        respond(TokenSwapQuoteQuery, {
          __typename: 'SwapByIntentWithApprovalRequired',
          quote,
          approvals: [],
        }),
        respond(PrepareOrderQuery, {
          __typename: 'PreparedOrder',
          newQuoteId: 'rotated',
          data: typedData,
        }),
        respondMutation(SubmitOrderMutation, receipt),
      );
      const { result } = renderHookWithinContext(() => ({
        pending: usePendingOrders({ user }),
        order: useTokenSwapOrder(handler),
      }));
      await waitFor(() =>
        expect(result.current.pending.data?.items).toEqual([]),
      );

      await act(() => result.current.order[0](tokenSwap));

      await waitFor(() =>
        expect(result.current.pending.data?.items[0]?.__typename).toBe(
          'OrderFulfilled',
        ),
      );
      expect(countOf(PendingOrdersQuery)).toBe(3);
    });
  });

  describe(`When the order transaction mines after '${usePendingOrders.name}' polled it as missing`, () => {
    it('Then it polls again once the transaction is mined', async () => {
      let mined = false;
      server.use(
        graphql.query(PendingOrdersQuery, ({ variables }) => {
          requests.push({ op: PendingOrdersQuery, ...variables });
          return HttpResponse.json({
            data: {
              value: {
                __typename: 'PaginatedOrdersResult',
                items: mined
                  ? [{ __typename: 'OrderFulfilled', orderId: 'order-1' }]
                  : [],
                pageInfo: {
                  __typename: 'PaginatedResultInfo',
                  prev: null,
                  next: null,
                },
              } as never,
            },
          });
        }),
        respond(TokenSwapQuoteQuery, {
          __typename: 'SwapByTransactionWithApprovalRequired',
          quote,
          approvals: [],
        }),
        respondMutation(SubmitOrderMutation, {
          __typename: 'OrderTransactionRequest',
          transaction,
          orderReceipt: receipt,
        }),
      );
      const slowSend = (plan: { __typename: string }) =>
        ResultAsync.fromSafePromise(
          new Promise((resolve) => setTimeout(resolve, 100)),
        ).andThen(() => {
          mined = true;
          return handler(plan);
        });
      const { result } = renderHookWithinContext(() => ({
        pending: usePendingOrders({ user }),
        order: useTokenSwapOrder(slowSend),
      }));
      await waitFor(() =>
        expect(result.current.pending.data?.items).toEqual([]),
      );

      // Outside act, so the list re-renders and polls while the tx is pending.
      const swap = result.current.order[0](tokenSwap);

      await waitFor(() =>
        expect(result.current.pending.data?.items[0]?.__typename).toBe(
          'OrderFulfilled',
        ),
      );
      expect((await swap).isOk()).toBe(true);
    });
  });

  describe(`When '${useLeverage.name}' gets a permit and an adapter approval`, () => {
    it('Then it prepares with both signatures and the quote id', async () => {
      server.use(
        respond(LeverageQuoteQuery, {
          __typename: 'LeverageApprovalsRequired',
          quote: { ...quote, __typename: 'OrderQuote', quoteId: 'lev-quote' },
          approvals: [
            {
              __typename: 'OrderErc20Approval',
              byTransaction: transaction,
              byPermit: permit,
            },
            { __typename: 'OrderAdapterApproval', bySignature: typedData },
          ],
          minMultiplier: '1',
          maxSafeMultiplier: '4',
        }),
        respond(PrepareOrderQuery, {
          __typename: 'PreparedOrder',
          newQuoteId: 'rotated',
          data: typedData,
        }),
        respondMutation(SubmitOrderMutation, receipt),
      );
      const { result } = renderHookWithinContext(() => useLeverage(handler));

      const outcome = await act(() =>
        result.current[0]({
          market: {
            debtReserve: 'debt' as never,
            collateralReserve: 'collateral' as never,
            user,
          },
        }),
      );

      expect(outcome._unsafeUnwrap()).toMatchObject({ orderId: 'order-1' });
      expect(requestOf(PrepareOrderQuery)).toEqual({
        quoteId: 'lev-quote',
        permitSig: { value: signature, deadline: 42 },
        adapterContractSignature: signature,
      });
    });
  });

  describe(`When '${useSupplySwapQuoteAction.name}' runs`, () => {
    it('Then it resolves to the quote alone', async () => {
      server.use(
        respond(SupplySwapQuoteQuery, {
          __typename: 'PositionSwapByIntentApprovalsRequired',
          quote,
          approvals: [],
        }),
      );
      const { result } = renderHookWithinContext(() =>
        useSupplySwapQuoteAction(),
      );

      const outcome = await act(() =>
        result.current[0]({
          market: {
            sellPosition: 'supply' as never,
            buyReserve: 'reserve' as never,
            amount: bigDecimal('1'),
            user,
          },
        }),
      );

      expect(outcome._unsafeUnwrap()).toMatchObject({
        __typename: 'SwapQuote',
        orderQuoteId: 'order-quote',
      });
    });
  });
});

describe(`Given '${approve.name}' and an approval a 7702 account can also grant by transaction`, () => {
  // An Alchemy MAv2 7702 account's 72-byte form.
  const wrapped = signatureFrom(`0x0000000000ff00${'ab'.repeat(65)}`);
  const wrappingWallet = () =>
    vi.fn((plan: { __typename: string }) =>
      handler(plan).map((result) => (result === signature ? wrapped : result)),
    );

  it.each(['Erc20Approval', 'OrderErc20Approval'])(
    'When the wallet wraps the %s permit, Then it sends the approval transaction and keeps no permit',
    async (typename) => {
      const approval = {
        __typename: typename,
        byTransaction: transaction,
        byPermit: permit,
      };
      const wallet = wrappingWallet();

      const result = await approve([approval as never], wallet);

      expect(result._unsafeUnwrap()).toEqual({});
      expect(wallet.mock.calls.map(([plan]) => plan)).toEqual([
        approval,
        { ...approval, byPermit: null },
      ]);
    },
  );

  it.each([
    [
      'PositionSwapAdapterContractApproval',
      'PositionSwapAdapterTransactionApproval',
    ],
    ['OrderAdapterApproval', 'OrderAdapterTransactionApproval'],
  ])(
    'When the wallet wraps the %s signature, Then it sends the %s and keeps no signature',
    async (contract, grant) => {
      const wallet = wrappingWallet();

      const result = await approve(
        [
          {
            __typename: contract,
            bySignature: typedData,
            byTransactionFallback: transaction,
          } as never,
        ],
        wallet,
      );

      expect(result._unsafeUnwrap()).toEqual({});
      expect(wallet.mock.calls.map(([plan]) => plan)).toEqual([
        expect.objectContaining({ __typename: contract }),
        { __typename: grant, byTransaction: transaction },
      ]);
    },
  );

  it('When the wallet signs raw ECDSA, Then it keeps the signature and sends nothing', async () => {
    const wallet = vi.fn(() => okAsync(signature));

    const result = await approve(
      [
        {
          __typename: 'OrderAdapterApproval',
          bySignature: typedData,
          byTransactionFallback: transaction,
        } as never,
      ],
      wallet,
    );

    expect(result._unsafeUnwrap()).toEqual({
      adapterContractSignature: signature,
    });
    expect(wallet).toHaveBeenCalledTimes(1);
  });
});
