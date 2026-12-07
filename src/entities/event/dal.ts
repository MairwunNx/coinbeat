import { type Database, upsert } from "#shared/db/index.ts";
import type { DailyCount, EventRow } from "./types.ts";

export type EventDal = ReturnType<typeof createEventDal>;

const CHUNK = 200;

export const createEventDal = (db: Database) => {
  const { sql } = db;
  return {
    insert: async (rows: readonly EventRow[]) => {
      for (let start = 0; start < rows.length; start += CHUNK) {
        await sql`INSERT INTO events ${sql(rows.slice(start, start + CHUNK))}`;
      }
    },
    // Adds the counts to the day's totals.
    addDaily: (counts: readonly DailyCount[]) =>
      upsert(db, "daily_stats", ["day", "kind", "subject"], counts, {
        count: (incoming) => `daily_stats.count + ${incoming}`,
      }),
    deleteBefore: (at: number) => sql`DELETE FROM events WHERE at < ${at}`,
  };
};
createEventDal.inject = ["db"] as const;
