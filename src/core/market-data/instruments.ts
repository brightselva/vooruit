/** Instrument metadata (market data spec §1.2). Copied into the manifest by the pipeline. */
export type Category = 'forex' | 'metals';

export interface Instrument {
  symbol: string;
  category: Category;
  /** Price decimals. Prices are stored as integer points (price / point). */
  digits: number;
  point: number;
  /** All instruments here use a 10-point pip. */
  pipSize: number;
  contractSize: number;
  baseCcy: string;
  quoteCcy: string;
  minLot: number;
  lotStep: number;
}

function instrument(
  symbol: string,
  category: Category,
  digits: number,
  contractSize: number,
  baseCcy: string,
  quoteCcy: string,
): Instrument {
  return {
    symbol,
    category,
    digits,
    point: Number(`1e-${digits}`),
    pipSize: Number(`1e-${digits - 1}`),
    contractSize,
    baseCcy,
    quoteCcy,
    minLot: 0.01,
    lotStep: 0.01,
  };
}

// Metal contract sizes are unverified until E02-S01-T09 (ISS-004).
export const INSTRUMENTS: readonly Instrument[] = [
  instrument('EURUSD', 'forex', 5, 100_000, 'EUR', 'USD'),
  instrument('GBPUSD', 'forex', 5, 100_000, 'GBP', 'USD'),
  instrument('USDCAD', 'forex', 5, 100_000, 'USD', 'CAD'),
  instrument('USDJPY', 'forex', 3, 100_000, 'USD', 'JPY'),
  instrument('USDCHF', 'forex', 5, 100_000, 'USD', 'CHF'),
  instrument('AUDUSD', 'forex', 5, 100_000, 'AUD', 'USD'),
  instrument('NZDUSD', 'forex', 5, 100_000, 'NZD', 'USD'),
  instrument('XAUUSD', 'metals', 2, 100, 'XAU', 'USD'),
  instrument('XAGUSD', 'metals', 3, 5_000, 'XAG', 'USD'),
];

export function getInstrument(symbol: string): Instrument | undefined {
  return INSTRUMENTS.find((i) => i.symbol === symbol);
}
