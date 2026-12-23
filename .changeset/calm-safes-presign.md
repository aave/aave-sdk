---
"@aave/graphql": minor
"@aave/client": minor
"@aave/react": minor
---

**feat:** supply and withdraw swap quotes can now answer the token swap `SwapByTransaction` variants, and `useSupplySwapOrder` and `useWithdrawSwapOrder` place them by transaction through the handler's `OrderTransactionRequest` case. `supplySwapQuote` and `withdrawSwapQuote` now return a union, so narrow on `__typename` before reading `approvals`
