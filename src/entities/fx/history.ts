import type { Binance, Cbr, CbrRates } from "#shared/providers/index.ts";
import { addDays, type Clock, dayOf } from "#shared/time/index.ts";
import { BINANCE_FIAT, CBR_FIAT, dollarIn } from "./currencies.ts";
import type { FxDal } from "./dal.ts";

// The bank sets no rates on Sundays and holidays: a day takes the latest rates before it, at most ten days back.
const LOOK_BACK_DAYS = 10;
const PARALLEL = 4;

type Row = { quote: string; day: string; rate: number };

// Rates of past days: memory first, then the database, then Binance's daily candles or the Bank of Russia's
// archive. What comes from the network goes to the database: a past day's rate never changes.
export const createFxHistory = (
  dal: FxDal,
  binance: Pick<Binance, "candles">,
  cbr: Pick<Cbr, "rates">,
  clock: Clock,
) => {
  const memory = new Map<string, number>();
  const key = (quote: string, day: string) => `${quote} ${day}`;
  const remember = (rows: readonly Row[]) => {
    for (const { quote, day, rate } of rows) memory.set(key(quote, day), rate);
  };

  const fromBinance = async (quote: string, days: readonly string[]): Promise<Row[]> => {
    const fiat = BINANCE_FIAT[quote as keyof typeof BINANCE_FIAT];
    if (!fiat) return [];
    const candles = await binance.candles(fiat.pair, "1d", Date.parse(days[0] ?? ""));
    const today = dayOf(clock.now());
    return candles
      .map(({ time, close }) => ({ quote, day: dayOf(time), rate: fiat.inverse ? 1 / close : close }))
      .filter((row) => row.day < today && Number.isFinite(row.rate));
  };

  const fromCbr = async (days: readonly string[]): Promise<Row[]> => {
    const archive = new Map<string, Promise<CbrRates | undefined>>();
    const ratesOn = (day: string) => {
      const rates = archive.get(day) ?? cbr.rates(day);
      archive.set(day, rates);
      return rates;
    };
    const latestOn = async (day: string) => {
      for (let back = 0; back < LOOK_BACK_DAYS; back++) {
        const rates = await ratesOn(addDays(day, -back));
        if (rates) return rates;
      }
      return undefined;
    };
    const rows: Row[] = [];
    const queue = [...days];
    const work = async () => {
      for (let day = queue.shift(); day; day = queue.shift()) {
        const rates = await latestOn(day);
        for (const quote of rates ? CBR_FIAT : []) {
          const rate = dollarIn(rates?.rubles ?? {}, quote);
          if (rate) rows.push({ quote, day, rate });
        }
      }
    };
    await Promise.all(Array.from({ length: PARALLEL }, work));
    return rows;
  };

  // The rates of the given past days, sorted. A day nobody has a rate for stays out.
  return async (quote: string, days: readonly string[]): Promise<Map<string, number>> => {
    const sorted = [...new Set(days)].sort();
    const missing = () => sorted.filter((day) => !memory.has(key(quote, day)));
    const [first, last] = [sorted[0], sorted.at(-1)];
    if (first && last && missing().length > 0)
      remember((await dal.between(quote, first, last)).map((row) => ({ quote, ...row })));
    const absent = missing();
    if (absent.length > 0) {
      const rows = BINANCE_FIAT[quote as keyof typeof BINANCE_FIAT]
        ? await fromBinance(quote, absent)
        : await fromCbr(absent);
      await dal.save(rows);
      remember(rows);
    }
    return new Map(
      sorted.flatMap((day) => {
        const rate = memory.get(key(quote, day));
        return rate === undefined ? [] : [[day, rate] as const];
      }),
    );
  };
};
