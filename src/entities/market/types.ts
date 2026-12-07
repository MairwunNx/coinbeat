import type { Exchange } from "#shared/providers/index.ts";
import type { CoinInfo } from "./catalog.ts";

// Where a coin's prices come from: an exchange and its pair against USDT.
export type Source = { readonly exchange: Exchange; readonly pair: string };

// A coin the market found. USDT has no source: it stands for the dollar, one to one.
export type Coin = {
  readonly symbol: string;
  readonly info?: CoinInfo;
  readonly source?: Source;
  readonly former?: Source;
};

// The price of a dollar in a fiat currency, now and on the days of a chart's points. The fx entity provides it.
export type Rates = {
  now: (quote: string) => Promise<number>;
  onDays: (quote: string, days: readonly string[]) => Promise<ReadonlyMap<string, number>>;
};

// A coin no exchange has data for: the /new wizard says so instead of sending an empty widget.
export class NoMarketData extends Error {
  readonly symbol: string;

  constructor(symbol: string) {
    super(`No market data for ${symbol}`);
    this.name = "NoMarketData";
    this.symbol = symbol;
  }
}
