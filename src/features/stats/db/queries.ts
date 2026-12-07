import type { Database } from "#shared/db/index.ts";
import { dayOf } from "#shared/time/index.ts";

const DAY_MS = 86_400_000;

export type Numbers = Readonly<Record<string, number>>;
export type StatsData = {
  readonly users: Numbers; // total, day, week, fresh, blocked, banned
  readonly widgets: Numbers; // active (sent within 30 days, so still edited), total
  readonly sends: Numbers; // total, day, week, inline: every send, through inline mode too
  readonly errors: number; // ever: daily counts stay forever
  readonly coins: readonly (readonly [string, number])[];
  readonly quotes: readonly (readonly [string, number])[];
  readonly daily: readonly { day: string; kind: string; subject: string; count: number }[];
};

// Postgres hands back BIGINT counts as strings, an empty SUM as null.
const numbers = (row: Record<string, unknown> | undefined): Numbers =>
  Object.fromEntries(Object.entries(row ?? {}).map(([key, value]) => [key, Number(value ?? 0)]));
const top = (counts: Map<string, number>, limit: number) =>
  [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, limit);
const add = (counts: Map<string, number>, key: string, n: number) => counts.set(key, (counts.get(key) ?? 0) + n);

// What /stats shows, counted at `now`: the last 24 hours, 7 days, and, for widgets, 30 days.
export const createStatsQueries = (db: Database) => {
  const { sql } = db;
  return async (now: number, limit = 5): Promise<StatsData> => {
    const day = now - DAY_MS;
    const week = now - 7 * DAY_MS;
    const month = now - 30 * DAY_MS;
    const [users] = await sql`
      SELECT COUNT(*) AS total,
        SUM(CASE WHEN last_seen_at >= ${day} THEN 1 ELSE 0 END) AS day,
        SUM(CASE WHEN last_seen_at >= ${week} THEN 1 ELSE 0 END) AS week,
        SUM(CASE WHEN first_seen_at >= ${day} THEN 1 ELSE 0 END) AS fresh,
        SUM(CASE WHEN blocked_at IS NOT NULL THEN 1 ELSE 0 END) AS blocked,
        SUM(CASE WHEN banned_at IS NOT NULL THEN 1 ELSE 0 END) AS banned
      FROM users`;
    const [widgets] = await sql`
      SELECT COUNT(*) AS total, SUM(CASE WHEN last_sent_at >= ${month} THEN 1 ELSE 0 END) AS active FROM widgets`;
    const [errors] = await sql`SELECT SUM(count) AS n FROM daily_stats WHERE kind = 'error'`;
    const [sends] = await sql`
      SELECT COUNT(*) AS total,
        SUM(CASE WHEN sent_at >= ${day} THEN 1 ELSE 0 END) AS day,
        SUM(CASE WHEN sent_at >= ${week} THEN 1 ELSE 0 END) AS week,
        SUM(inline) AS inline
      FROM (SELECT sent_at, 0 AS inline FROM widget_messages
        UNION ALL SELECT sent_at, 1 AS inline FROM widget_inline_messages) s`;
    const configs: { coins: string; quote: string; n: unknown }[] = await sql`
      SELECT w.coins, w.quote, COUNT(*) AS n
      FROM (SELECT widget_id, sent_at FROM widget_messages
        UNION ALL SELECT widget_id, sent_at FROM widget_inline_messages) m
      JOIN widgets w ON w.id = m.widget_id
      WHERE m.sent_at >= ${month} GROUP BY w.coins, w.quote`;
    const coins = new Map<string, number>();
    const quotes = new Map<string, number>();
    for (const { coins: list, quote, n } of configs) {
      for (const coin of list.split(",")) add(coins, coin, Number(n));
      add(quotes, quote, Number(n));
    }
    const daily: { day: string; kind: string; subject: string; count: unknown }[] = await sql`
      SELECT day, kind, subject, count FROM daily_stats WHERE day >= ${dayOf(week)} AND kind IN ('command', 'error')`;
    return {
      users: numbers(users),
      widgets: numbers(widgets),
      sends: numbers(sends),
      errors: Number(errors?.n ?? 0),
      coins: top(coins, limit),
      quotes: top(quotes, limit),
      daily: daily.map((row) => ({ ...row, count: Number(row.count) })),
    };
  };
};
createStatsQueries.inject = ["db"] as const;
export type StatsQueries = ReturnType<typeof createStatsQueries>;
