import type { FragmentOf } from 'gql.tada';
import { type FragmentDocumentFor, graphql } from '../graphql';
import { ChainFragment } from './chain';
import {
  CurrencyFragment,
  DecimalValueFragment,
  NativeCurrencyFragment,
  PercentValueFragment,
  TokenAmountFragment,
} from './common';

export const MarketInfoFragment = graphql(
  `fragment MarketInfo on MarketInfo {
    __typename
    name
    chain {
      ...Chain
    }
    address
    icon
  }`,
  [ChainFragment],
);
export type MarketInfo = FragmentOf<typeof MarketInfoFragment>;

export const MeritSupplyIncentiveFragment = graphql(
  `fragment MeritSupplyIncentive on MeritSupplyIncentive {
    __typename
    extraSupplyApr {
      ...PercentValue
    }
    claimLink
    actionKey
    rewardTokenAddress
    rewardTokenSymbol
    customMessage
    customForumLink
    selfApr {
      ...PercentValue
    }
  }`,
  [PercentValueFragment],
);
export type MeritSupplyIncentive = FragmentOf<
  typeof MeritSupplyIncentiveFragment
>;

export const MeritBorrowIncentiveFragment = graphql(
  `fragment MeritBorrowIncentive on MeritBorrowIncentive {
    __typename
    borrowAprDiscount {
      ...PercentValue
    }
    claimLink
    actionKey
    rewardTokenAddress
    rewardTokenSymbol
    customMessage
    customForumLink
    selfApr {
      ...PercentValue
    }
  }`,
  [PercentValueFragment],
);
export type MeritBorrowIncentive = FragmentOf<
  typeof MeritBorrowIncentiveFragment
>;

export const MeritBorrowAndSupplyIncentiveConditionFragment = graphql(
  `fragment MeritBorrowAndSupplyIncentiveCondition on MeritBorrowAndSupplyIncentiveCondition {
    __typename
    extraApr {
      ...PercentValue
    }
    supplyToken {
      ...Currency
    }
    borrowToken {
      ...Currency
    }
    claimLink
    actionKey
    rewardTokenAddress
    rewardTokenSymbol
    customMessage
    customForumLink
    selfApr {
      ...PercentValue
    }
  }`,
  [PercentValueFragment, CurrencyFragment],
);
export type MeritBorrowAndSupplyIncentiveCondition = FragmentOf<
  typeof MeritBorrowAndSupplyIncentiveConditionFragment
>;

export const AaveSupplyIncentiveFragment = graphql(
  `fragment AaveSupplyIncentive on AaveSupplyIncentive {
    __typename
    extraSupplyApr {
      ...PercentValue
    }
    rewardTokenAddress
    rewardTokenSymbol
  }`,
  [PercentValueFragment],
);
export type AaveSupplyIncentive = FragmentOf<
  typeof AaveSupplyIncentiveFragment
>;

export const AaveBorrowIncentiveFragment = graphql(
  `fragment AaveBorrowIncentive on AaveBorrowIncentive {
    __typename
    borrowAprDiscount {
      ...PercentValue
    }
    rewardTokenAddress
    rewardTokenSymbol
  }`,
  [PercentValueFragment],
);
export type AaveBorrowIncentive = FragmentOf<
  typeof AaveBorrowIncentiveFragment
>;

/**
 * One rule from a reward program's `criteria_rules` blob, already evaluated
 * against the user (when one was passed on the surrounding query) so the UI
 * can render eligibility state directly.
 */
export const IncentiveCriteriaFragment = graphql(
  `fragment IncentiveCriteria on IncentiveCriteria {
    __typename
    id
    text
    userPassed
  }`,
);
export type IncentiveCriteria = FragmentOf<typeof IncentiveCriteriaFragment>;

/**
 * Off-chain points program referenced by `SupplyPointsIncentive` /
 * `BorrowPointsIncentive`.
 */
export const PointsProgramFragment = graphql(
  `fragment PointsProgram on PointsProgram {
    __typename
    id
    name
    externalUrl
    iconUrl
  }`,
);
export type PointsProgram = FragmentOf<typeof PointsProgramFragment>;

