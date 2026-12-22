---
"@aave/graphql": patch
"@aave/client": patch
"@aave/react": patch
---

**fix:** supply and withdraw swap quotes can now answer the token swap `SwapByTransaction` variants, and `useSupplySwapOrder` and `useWithdrawSwapOrder` place them by transaction through the handler's `OrderTransactionRequest` case
