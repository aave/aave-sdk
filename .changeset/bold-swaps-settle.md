---
"@aave/types": minor
"@aave/core": minor
"@aave/graphql": minor
"@aave/client": minor
"@aave/react": minor
---

**feat:** v3 swaps and orders through the backend: swap and leverage quote actions and hooks, order prepare, submit, status and cancel with `waitForOrderOutcome` and `isOrderOutcome`, polling `useOrderStatus` and `usePendingOrders`, swap activities in `userTransactionHistory`, a `swapStatusInterval` environment setting, and swap eligibility flags on `Reserve` and `ReserveUserState` (`canSwapSupplyFrom`, `canRepayWithSupply`, `canLeverageWith` and the rest, one per `PositionSwapType` and side)
