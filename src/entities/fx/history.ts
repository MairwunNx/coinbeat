import type { Binance, Cbr, CbrDay } from "#shared/providers/index.ts";
import { addDays, type Clock, dayOf } from "#shared/time/index.ts";
import { BINANCE_FIAT } from "./currencies.ts";
import type { FxDal } from "./dal.ts";

// The bank sets no rates on Sundays and holidays: a day takes the latest rate before it, at most ten days back.
const LOOK_BACK_DAYS = 10;

type Row = { quote: string; day: string; rate: number };

// The latest value on or before each day. Both lists are sorted.
const onOrBefore = (records: readonly CbrDay[], days: readonly string[]) => {
  let next = 0;
  let latest: CbrDay | undefined;
  return days.map((day) => {
    for (let record = records[next]; record && record.day <= day; record = records[++next]) latest = record;
    return latest && latest.day >= addDays(day, -LOOK_BACK_DAYS) ? latest.rubles : undefined;
  });
};

// Rates of past days: memory first, then the database, then Binance's daily candles or the Bank of Russia.
// What comes from the network goes to the database: a past day's rate never changes. Calls for one currency take
// turns, so a burst of charts asks the network once.
export const createFxHistory = (
  dal: FxDal,
  binance: Pick<Binance, "candles">,
  cbr: Pick<Cbr, "history">,
  clock: Clock,
) => {
  const memory = new Map<string, number>();
  const turns = new Map<string, Promise<unknown>>();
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

  // The bank quotes rubles: a dollar in hryvnias is the dollar's rubles over the hryvnia's.
  const fromCbr = async (quote: string, days: readonly string[]): Promise<Row[]> => {
    const from = addDays(days[0] ?? "", -LOOK_BACK_DAYS);
    const to = days.at(-1) ?? "";
    const [dollar, unit] = await Promise.all([
      cbr.history("USD", from, to),
      quote === "RUB" ? undefined : cbr.history(quote, from, to),
    ]);
    const dollars = onOrBefore(dollar, days);
    const units = unit ? onOrBefore(unit, days) : days.map(() => 1);
    return days.flatMap((day, index) => {
      const [rubles, per] = [dollars[index], units[index]];
      return rubles && per ? [{ quote, day, rate: rubles / per }] : [];
    });
  };

  const load = async (quote: string, sorted: readonly string[]) => {
    const missing = () => sorted.filter((day) => !memory.has(key(quote, day)));
    const [first, last] = [sorted[0], sorted.at(-1)];
    if (first && last && missing().length > 0)
      remember((await dal.between(quote, first, last)).map((row) => ({ quote, ...row })));
    const absent = missing();
    if (absent.length === 0) return;
    const rows = BINANCE_FIAT[quote as keyof typeof BINANCE_FIAT]
      ? await fromBinance(quote, absent)
      : await fromCbr(quote, absent);
    await dal.save(rows);
    remember(rows);
  };

  // The rates of the given past days. A day nobody has a rate for stays out.
  return async (quote: string, days: readonly string[]): Promise<Map<string, number>> => {
    const sorted = [...new Set(days)].sort();
    const turn = (turns.get(quote) ?? Promise.resolve()).then(() => load(quote, sorted));
    turns.set(
      quote,
      turn.catch(() => {}),
    );
    await turn;
    return new Map(
      sorted.flatMap((day) => {
        const rate = memory.get(key(quote, day));
        return rate === undefined ? [] : [[day, rate] as const];
      }),
    );
  };
};
