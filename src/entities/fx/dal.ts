import { type Database, insertNew } from "#shared/db/index.ts";

// A rate is the price of a dollar in the quote currency on a UTC day.
export type DayRate = { readonly day: string; readonly rate: number };
export type FxDal = ReturnType<typeof createFxDal>;

export const createFxDal = (db: Database) => ({
  between: async (quote: string, from: string, to: string): Promise<DayRate[]> => {
    const rows: { day: string; rate: unknown }[] = await db.sql`
      SELECT day, rate FROM fx_rates WHERE base = 'USD' AND quote = ${quote} AND day >= ${from} AND day <= ${to}`;
    return rows.map(({ day, rate }) => ({ day, rate: Number(rate) }));
  },
  save: (rows: readonly (DayRate & { readonly quote: string })[]) =>
    insertNew(
      db,
      "fx_rates",
      rows.map(({ quote, day, rate }) => ({ base: "USD", quote, day, rate })),
    ),
});
createFxDal.inject = ["db"] as const;