/**
 * Supply-side incentive funded by an Aave-owned Merkl campaign.
 * `extraSupplyApr` is the live APR from Merkl; consumers convert APR → APY
 * for display (same as `Aave*` and `Merit*` incentives).
 */
export const MerklSupplyIncentiveFragment = graphql(
  `fragment MerklSupplyIncentive on MerklSupplyIncentive {
    __typename
    id
    startDate
    endDate
    extraSupplyApr {
      ...PercentValue
    }
    payoutToken {
      ...Currency
    }
    criteria {
      ...IncentiveCriteria
    }
    userEligible
    description
    customMessage
    customForumLink
    customClaimMessage
  }`,
  [PercentValueFragment, CurrencyFragment, IncentiveCriteriaFragment],
);
export type MerklSupplyIncentive = FragmentOf<
  typeof MerklSupplyIncentiveFragment
>;

export const MerklBorrowIncentiveFragment = graphql(
  `fragment MerklBorrowIncentive on MerklBorrowIncentive {
    __typename
    id
    startDate
    endDate
    borrowAprDiscount {
      ...PercentValue
    }
    payoutToken {
      ...Currency
    }
    criteria {
      ...IncentiveCriteria
    }
    userEligible
    description
    customMessage
    customForumLink
    customClaimMessage
  }`,
  [PercentValueFragment, CurrencyFragment, IncentiveCriteriaFragment],
);
export type MerklBorrowIncentive = FragmentOf<
  typeof MerklBorrowIncentiveFragment
>;

/**
 * Points program incentive. `kind` discriminates between Merkl-backed
 * campaigns (`CAMPAIGN`, with live `dailyPoints` / `pointsPerThousandUsd`)
 * and loyalty multiplier programs (`LOYALTY`, fixed multiplier only).
 * Consumers gate UI on `kind` rather than checking whether `dailyPoints`
 * is null.
 */
export const SupplyPointsIncentiveFragment = graphql(
  `fragment SupplyPointsIncentive on SupplyPointsIncentive {
    __typename
    id
    program {
      ...PointsProgram
    }
    name
    startDate
    endDate
    multiplier
    criteria {
      ...IncentiveCriteria
    }
    userEligible
    kind
    dailyPoints
    pointsPerThousandUsd
    description
    customMessage
    customForumLink
  }`,
  [PointsProgramFragment, IncentiveCriteriaFragment],
);
export type SupplyPointsIncentive = FragmentOf<
  typeof SupplyPointsIncentiveFragment
>;

export const BorrowPointsIncentiveFragment = graphql(
  `fragment BorrowPointsIncentive on BorrowPointsIncentive {
    __typename
    id
    program {
      ...PointsProgram
    }
    name
    startDate
    endDate
    multiplier
    criteria {
      ...IncentiveCriteria
    }
    userEligible
    kind
    dailyPoints
    pointsPerThousandUsd
    description
    customMessage
    customForumLink
  }`,
  [PointsProgramFragment, IncentiveCriteriaFragment],
);
export type BorrowPointsIncentive = FragmentOf<
  typeof BorrowPointsIncentiveFragment
>;

export type ReserveIncentive =
  | MeritSupplyIncentive
  | MeritBorrowIncentive
  | MeritBorrowAndSupplyIncentiveCondition
  | AaveSupplyIncentive
  | AaveBorrowIncentive
  | MerklSupplyIncentive
  | MerklBorrowIncentive
  | SupplyPointsIncentive
  | BorrowPointsIncentive;

export const ReserveIncentiveFragment: FragmentDocumentFor<
  ReserveIncentive,
  'ReserveIncentive'
