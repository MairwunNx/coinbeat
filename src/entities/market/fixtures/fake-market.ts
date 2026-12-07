import type { Candle, Exchange, Resolution, Tick } from "#shared/providers/index.ts";
import recorded from "./candles.json";

// Candles recorded from Binance and OKX on 2026-12-07 at 14:23:53 UTC, as [open time, close]: BTC and ETH for a
// day, Gram and Toncoin for a year, BTC for a month, and OKX's 4-hour Gram candles for a month.
export const NOW = recorded.now;
type Rows = readonly (readonly number[])[];
const candles = (rows: Rows): Candle[] => rows.map(([time = 0, close = 0]) => ({ time, close }));
export const RECORDED = {
  BTC_15m: candles(recorded.BTC_15m),
  ETH_15m: candles(recorded.ETH_15m),
  GRAM_3d: candles(recorded.GRAM_3d),
  TON_3d: candles(recorded.TON_3d),
  BTC_8h: candles(recorded.BTC_8h),
  GRAM_4h_okx: candles(recorded.GRAM_4h_okx),
};

type Book = Readonly<Record<string, Partial<Record<Resolution, readonly Candle[]>>>>;

// An exchange that serves the recorded candles. `delisted` pairs keep their history but don't trade.
export const fakeExchange = (name: string, pairOf: (base: string) => string, book: Book, delisted: string[] = []) => {
  const requests: { pair: string; resolution: Resolution; from: number }[] = [];
  const ticks = new Map<string, Tick>();
  const watched: string[] = [];
  const exchange: Exchange = {
    name,
    pairOf,
    trades: async (pair) => pair in book && !delisted.includes(pair),
    candles: async (pair, resolution, from) => {
      requests.push({ pair, resolution, from });
      return (book[pair]?.[resolution] ?? []).filter((candle) => candle.time >= from && candle.time <= NOW);
    },
    watch: (pair) => {
      watched.push(pair);
    },
    tick: (pair) => ticks.get(pair),
    close: () => {},
  };
  return { exchange, requests, ticks, watched };
};

export const fakeBinance = () =>
  fakeExchange(
    "binance",
    (base) => `${base}USDT`,
    {
      BTCUSDT: { "15m": RECORDED.BTC_15m, "8h": RECORDED.BTC_8h },
      ETHUSDT: { "15m": RECORDED.ETH_15m },
      GRAMUSDT: { "3d": RECORDED.GRAM_3d },
      TONUSDT: { "3d": RECORDED.TON_3d },
    },
    ["TONUSDT"],
  );

// XYZ trades only on OKX: it borrows Gram's 4-hour candles.
export const fakeOkx = () =>
  fakeExchange("okx", (base) => `${base}-USDT`, { "XYZ-USDT": { "8h": RECORDED.GRAM_4h_okx } });
