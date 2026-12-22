---
"@aave/graphql": patch
"@aave/client": patch
"@aave/react": patch
---

**fix:** a contract wallet's supply or withdraw swap that sells its aTokens is now placed with `submitOrder` `byTransaction`, through the handler's `OrderTransactionRequest` case
