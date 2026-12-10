/**
 * The order direction for sorting results.
 */
export enum OrderDirection {
  Asc = 'ASC',
  Desc = 'DESC',
}

/**
 * The page size for paginated results.
 */
export enum PageSize {
  Ten = 'TEN',
  Fifty = 'FIFTY',
}

/**
 * The time window for the historical data.
 */
export enum TimeWindow {
  LastDay = 'LAST_DAY',
  LastWeek = 'LAST_WEEK',
  LastMonth = 'LAST_MONTH',
  LastSixMonths = 'LAST_SIX_MONTHS',
  LastYear = 'LAST_YEAR',
}

/**
 * The operation type for transactions, used for tracking transaction processing.
 */
export enum OperationType {
  Borrow = 'BORROW',
  Repay = 'REPAY',
  ReserveUsedAsCollateralEnabled = 'RESERVE_USED_AS_COLLATERAL_ENABLED',
  ReserveUsedAsCollateralDisabled = 'RESERVE_USED_AS_COLLATERAL_DISABLED',
  Supply = 'SUPPLY',
  UserEmodeSet = 'USER_EMODE_SET',
  Withdraw = 'WITHDRAW',
  VaultDeployed = 'VAULT_DEPLOYED',
  VaultDeposit = 'VAULT_DEPOSIT',
  VaultFeeUpdated = 'VAULT_FEE_UPDATED',
  VaultFeeWithdrawn = 'VAULT_FEE_WITHDRAWN',
  VaultWithdraw = 'VAULT_WITHDRAW',
  Liquidation = 'LIQUIDATION',
  VaultTransfer = 'VAULT_TRANSFER',
  RevenueSplitterOwnerDeployed = 'REVENUE_SPLITTER_OWNER_DEPLOYED',
  RevenueSplitterOwnerTransfer = 'REVENUE_SPLITTER_OWNER_TRANSFER',
}

/**
 * The filter for chains.
 */
export enum ChainsFilter {
  TESTNET_ONLY = 'TESTNET_ONLY',
  MAINNET_ONLY = 'MAINNET_ONLY',
  ALL = 'ALL',
}

/**
 * The action type for vault user history.
 */
export enum VaultUserHistoryAction {
  Deposit = 'DEPOSIT',
  Withdraw = 'WITHDRAW',
}

/**
 * The time window for the vault user activity.
 */
export enum VaultUserActivityTimeWindow {
  LastWeek = 'LAST_WEEK',
  LastMonth = 'LAST_MONTH',
  LastYear = 'LAST_YEAR',
  Max = 'MAX',
}

/**
 * How a reserve's price source prices the asset.
 */
export enum ReserveOracleKind {
  /**
   * The price follows one or more market feeds.
   */
  Market = 'MARKET',
  /**
   * The price is a constant set in the source contract.
   */
  Fixed = 'FIXED',
  /**
   * The price is set by hand by an admin.
   */
  Manual = 'MANUAL',
}

/**
 * What kind of account owns an oracle or feed contract.
 */
export enum ReserveOracleOwnerKind {
  /**
   * A Safe multisig.
   */
  Safe = 'SAFE',
  /**
   * An externally owned account, with no code.
   */
  Eoa = 'EOA',
  /**
   * A contract that is not a Safe.
   */
  Contract = 'CONTRACT',
}

/**
 * What stops a larger borrow from a reserve in one transaction.
 */
export enum BorrowLimit {
  /**
   * The reserve is not active.
   */
  INACTIVE = 'INACTIVE',
  /**
   * The reserve is paused.
   */
  PAUSED = 'PAUSED',
  /**
   * The reserve is frozen.
   */
  FROZEN = 'FROZEN',
  /**
   * Borrowing is disabled on the reserve outside eMode.
   */
  BORROWING_DISABLED = 'BORROWING_DISABLED',
  /**
   * The borrow cap leaves less than the pool holds.
   */
  BORROW_CAP = 'BORROW_CAP',
  /**
   * The pool holds less than the borrow cap leaves.
   */
  LIQUIDITY = 'LIQUIDITY',
}

/**
 * The kind of position swap a reserve flag is asked for.
 */
export enum PositionSwapType {
  /**
   * Current collateral to new collateral.
   */
  SupplySwap = 'SUPPLY_SWAP',
  /**
   * Collateral withdrawn to a wallet token.
   */
  WithdrawSwap = 'WITHDRAW_SWAP',
  /**
   * Current debt to new debt.
   */
  BorrowSwap = 'BORROW_SWAP',
  /**
   * Debt repaid to the collateral that repays it.
   */
  RepayWithSupply = 'REPAY_WITH_SUPPLY',
  /**
   * Debt borrowed to the collateral bought.
   */
  Leverage = 'LEVERAGE',
}
