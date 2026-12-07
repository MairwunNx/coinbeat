import type { Log } from "#shared/log/index.ts";
import type { OpenSocket } from "#shared/socket/index.ts";
import { type Fetch, getJson } from "./http.ts";
import { createTickerStream } from "./ticker-stream.ts";
import type { Exchange, Resolution } from "./types.ts";

const REST = "https://www.okx.com/api/v5";
// Port 8443 is being retired: OKX asks clients to move to 443.
const STREAM = "wss://ws.okx.com/ws/v5/public";
// OKX gives at most 300 candles a request.
const MAX_CANDLES = 300;

// OKX has no 8-hour bar: 4-hour ones serve, and a series takes every second one. Days start at UTC.
const BARS: Readonly<Record<Resolution, readonly [bar: string, ms: number]>> = {
  "1m": ["1m", 60_000],
  "15m": ["15m", 900_000],
  "2h": ["2H", 7_200_000],
  "8h": ["4H", 14_400_000],
  "1d": ["1Dutc", 86_400_000],
  "3d": ["3Dutc", 259_200_000],
};

type Reply<T> = { code: string; msg: string; data: T };
type TickerData = {
  arg?: { channel: string };
  data?: { instId: string; last: string; open24h: string; volCcy24h: string }[];
};

// OKX answers 200 with an error code of its own. 51001 means the instrument doesn't exist.
export class OkxError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(`OKX ${code}: ${message}`);
    this.name = "OkxError";
    this.code = code;
  }
}

const UNKNOWN_INSTRUMENT = "51001";

// OKX, the fallback for coins Binance doesn't list.
export const createOkx = (fetch: Fetch, log: Log, openSocket: OpenSocket): Exchange => {
  const get = async <T>(path: string) => {
    const reply = await getJson<Reply<T>>(fetch, `${REST}${path}`);
    if (reply.code !== "0") throw new OkxError(reply.code, reply.msg);
    return reply.data;
  };

  const stream = createTickerStream(
    {
      name: "okx",
      url: STREAM,
      ping: "ping",
      batch: 100,
      subscribe: (pairs) =>
        JSON.stringify({ op: "subscribe", args: pairs.map((instId) => ({ channel: "tickers", instId })) }),
      parse: (text) => {
        const ticker = (JSON.parse(text) as TickerData).data?.[0];
        return ticker
          ? [ticker.instId, { price: +ticker.last, open: +ticker.open24h, volume: +ticker.volCcy24h }]
          : undefined;
      },
    },
    log,
    openSocket,
  );

  return {
    name: "okx",
    pairOf: (base) => `${base}-USDT`,
    trades: async (pair) => {
      try {
        const [instrument] = await get<{ state: string }[]>(
          `/public/instruments?instType=SPOT&instId=${encodeURIComponent(pair)}`,
        );
        return instrument?.state === "live";
      } catch (error) {
        if (error instanceof OkxError && error.code === UNKNOWN_INSTRUMENT) return false;
        throw error;
      }
    },
    candles: async (pair, resolution, from) => {
      const [bar, ms] = BARS[resolution];
      const limit = Math.min(MAX_CANDLES, Math.max(1, Math.ceil((Date.now() - from) / ms) + 1));
      const rows = await get<string[][]>(
        `/market/candles?instId=${encodeURIComponent(pair)}&bar=${bar}&limit=${limit}`,
      );
      // Newest first on the wire.
      return rows
        .map(([time = "", , , , close = ""]) => ({ time: +time, close: +close }))
        .filter((candle) => candle.time >= from)
        .reverse();
    },
    ...stream,
  };
};
createOkx.inject = ["fetch", "log", "openSocket"] as const;
