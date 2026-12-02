import type { FragmentOf } from 'gql.tada';
import { type FragmentDocumentFor, graphql } from '../graphql';
import { ChainFragment } from './chain';
import { PaginatedResultInfoFragment } from './common';
import { PositionAmountFragment } from './orders';
import { SwapCurrencyFragment, UnpricedTokenAmountFragment } from './swaps';
import {
  type UserBorrowTransaction,
  UserBorrowTransactionFragment,
  type UserLiquidationCallTransaction,
  UserLiquidationCallTransactionFragment,
  type UserRepayTransaction,
  UserRepayTransactionFragment,
  type UserSupplyTransaction,
  UserSupplyTransactionFragment,
  type UserUsageAsCollateralTransaction,
  UserUsageAsCollateralTransactionFragment,
  type UserWithdrawTransaction,
  UserWithdrawTransactionFragment,
} from './transactions';

// Activities alias `txHash`, `kind` and leverage `collateral`: in one union,
// a response name can't carry types that differ from the other items'.

export const TokenSwapActivityFragment = graphql(
  `fragment TokenSwapActivity on TokenSwapActivity {
    __typename
    id
    user
    timestamp
    settlementTxHash: txHash
    chain {
      ...Chain
    }
    sell {
      ...UnpricedTokenAmount
    }
    buy {
      ...UnpricedTokenAmount
    }
    kind
    sellCurrency {
      ...SwapCurrency
    }
    buyCurrency {
      ...SwapCurrency
    }
    explorerUrl
    orderClass
    status
  }`,
  [ChainFragment, UnpricedTokenAmountFragment, SwapCurrencyFragment],
);
export type TokenSwapActivity = FragmentOf<typeof TokenSwapActivityFragment>;

export const SupplySwapActivityFragment = graphql(
  `fragment SupplySwapActivity on SupplySwapActivity {
    __typename
    id
    user
    timestamp
    settlementTxHash: txHash
    chain {
      ...Chain
    }
    sell {
      ...PositionAmount
    }
    buy {
      ...PositionAmount
    }
    supplySwapKind: kind
    explorerUrl
    orderClass
    status
  }`,
  [ChainFragment, PositionAmountFragment],
);
export type SupplySwapActivity = FragmentOf<typeof SupplySwapActivityFragment>;

export const BorrowSwapActivityFragment = graphql(
  `fragment BorrowSwapActivity on BorrowSwapActivity {
    __typename
    id
    user
    timestamp
    settlementTxHash: txHash
    chain {
      ...Chain
    }
    sell {
      ...PositionAmount
    }
    buy {
      ...PositionAmount
    }
    borrowSwapKind: kind
    explorerUrl
    orderClass
    status
  }`,
  [ChainFragment, PositionAmountFragment],
);
export type BorrowSwapActivity = FragmentOf<typeof BorrowSwapActivityFragment>;

export const RepayWithSupplyActivityFragment = graphql(
  `fragment RepayWithSupplyActivity on RepayWithSupplyActivity {
    __typename
    id
    user
    timestamp
    settlementTxHash: txHash
    chain {
      ...Chain
    }
    repay {
      ...PositionAmount
    }
    supply {
      ...PositionAmount
    }
    repayWithSupplyKind: kind
    explorerUrl
    orderClass
    status
  }`,
  [ChainFragment, PositionAmountFragment],
);
export type RepayWithSupplyActivity = FragmentOf<
  typeof RepayWithSupplyActivityFragment
>;

export const WithdrawSwapActivityFragment = graphql(
  `fragment WithdrawSwapActivity on WithdrawSwapActivity {
    __typename
    id
    user
    timestamp
    settlementTxHash: txHash
    chain {
      ...Chain
    }
    withdraw {
      ...PositionAmount
    }
    buy {
      ...UnpricedTokenAmount
    }
    withdrawSwapKind: kind
    buyCurrency {
      ...SwapCurrency
    }
    explorerUrl
    orderClass
    status
  }`,
  [
    ChainFragment,
    PositionAmountFragment,
    UnpricedTokenAmountFragment,
    SwapCurrencyFragment,
  ],
);
export type WithdrawSwapActivity = FragmentOf<
  typeof WithdrawSwapActivityFragment
>;

export const LeverageActivityFragment = graphql(
  `fragment LeverageActivity on LeverageActivity {
    __typename
    id
    user
    timestamp
    settlementTxHash: txHash
    chain {
      ...Chain
    }
    leverageCollateral: collateral {
      ...PositionAmount
    }
    debt {
      ...PositionAmount
    }
    multiplier
    explorerUrl
    orderClass
    status
  }`,
  [ChainFragment, PositionAmountFragment],
);
export type LeverageActivity = FragmentOf<typeof LeverageActivityFragment>;

export type SwapActivity =
  | TokenSwapActivity
  | SupplySwapActivity
  | BorrowSwapActivity
  | RepayWithSupplyActivity
  | WithdrawSwapActivity
  | LeverageActivity;

export type UserTransactionItem =
  | UserSupplyTransaction
  | UserWithdrawTransaction
  | UserBorrowTransaction
  | UserRepayTransaction
  | UserUsageAsCollateralTransaction
  | UserLiquidationCallTransaction
  | SwapActivity;

export const UserTransactionItemFragment: FragmentDocumentFor<
  UserTransactionItem,
  'UserTransactionItem'
> = graphql(
  `fragment UserTransactionItem on UserTransactionItem {
    __typename
    ... on UserSupplyTransaction {
      ...UserSupplyTransaction
    }
    ... on UserWithdrawTransaction {
      ...UserWithdrawTransaction
    }
    ... on UserBorrowTransaction {
      ...UserBorrowTransaction
    }
    ... on UserRepayTransaction {
      ...UserRepayTransaction
    }
    ... on UserUsageAsCollateralTransaction {
      ...UserUsageAsCollateralTransaction
    }
    ... on UserLiquidationCallTransaction {
      ...UserLiquidationCallTransaction
    }
    ... on TokenSwapActivity {
      ...TokenSwapActivity
    }
    ... on SupplySwapActivity {
      ...SupplySwapActivity
    }
    ... on BorrowSwapActivity {
      ...BorrowSwapActivity
    }
    ... on RepayWithSupplyActivity {
      ...RepayWithSupplyActivity
    }
    ... on WithdrawSwapActivity {
      ...WithdrawSwapActivity
    }
    ... on LeverageActivity {
      ...LeverageActivity
    }
  }`,
  [
    UserSupplyTransactionFragment,
    UserWithdrawTransactionFragment,
    UserBorrowTransactionFragment,
    UserRepayTransactionFragment,
    UserUsageAsCollateralTransactionFragment,
    UserLiquidationCallTransactionFragment,
    TokenSwapActivityFragment,
    SupplySwapActivityFragment,
    BorrowSwapActivityFragment,
    RepayWithSupplyActivityFragment,
    WithdrawSwapActivityFragment,
    LeverageActivityFragment,
  ],
);

export const PaginatedUserTransactionHistoryResultFragment = graphql(
  `fragment PaginatedUserTransactionHistoryResult on PaginatedUserTransactionHistoryResult {
    __typename
    items {
      ...UserTransactionItem
    }
    pageInfo {
      ...PaginatedResultInfo
    }
  }`,
  [UserTransactionItemFragment, PaginatedResultInfoFragment],
);
export type PaginatedUserTransactionHistoryResult = FragmentOf<
  typeof PaginatedUserTransactionHistoryResultFragment
>;
