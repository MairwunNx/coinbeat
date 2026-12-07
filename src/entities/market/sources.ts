import type { Exchange } from "#shared/providers/index.ts";
import { catalogCoin } from "./catalog.ts";
import type { Coin, Source } from "./types.ts";

// A coin no exchange lists is asked about again after ten minutes: it may have been listed since.
const MISSING_TTL_MS = 600_000;

// Finds where a coin trades: Binance first, then OKX. The answer is kept: one request per coin.
export const createSources = (binance: Exchange, okx: Exchange) => {
  const exchanges = [binance, okx];
  const found = new Map<string, Coin>();
  const missing = new Map<string, number>();

  const locate = async (symbol: string): Promise<Source | undefined> => {
    for (const exchange of exchanges) {
      const pair = exchange.pairOf(symbol);
      if (await exchange.trades(pair)) return { exchange, pair };
    }
    return undefined;
  };

  // A ticker in Coinbeat's form (see normalizeSymbol), or undefined when nobody trades it.
  return async (symbol: string): Promise<Coin | undefined> => {
    const known = found.get(symbol);
    if (known) return known;
    if (Date.now() - (missing.get(symbol) ?? Number.NEGATIVE_INFINITY) < MISSING_TTL_MS) return undefined;
    const info = catalogCoin(symbol);
    const source = symbol === "USDT" ? undefined : await locate(symbol);
    if (symbol !== "USDT" && !source) {
      missing.set(symbol, Date.now());
      return undefined;
    }
    const former = info?.formerly &&
      source && { exchange: source.exchange, pair: source.exchange.pairOf(info.formerly) };
    const coin: Coin = { symbol, ...(info && { info }), ...(source && { source }), ...(former && { former }) };
    found.set(symbol, coin);
    return coin;
  };
};
createSources.inject = ["binance", "okx"] as const;
