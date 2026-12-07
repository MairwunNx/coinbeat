import { describe, expect, test } from "bun:test";
import { migrate, openTestDatabase, TEST_DATABASES } from "#shared/db/index.ts";
import { MIGRATIONS } from "./index.ts";

const TABLES = [
  "users",
  "chats",
  "widgets",
  "widget_messages",
  "widget_inline_messages",
  "events",
  "daily_stats",
  "candles",
  "fx_rates",
];

describe.each(TEST_DATABASES)("schema on %s", (_, url) => {
  test("every migration applies, and a second run applies nothing", async () => {
    const db = await openTestDatabase(url);
    try {
      expect(await migrate(db, MIGRATIONS)).toEqual(MIGRATIONS.map((migration) => migration.version));
      expect(await migrate(db, MIGRATIONS)).toEqual([]);
    } finally {
      await db.close();
    }
  });

  test("the tables take the rows Coinbeat writes", async () => {
    const db = await openTestDatabase(url);
    const { sql } = db;
    try {
      await migrate(db, MIGRATIONS);
      await sql`INSERT INTO users (id, lang, first_seen_at, last_seen_at) VALUES (${362695653}, ${"ru"}, ${1}, ${2})`;
      await sql`INSERT INTO chats (id, type) VALUES (${-1001234567890}, ${"supergroup"})`;
      await sql`INSERT INTO widgets (id, config_hash, coins, quote, lang, created_at)
        VALUES (${"7770011223344556677"}, ${"h1"}, ${"BTC,ETH"}, ${"RUB"}, ${"ru"}, ${1})`;
      await sql`INSERT INTO widget_messages (chat_id, message_id, widget_id, sent_at) VALUES (${1}, ${2}, ${"7770011223344556677"}, ${3})`;
      await sql`INSERT INTO widget_inline_messages (inline_message_id, widget_id, sent_by, sent_at)
        VALUES (${"AgAAAPxTAgBl4aJW"}, ${"7770011223344556677"}, ${1}, ${3})`;
      await sql`INSERT INTO events (at, kind, user_id, data) VALUES (${1}, ${"command"}, ${1}, ${'{"name":"new"}'})`;
      await sql`INSERT INTO events (at, kind) VALUES (${2}, ${"error"})`;
      await sql`INSERT INTO daily_stats (day, kind, subject, count) VALUES (${"2026-12-07"}, ${"coin"}, ${"BTC"}, ${5})`;
      await sql`INSERT INTO candles (symbol, resolution, open_time, close) VALUES (${"BTCUSDT"}, ${"15m"}, ${1}, ${62270.5})`;
      await sql`INSERT INTO fx_rates (base, quote, day, rate) VALUES (${"USD"}, ${"RUB"}, ${"2026-12-07"}, ${78.95})`;

      for (const table of TABLES) {
        const [row] = await sql.unsafe(`SELECT COUNT(*) AS n FROM ${table}`);
        expect([table, Number(row.n)]).toEqual([table, table === "events" ? 2 : 1]);
      }
      const ids = await sql`SELECT id FROM events ORDER BY id`;
      expect(ids.map((row: { id: unknown }) => Number(row.id))).toEqual([1, 2]);
      const [user] = await sql`SELECT lang_source, is_premium FROM users`;
      expect({ ...user, is_premium: Number(user.is_premium) }).toEqual({ lang_source: "auto", is_premium: 0 });
      await expect(
        sql`INSERT INTO widgets (id, config_hash, coins, quote, lang, created_at) VALUES (${"2"}, ${"h1"}, ${"BTC"}, ${"USD"}, ${"en"}, ${1})`,
      ).rejects.toThrow();
    } finally {
      await db.close();
    }
  });
});
