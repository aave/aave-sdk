import type { UnexpectedError } from '@aave/core';
import {
  type APYSample,
  BorrowAPYHistoryQuery,
  type BorrowAPYHistoryRequest,
  type Reserve,
  ReserveOracleQuery,
  type ReserveOracleRequest,
  ReserveQuery,
  type ReserveRequest,
  type ReserveWithOracle,
  SupplyAPYHistoryQuery,
  type SupplyAPYHistoryRequest,
} from '@aave/graphql';
import type { ResultAsync } from '@aave/types';
import type { AaveClient } from '../AaveClient';

/**
 * Fetches a specific reserve by market address, token address, and chain ID.
 *
 * ```ts
 * const result = await reserve(client, {
 *   market: evmAddress('0x87870bca3f3fd6335c3f4ce8392d69350b4fa4e2'),
 *   underlyingToken: evmAddress('0xa0b86a33e6441c8c5f0bb9b7e5e1f8bbf5b78b5c'),
 *   chainId: chainId(1),
 * });
 * ```
 *
 * @param client - Aave client.
 * @param request - The reserve request parameters.
 * @returns The reserve data, or null if not found.
 */
export function reserve(
  client: AaveClient,
  request: ReserveRequest,
): ResultAsync<Reserve | null, UnexpectedError> {
  return client.query(ReserveQuery, {
    request,
  });
}

/**
 * Fetches a reserve's oracle: its price source, price, feeds and administration.
 *
 * ```ts
 * const result = await reserveOracle(client, {
 *   market: evmAddress('0x87870bca3f3fd6335c3f4ce8392d69350b4fa4e2'),
 *   underlyingToken: evmAddress('0xa0b86a33e6441c8c5f0bb9b7e5e1f8bbf5b78b5c'),
 *   chainId: chainId(1),
 * });
 * ```
 *
 * @param client - Aave client.
 * @param request - The reserve request parameters.
 * @returns The reserve with its oracle, or null if the reserve is not found. The oracle is null when the reserve has no price source yet.
 */
export function reserveOracle(
  client: AaveClient,
  request: ReserveOracleRequest,
): ResultAsync<ReserveWithOracle | null, UnexpectedError> {
  return client.query(ReserveOracleQuery, {
    request,
  });
}

/**
 * Fetches historical borrow APY data for a given underlying asset on a specific market,
 * within a defined time window.
 *
 * The returned data represents APY samples over time, or `null` if unavailable.
 *
 * @param client - The Aave client instance used to perform the query.
 * @param request - The borrow APY history request parameters.
 * @returns A `ResultAsync` containing an array of APY samples, or `null` if not found.
 */

export function borrowAPYHistory(
  client: AaveClient,
  request: BorrowAPYHistoryRequest,
): ResultAsync<APYSample[] | null, UnexpectedError> {
  return client.query(BorrowAPYHistoryQuery, {
    request,
  });
}

/**
 * Fetches historical supply APY data for a given underlying asset on a specific market,
 * within a defined time window.
 *
 * The returned data represents APY samples over time, or `null` if unavailable.
 *
 * @param client - The Aave client instance used to perform the query.
 * @param request - The supply APY history request parameters.
 * @returns A `ResultAsync` containing an array of APY samples, or `null` if not found.
 */

export function supplyAPYHistory(
  client: AaveClient,
  request: SupplyAPYHistoryRequest,
): ResultAsync<APYSample[] | null, UnexpectedError> {
  return client.query(SupplyAPYHistoryQuery, {
    request,
  });
}
