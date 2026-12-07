import type { Period } from "#shared/codec/index.ts";
import type { Candle, Resolution } from "#shared/providers/index.ts";

// The points of each period: an hour of minutes, a day of 15 minutes, a week of 2 hours, a month of 8 hours,
// a year of 3 days.
export const SHAPES: Readonly<Record<Period, { readonly resolution: Resolution; readonly count: number }>> = {
  h: { resolution: "1m", count: 60 },
  d: { resolution: "15m", count: 96 },
  w: { resolution: "2h", count: 84 },
  m: { resolution: "8h", count: 90 },
  y: { resolution: "3d", count: 122 },
};

// Where the slots of a chart start, the last one at `last`: the open time of the latest candle. Exchanges align
// long candles their own way (Binance's 3 days aren't OKX's), so the grid follows the candles, not the clock.
export const slotStarts = (last: number, step: number, count: number): number[] =>
  Array.from({ length: count }, (_, index) => last - (count - 1 - index) * step);

// A slot's value is the close of the latest candle that opened before the slot ends. So a gap takes the price
// before it, and finer candles serve too: 4-hour ones fill 8-hour slots. Slots before the first candle stay empty.
export const fillSlots = (
  candles: readonly Candle[],
  starts: readonly number[],
  step: number,
): (number | undefined)[] => {
  let next = 0;
  let value: number | undefined;
  return starts.map((start) => {
    for (let candle = candles[next]; candle && candle.time < start + step; candle = candles[++next])
      value = candle.close;
    return value;
  });
};
