import type { FragmentOf } from 'gql.tada';
import { ReserveFragment, ReserveOracleFragment } from './fragments';
import { graphql, type RequestOf } from './graphql';

/**
 * @internal
 */
export const ReserveQuery = graphql(
  `query Reserve($request: ReserveRequest!) {
    value: reserve(request: $request) {
      ...Reserve
    }
  }`,
  [ReserveFragment],
);
export type ReserveRequest = RequestOf<typeof ReserveQuery>;

export const ReserveWithOracleFragment = graphql(
  `fragment ReserveWithOracle on Reserve {
    __typename
    oracle {
      ...ReserveOracle
    }
  }`,
  [ReserveOracleFragment],
);
export type ReserveWithOracle = FragmentOf<typeof ReserveWithOracleFragment>;

/**
 * @internal
 */
export const ReserveOracleQuery = graphql(
  `query ReserveOracle($request: ReserveRequest!) {
    value: reserve(request: $request) {
      ...ReserveWithOracle
    }
  }`,
  [ReserveWithOracleFragment],
);
export type ReserveOracleRequest = RequestOf<typeof ReserveOracleQuery>;
