import type { Binance, Cbr } from "#shared/providers/index.ts";
import { type Clock, dayOf } from "#shared/time/index.ts";
import type { FxDal } from "./dal.ts";
import { createFxHistory } from "./history.ts";
import { createLiveRates } from "./live.ts";

// The price of a dollar in a fiat currency: now, and on the days of a chart's points.
export type Rates = {
  now: (quote: string) => Promise<number>;
  // a rate for every day asked: today's is the live rate, a day without data takes its nearest neighbour
  onDays: (quote: string, days: readonly string[]) => Promise<ReadonlyMap<string, number>>;
};

export const createRates = (
  dal: FxDal,
  binance: Pick<Binance, "prices" | "candles">,
  cbr: Pick<Cbr, "rates">,
  clock: Clock,
): Rates => {
  const now = createLiveRates(binance, cbr, clock);
  const history = createFxHistory(dal, binance, cbr, clock);

  const onDays = async (quote: string, days: readonly string[]) => {
    const live = await now(quote);
    if (quote === "USD") return new Map(days.map((day) => [day, 1]));
    const today = dayOf(clock.now());
    const known = await history(
      quote,
      days.filter((day) => day < today),
    );
    const rates = new Map<string, number>();
    let previous: number | undefined;
    for (const day of [...new Set(days)].sort()) {
      const rate = day >= today ? live : (known.get(day) ?? previous ?? [...known.values()][0] ?? live);
      rates.set(day, rate);
      previous = rate;
    }
    return rates;
  };

  return { now, onDays };
};
createRates.inject = ["fxDal", "binance", "cbr", "clock"] as const;
