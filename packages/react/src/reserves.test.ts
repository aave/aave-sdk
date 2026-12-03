import {
  ReserveOracleKind,
  ReserveOracleOwnerKind,
  ReserveOracleQuery,
  type ReserveWithOracle,
} from '@aave/graphql';
import {
  type BigIntString,
  bigDecimal,
  chainId,
  dateTime,
  evmAddress,
  txHash,
} from '@aave/types';
import { graphql, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { useReserveOracle } from './reserves';
import { renderHookWithinContext } from './test-utils';

const bigInt = (value: string) => value as BigIntString;

const FEED = evmAddress('0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419');
const SOURCE = evmAddress('0x4e844125952D32AcdF339BE976c98E22F6F318dB');

const oracle = {
  __typename: 'ReserveOracle',
  address: SOURCE,
  kind: ReserveOracleKind.Market,
  description: 'WETH / USD',
  price: {
    __typename: 'DecimalValue',
    raw: bigInt('200000000000'),
    decimals: 8,
    value: bigDecimal('2000'),
  },
  lastUpdatedAt: dateTime('2026-11-30T10:00:00Z'),
  maturity: null,
  marketPrice: {
    __typename: 'ReserveOracleMarketPrice',
    price: bigDecimal('1999.5'),
    lastUpdatedAt: dateTime('2026-11-30T10:01:00Z'),
  },
  provider: {
    __typename: 'ReserveOracleProvider',
    name: 'Chainlink',
    url: 'https://chain.link',
  },
  administration: {
    __typename: 'ReserveOracleAdministration',
    label: null,
    owner: evmAddress('0x2cc0Dc9F3A5C8F3A7d0e5D1B0a9F6B7B6D7f5e11'),
    ownerKind: ReserveOracleOwnerKind.Safe,
    threshold: 3,
    signers: [evmAddress('0x1a2B3c4D5e6F7a8B9c0D1e2F3a4B5c6D7e8F9a0B')],
  },
  createdAt: dateTime('2023-03-01T00:00:00Z'),
  creationTx: txHash(
    '0x0000000000000000000000000000000000000000000000000000000000000001',
  ),
  feeds: [
    {
      __typename: 'ReserveOracleFeed',
      address: FEED,
      description: 'ETH / USD',
      lastUpdatedAt: dateTime('2026-11-30T10:00:00Z'),
      answer: {
        __typename: 'DecimalValue',
        raw: bigInt('200000000000'),
        decimals: 8,
        value: bigDecimal('2000'),
      },
      heartbeatSeconds: 3600,
      deviationThreshold: {
        __typename: 'PercentValue',
        raw: bigInt('500000000000000'),
        decimals: 18,
        value: bigDecimal('0.0005'),
        formatted: bigDecimal('0.05'),
      },
      administration: null,
    },
  ],
  cappedRates: null,
} satisfies NonNullable<ReserveWithOracle['oracle']>;

const request = {
  market: evmAddress('0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2'),
  underlyingToken: evmAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
  chainId: chainId(1),
};

const server = setupServer();

describe(`Given the '${useReserveOracle.name}' hook`, () => {
  beforeAll(() => {
    server.listen();
  });

  afterEach(() => {
    server.resetHandlers();
  });

  afterAll(() => {
    server.close();
  });

  describe('When the reserve has an oracle', () => {
    it('Then it should send the reserve request and return the oracle', async () => {
      let received: unknown;
      server.use(
        graphql.query(ReserveOracleQuery, ({ variables }) => {
          received = variables;
          return HttpResponse.json({
            data: {
              value: { __typename: 'Reserve', oracle },
            },
          });
        }),
      );

      const { result } = renderHookWithinContext(() =>
        useReserveOracle(request),
      );

      await vi.waitUntil(() => !result.current.loading);

      expect(received).toEqual({ request });
      expect(result.current.error).toBeUndefined();
      expect(result.current.data?.oracle).toEqual(oracle);
    });
  });

  describe('When the reserve has no price source yet', () => {
    it('Then the oracle should be null', async () => {
      server.use(
        graphql.query(ReserveOracleQuery, () =>
          HttpResponse.json({
            data: { value: { __typename: 'Reserve', oracle: null } },
          }),
        ),
      );

      const { result } = renderHookWithinContext(() =>
        useReserveOracle(request),
      );

      await vi.waitUntil(() => !result.current.loading);

      expect(result.current.error).toBeUndefined();
      expect(result.current.data?.oracle).toBeNull();
    });
  });
});