> = graphql(
  `fragment ReserveIncentive on ReserveIncentive {
    __typename
    ... on MeritSupplyIncentive {
      ...MeritSupplyIncentive
    }
    ... on MeritBorrowIncentive {
      ...MeritBorrowIncentive
    }
    ... on MeritBorrowAndSupplyIncentiveCondition {
      ...MeritBorrowAndSupplyIncentiveCondition
    }
    ... on AaveSupplyIncentive {
      ...AaveSupplyIncentive
    }
    ... on AaveBorrowIncentive {
      ...AaveBorrowIncentive
    }
    ... on MerklSupplyIncentive {
      ...MerklSupplyIncentive
    }
    ... on MerklBorrowIncentive {
      ...MerklBorrowIncentive
    }
    ... on SupplyPointsIncentive {
      ...SupplyPointsIncentive
    }
    ... on BorrowPointsIncentive {
      ...BorrowPointsIncentive
    }
  }`,
  [
    MeritSupplyIncentiveFragment,
    MeritBorrowIncentiveFragment,
    MeritBorrowAndSupplyIncentiveConditionFragment,
    AaveSupplyIncentiveFragment,
    AaveBorrowIncentiveFragment,
    MerklSupplyIncentiveFragment,
    MerklBorrowIncentiveFragment,
    SupplyPointsIncentiveFragment,
    BorrowPointsIncentiveFragment,
  ],
);

export const ReserveOracleAdministrationFragment = graphql(
  `fragment ReserveOracleAdministration on ReserveOracleAdministration {
    __typename
    label
    owner
    ownerKind
    threshold
    signers
  }`,
);
export type ReserveOracleAdministration = FragmentOf<
  typeof ReserveOracleAdministrationFragment
>;

export const ReserveOracleFeedFragment = graphql(
  `fragment ReserveOracleFeed on ReserveOracleFeed {
    __typename
    address
    description
    lastUpdatedAt
    answer {
      ...DecimalValue
    }
    heartbeatSeconds
    deviationThreshold {
      ...PercentValue
    }
    administration {
      ...ReserveOracleAdministration
    }
  }`,
  [
    DecimalValueFragment,
    PercentValueFragment,
    ReserveOracleAdministrationFragment,
  ],
);
export type ReserveOracleFeed = FragmentOf<typeof ReserveOracleFeedFragment>;

export const ReserveOracleCappedRateFragment = graphql(
  `fragment ReserveOracleCappedRate on ReserveOracleCappedRate {
    __typename
    address
    description
    rate {
      ...DecimalValue
    }
    maxRate {
      ...DecimalValue
    }
    maxYearlyGrowth {
      ...PercentValue
    }
    lastChangedAt
  }`,
  [DecimalValueFragment, PercentValueFragment],
);
export type ReserveOracleCappedRate = FragmentOf<
  typeof ReserveOracleCappedRateFragment
>;

export const ReserveOracleProviderFragment = graphql(
  `fragment ReserveOracleProvider on ReserveOracleProvider {
    __typename
    name
    url
  }`,
);
export type ReserveOracleProvider = FragmentOf<
  typeof ReserveOracleProviderFragment
>;

export const ReserveOracleMarketPriceFragment = graphql(
  `fragment ReserveOracleMarketPrice on ReserveOracleMarketPrice {
    __typename
    price
    lastUpdatedAt
  }`,
);
export type ReserveOracleMarketPrice = FragmentOf<
  typeof ReserveOracleMarketPriceFragment
>;

export const ReserveOracleFragment = graphql(
  `fragment ReserveOracle on ReserveOracle {
    __typename
    address
    kind
    description
    price {
      ...DecimalValue
    }
    lastUpdatedAt
    maturity
    marketPrice {
      ...ReserveOracleMarketPrice
    }
    provider {
      ...ReserveOracleProvider
    }
    administration {
      ...ReserveOracleAdministration
    }
    createdAt
    creationTx
    feeds {
      ...ReserveOracleFeed
    }
    cappedRates {
      ...ReserveOracleCappedRate
    }
  }`,
  [
    DecimalValueFragment,
    ReserveOracleAdministrationFragment,
    ReserveOracleFeedFragment,
    ReserveOracleMarketPriceFragment,
    ReserveOracleProviderFragment,
    ReserveOracleCappedRateFragment,
  ],
);
export type ReserveOracle = FragmentOf<typeof ReserveOracleFragment>;

