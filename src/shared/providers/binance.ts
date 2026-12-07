import type { Log } from "#shared/log/index.ts";
import type { OpenSocket } from "#shared/socket/index.ts";
import { type Fetch, getJson, HttpError } from "./http.ts";
import { createTickerStream } from "./ticker-stream.ts";
import type { Exchange } from "./types.ts";

const REST = "https://api.binance.com/api/v3";
const STREAM = "wss://stream.binance.com:9443/stream";

type Kline = [time: number, open: string, high: string, low: string, close: string, ...rest: unknown[]];
type MiniTicker = { data?: { s: string; c: string; o: string; q: string } };

export type Binance = Exchange & {
  // the last price of each pair, fiat ones included: EURUSDT, USDTTRY
  prices: (pairs: readonly string[]) => Promise<Map<string, number>>;
};

// Binance, the main source: REST for candles, combined streams of 24-hour mini tickers for live prices.
// Binance takes five messages a second from a client and 1024 streams a connection: 250 pairs a message keep
// even a full resubscribe under the limit.
export const createBinance = (fetch: Fetch, log: Log, openSocket: OpenSocket): Binance => {
  const stream = createTickerStream(
    {
      name: "binance",
      url: STREAM,
      batch: 250,
      subscribe: (pairs) =>
        JSON.stringify({ method: "SUBSCRIBE", params: pairs.map((pair) => `${pair.toLowerCase()}@miniTicker`), id: 1 }),
      parse: (text) => {
        const ticker = (JSON.parse(text) as MiniTicker).data;
        return ticker?.s ? [ticker.s, { price: +ticker.c, open: +ticker.o, volume: +ticker.q }] : undefined;
      },
    },
    log,
    openSocket,
  );

  const trades = async (pair: string) => {
    try {
      const info = await getJson<{ symbols: { status: string }[] }>(
        fetch,
        `${REST}/exchangeInfo?symbol=${encodeURIComponent(pair)}`,
      );
      return info.symbols[0]?.status === "TRADING";
    } catch (error) {
      // Binance answers 400 for a symbol it doesn't list.
      if (error instanceof HttpError && error.status === 400) return false;
      throw error;
    }
  };

  return {
    name: "binance",
    pairOf: (base) => `${base}USDT`,
    trades,
    candles: async (pair, resolution, from) => {
      const url = `${REST}/klines?symbol=${encodeURIComponent(pair)}&interval=${resolution}&startTime=${from}&limit=1000`;
      return (await getJson<Kline[]>(fetch, url)).map(([time, , , , close]) => ({ time, close: +close }));
    },
    prices: async (pairs) => {
      const url = `${REST}/ticker/price?symbols=${encodeURIComponent(JSON.stringify(pairs))}`;
      const list = await getJson<{ symbol: string; price: string }[]>(fetch, url);
      return new Map(list.map(({ symbol, price }) => [symbol, +price]));
    },
    ...stream,
  };
};
createBinance.inject = ["fetch", "log", "openSocket"] as const;
