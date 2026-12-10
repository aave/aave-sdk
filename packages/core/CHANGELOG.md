# @aave/core

## 0.2.0

### Minor Changes

- e2fd833: **feat:** v3 swaps and orders through the backend: swap and leverage quote actions and hooks, order prepare, submit, status and cancel with `waitForOrderOutcome` and `isOrderOutcome`, polling `useOrderStatus` and `usePendingOrders`, swap activities in `userTransactionHistory`, a `swapStatusInterval` environment setting, and swap eligibility flags on `Reserve` and `ReserveUserState` (`canSwapSupplyFrom`, `canRepayWithSupply`, `canLeverageWith` and the rest, one per `PositionSwapType` and side)

### Patch Changes

- Updated dependencies [e2fd833]
  - @aave/types@0.4.0

## 0.1.1

### Patch Changes

- Updated dependencies [b9220ee]
  - @aave/types@0.3.0

## 0.1.0

### Minor Changes

- 67ee5ad: **chore:** extract core logic into internal @aave/core package

### Patch Changes

- Updated dependencies [67ee5ad]
- Updated dependencies [df44eb5]
  - @aave/types@0.2.0