export const ReserveInfoFragment = graphql(
  `fragment ReserveInfo on ReserveInfo {
    __typename
    market {
      ...MarketInfo
    }
    underlyingToken {
      ...Currency
    }
    aToken {
      ...Currency
    }
    vToken {
      ...Currency
    }
    usdExchangeRate
    permitSupported
    incentives {
      ...ReserveIncentive
    }
  }`,
  [MarketInfoFragment, CurrencyFragment, ReserveIncentiveFragment],
);
export type ReserveInfo = FragmentOf<typeof ReserveInfoFragment>;

export const EmodeReserveInfoFragment = graphql(
  `fragment EmodeReserveInfo on EmodeReserveInfo {
    __typename
    categoryId
    label
    maxLTV {
      ...PercentValue
    }
    liquidationThreshold {
      ...PercentValue
    }
    liquidationPenalty {
      ...PercentValue
    }
    canBeCollateral
    canBeBorrowed
    hasLtvZero
  }`,
  [PercentValueFragment],
);
export type EmodeReserveInfo = FragmentOf<typeof EmodeReserveInfoFragment>;

export const ReserveSupplyInfoFragment = graphql(
  `fragment ReserveSupplyInfo on ReserveSupplyInfo {
    __typename
    apy {
      ...PercentValue
    }
    total {
      ...DecimalValue
    }
    maxLTV {
      ...PercentValue
    }
    liquidationThreshold {
      ...PercentValue
    }
    liquidationBonus {
      ...PercentValue
    }
    canBeCollateral
    supplyCap {
      ...TokenAmount
    }
    supplyCapReached
  }`,
  [PercentValueFragment, DecimalValueFragment, TokenAmountFragment],
);
export type ReserveSupplyInfo = FragmentOf<typeof ReserveSupplyInfoFragment>;

/**
 * The rate limiter that automatically raises a reserve's borrow cap as debt
 * grows, keeping `borrowCap` a step above the current debt.
 */
export const DynamicCapFragment = graphql(
  `fragment DynamicCap on DynamicCap {
    __typename
    maxCap {
      ...TokenAmount
    }
    step {
      ...PercentValue
    }
    maxIncrease {
      ...TokenAmount
    }
    minIncrease {
      ...TokenAmount
    }
    updateIntervalSeconds
    maxNextCap {
      ...TokenAmount
    }
    nextUpdateAt
  }`,
  [PercentValueFragment, TokenAmountFragment],
);
export type DynamicCap = FragmentOf<typeof DynamicCapFragment>;

/**
 * How much of a reserve anyone can borrow in one transaction right now,
 * and what stops a larger borrow.
 */
export const InstantBorrowLiquidityFragment = graphql(
  `fragment InstantBorrowLiquidity on InstantBorrowLiquidity {
    __typename
    amount {
      ...TokenAmount
    }
    limitedBy
  }`,
  [TokenAmountFragment],
);
export type InstantBorrowLiquidity = FragmentOf<
  typeof InstantBorrowLiquidityFragment
>;

export const ReserveBorrowInfoFragment = graphql(
  `fragment ReserveBorrowInfo on ReserveBorrowInfo {
    __typename
    apy {
      ...PercentValue
    }
    total {
      ...TokenAmount
    }
    borrowCap {
      ...TokenAmount
    }
    reserveFactor {
      ...PercentValue
    }
    availableLiquidity {
      ...TokenAmount
    }
    utilizationRate {
      ...PercentValue
    }
    baseVariableBorrowRate{
      ...PercentValue
    }
    variableRateSlope1 {
      ...PercentValue
    }
    variableRateSlope2 {
      ...PercentValue
    }
    optimalUsageRate {
      ...PercentValue
    }
    borrowingState
    borrowCapReached
    dynamicCap {
      ...DynamicCap
    }
    instantBorrowLiquidity {
      ...InstantBorrowLiquidity
    }
  }`,
  [
    PercentValueFragment,
    TokenAmountFragment,
    DynamicCapFragment,
    InstantBorrowLiquidityFragment,
  ],
);
export type ReserveBorrowInfo = FragmentOf<typeof ReserveBorrowInfoFragment>;

