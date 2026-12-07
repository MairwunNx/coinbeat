import { type Candle, RESOLUTION_MS, type Resolution } from "#shared/providers/index.ts";
import type { Clock } from "#shared/time/index.ts";
import type { CandleDal } from "./dal.ts";
import type { Source } from "./types.ts";

export type Candles = (source: Source, resolution: Resolution, from: number) => Promise<Candle[]>;

// Candles from `from` to now: the database holds the closed ones, the exchange gives only what came after them.
// Closed candles go to the database, older ones than the window leave it.
export const createCandles =
  (dal: CandleDal, clock: Clock): Candles =>
  async ({ exchange, pair }, resolution, from) => {
    const symbol = `${exchange.name}:${pair}`;
    const stored = await dal.since(symbol, resolution, from);
    const last = stored.at(-1);
    const fresh = await exchange.candles(pair, resolution, last ? last.time + 1 : from);
    const now = clock.now();
    const closed = fresh.filter((candle) => candle.time + RESOLUTION_MS[resolution] <= now);
    if (closed.length > 0) {
      await dal.save(symbol, resolution, closed);
      await dal.prune(symbol, resolution, from);
    }
    return [...stored, ...fresh];
  };
createCandles.inject = ["candleDal", "clock"] as const;
