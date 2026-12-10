import { describe, expect, it } from 'vitest';
import { getInstrument, INSTRUMENTS } from './instruments.ts';

describe('instruments', () => {
  it('has the nine launch instruments with the spec metadata', () => {
    expect(INSTRUMENTS.map((i) => i.symbol)).toEqual([
      'EURUSD',
      'GBPUSD',
      'USDCAD',
      'USDJPY',
      'USDCHF',
      'AUDUSD',
      'NZDUSD',
      'XAUUSD',
      'XAGUSD',
    ]);
    expect(getInstrument('USDJPY')).toMatchObject({
      digits: 3,
      point: 0.001,
      pipSize: 0.01,
      quoteCcy: 'JPY',
      contractSize: 100_000,
    });
    expect(getInstrument('EURUSD')).toMatchObject({ digits: 5, point: 0.00001, pipSize: 0.0001, category: 'forex' });
    expect(getInstrument('XAUUSD')).toMatchObject({ digits: 2, pipSize: 0.1, contractSize: 100, category: 'metals' });
    expect(getInstrument('XAGUSD')).toMatchObject({ digits: 3, pipSize: 0.01, contractSize: 5000 });
  });

  it('returns undefined for unknown symbols', () => {
    expect(getInstrument('BTCUSD')).toBeUndefined();
  });
});