export const ReserveIsolationModeConfigFragment = graphql(
  `fragment ReserveIsolationModeConfig on ReserveIsolationModeConfig {
    __typename
    canBeCollateral
    canBeBorrowed
    debtCeiling {
      ...TokenAmount
    }
    debtCeilingDecimals
    totalBorrows {
      ...TokenAmount
    }
  }`,
  [TokenAmountFragment],
);
export type ReserveIsolationModeConfig = FragmentOf<
  typeof ReserveIsolationModeConfigFragment
>;

export const ReserveUserStateFragment = graphql(
  `fragment ReserveUserState on ReserveUserState {
    __typename
    balance {
      ...TokenAmount
    }
    suppliable {
      ...TokenAmount
    }
    borrowable {
      ...TokenAmount
    }
    emode {
      ...EmodeReserveInfo
    }
    canBeCollateral
    canBeBorrowed
    isInIsolationMode
    canSwapSupplyFrom: canSwapFrom(type: SUPPLY_SWAP)
    canSwapSupplyTo: canSwapTo(type: SUPPLY_SWAP)
    canSwapWithdrawFrom: canSwapFrom(type: WITHDRAW_SWAP)
    canSwapWithdrawTo: canSwapTo(type: WITHDRAW_SWAP)
    canSwapBorrowFrom: canSwapFrom(type: BORROW_SWAP)
    canSwapBorrowTo: canSwapTo(type: BORROW_SWAP)
    canRepayWithSupply: canSwapFrom(type: REPAY_WITH_SUPPLY)
    canRepayWithThisSupply: canSwapTo(type: REPAY_WITH_SUPPLY)
    canLeverage: canSwapFrom(type: LEVERAGE)
    canLeverageWith: canSwapTo(type: LEVERAGE)
  }`,
  [TokenAmountFragment, EmodeReserveInfoFragment],
);
export type ReserveUserState = FragmentOf<typeof ReserveUserStateFragment>;

export const ReserveFragment = graphql(
  `fragment Reserve on Reserve {
    __typename
    market {
      ...MarketInfo
    }
    underlyingToken {
      ...Currency
    }
    aToken {
      ...Currency
    }
    vToken {
      ...Currency
    }
    acceptsNative {
      ...NativeCurrency
    }
    size {
      ...TokenAmount
    }
    usdExchangeRate
    usdOracleAddress
    isFrozen
    isPaused
    flashLoanEnabled
    interestRateStrategyAddress
    permitSupported
    supplyInfo {
      ...ReserveSupplyInfo
    }
    borrowInfo {
      ...ReserveBorrowInfo
    }
    isolationModeConfig {
      ...ReserveIsolationModeConfig
    }
    eModeInfo {
      ...EmodeReserveInfo
    }
    incentives {
      ...ReserveIncentive
    }
    canSwapSupplyFrom: canSwapFrom(type: SUPPLY_SWAP)
    canSwapSupplyTo: canSwapTo(type: SUPPLY_SWAP)
    canSwapWithdrawFrom: canSwapFrom(type: WITHDRAW_SWAP)
    canSwapWithdrawTo: canSwapTo(type: WITHDRAW_SWAP)
    canSwapBorrowFrom: canSwapFrom(type: BORROW_SWAP)
    canSwapBorrowTo: canSwapTo(type: BORROW_SWAP)
    canRepayWithSupply: canSwapFrom(type: REPAY_WITH_SUPPLY)
    canRepayWithThisSupply: canSwapTo(type: REPAY_WITH_SUPPLY)
    canLeverage: canSwapFrom(type: LEVERAGE)
    canLeverageWith: canSwapTo(type: LEVERAGE)
    userState {
      ...ReserveUserState
    }
  }`,
  [
    MarketInfoFragment,
    CurrencyFragment,
    NativeCurrencyFragment,
    TokenAmountFragment,
    ReserveSupplyInfoFragment,
    ReserveBorrowInfoFragment,
    ReserveIsolationModeConfigFragment,
    EmodeReserveInfoFragment,
    ReserveIncentiveFragment,
    ReserveUserStateFragment,
  ],
);
export type Reserve = FragmentOf<typeof ReserveFragment>;
