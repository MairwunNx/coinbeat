import type { Period } from "#shared/codec/index.ts";
import { type Candle, RESOLUTION_MS } from "#shared/providers/index.ts";
import type { Clock } from "#shared/time/index.ts";
import type { Candles } from "./candles.ts";
import { fillSlots, SHAPES, slotStarts } from "./periods.ts";
import { type Coin, NoMarketData, type Source } from "./types.ts";

// A chart in dollars: where each slot starts, and its price. A coin younger than the period has fewer points.
export type UsdSeries = {
  readonly starts: readonly number[];
  readonly values: readonly number[];
  readonly step: number;
};

export const createUsdSeries = (candles: Candles, clock: Clock) => {
  const load = (source: Source, period: Period, from: number) => candles(source, SHAPES[period].resolution, from);

  // A renamed coin's old pair fills the time before the new pair's first candle.
  const history = async (coin: Coin, source: Source, period: Period, from: number): Promise<Candle[]> => {
    const current = await load(source, period, from);
    const first = current[0]?.time ?? Number.POSITIVE_INFINITY;
    if (!coin.former || first <= from) return current;
    const older = await load(coin.former, period, from);
    return [...older.filter((candle) => candle.time < first), ...current];
  };

  return async (coin: Coin, period: Period): Promise<UsdSeries> => {
    const { resolution, count } = SHAPES[period];
    const step = RESOLUTION_MS[resolution];
    const now = Math.floor(clock.now() / step) * step;
    // USDT stands for the dollar.
    if (!coin.source) {
      const starts = slotStarts(now, step, count);
      return { starts, values: starts.map(() => 1), step };
    }
    // One step more than the chart: the candle before the first slot fills it when the slots fall between candles.
    const candles = await history(coin, coin.source, period, now - count * step);
    const last = candles.at(-1);
    if (!last) throw new NoMarketData(coin.symbol);
    const starts = slotStarts(last.time, step, count);
    const filled = fillSlots(candles, starts, step);
    const first = filled.findIndex((value) => value !== undefined);
    if (first < 0) throw new NoMarketData(coin.symbol);
    return { starts: starts.slice(first), values: filled.slice(first) as number[], step };
  };
};
