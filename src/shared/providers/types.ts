// A candle as Coinbeat keeps it: when it opened, in unix milliseconds, and its closing price.
export type Candle = { readonly time: number; readonly close: number };

// The live price, the price 24 hours ago, the turnover of 24 hours in the quote currency, and when it arrived.
export type Tick = { readonly price: number; readonly open: number; readonly volume: number; readonly at: number };

export type Resolution = "1m" | "15m" | "2h" | "8h" | "1d" | "3d";

export const RESOLUTION_MS: Readonly<Record<Resolution, number>> = {
  "1m": 60_000,
  "15m": 900_000,
  "2h": 7_200_000,
  "8h": 28_800_000,
  "1d": 86_400_000,
  "3d": 259_200_000,
};

// What Coinbeat needs from an exchange: whether a pair trades, its candles, and its live price.
export type Exchange = {
  readonly name: string;
  // the exchange's name for a coin against USDT: BTCUSDT on Binance, BTC-USDT on OKX
  pairOf: (base: string) => string;
  trades: (pair: string) => Promise<boolean>;
  // candles that opened at `from` or later, oldest first, the last one still open
  candles: (pair: string, resolution: Resolution, from: number) => Promise<Candle[]>;
  // starts the live price of a pair: one connection carries every pair
  watch: (pair: string) => void;
  tick: (pair: string) => Tick | undefined;
  close: () => void;
};
