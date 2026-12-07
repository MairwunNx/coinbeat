import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { eventTables } from "#entities/event/index.ts";
import { USER_TABLES } from "#entities/user/index.ts";
import { createWidgetDal, openWidgetDatabase } from "#entities/widget/index.ts";
import { TEST_DATABASES } from "#shared/db/index.ts";
import { createFakeTelegram } from "#shared/telegram/index.ts";
import { createFakeClock } from "#shared/time/index.ts";
import { createStatsQueries } from "./db/queries.ts";
import { createShowStatsAction } from "./show-stats.action.ts";

const DAY = 86_400_000;
const NOW = Date.parse("2026-12-07T12:00:00Z");
const ADMIN = 362695653;

describe.each(TEST_DATABASES)("/stats on %s", (_, url) => {
  let db: Awaited<ReturnType<typeof openWidgetDatabase>>;
  beforeEach(async () => {
    db = await openWidgetDatabase(url);
    for (const table of [...USER_TABLES, ...eventTables(db.dialect)]) await db.sql.unsafe(table);
  });
  afterEach(() => db.close());

  const fill = async () => {
    const { sql } = db;
    const user = (id: number, first: number, last: number, blocked: number | null = null) =>
      sql`INSERT INTO users (id, first_seen_at, last_seen_at, blocked_at) VALUES (${id}, ${first}, ${last}, ${blocked})`;
    await user(1, NOW - 30 * DAY, NOW - 1000);
    await user(2, NOW - 3 * DAY, NOW - 3 * DAY, NOW - DAY);
    await user(3, NOW - 1000, NOW - 1000);
    await sql`UPDATE users SET banned_at = ${NOW} WHERE id = 2`;
    const widgets = createWidgetDal(db);
    await widgets.create({ id: "w1", coins: ["BTC", "ETH"], quote: "RUB", lang: "ru" }, "h1", 1, NOW - 40 * DAY);
    await widgets.create({ id: "w2", coins: ["BTC"], quote: "USD", lang: "en" }, "h2", 1, NOW - 40 * DAY);
    const send = (widgetId: string, messageId: number, at: number) =>
      widgets.recordSend({ widgetId, chatId: 1, messageId, sentBy: 1, at });
    await send("w2", 1, NOW - 35 * DAY);
    await send("w1", 2, NOW - 2 * DAY);
    await send("w1", 3, NOW - 1000);
    await widgets.recordInlineSend({ widgetId: "w1", inlineMessageId: "i1", sentBy: 3, at: NOW - 500 });
    const count = (day: string, kind: string, subject: string, n: number) =>
      sql`INSERT INTO daily_stats (day, kind, subject, count) VALUES (${day}, ${kind}, ${subject}, ${n})`;
    await count("2026-12-07", "command", "start", 3);
    await count("2026-12-05", "command", "start", 2);
    await count("2026-12-05", "command", "help", 1);
    await count("2026-12-07", "error", "update", 1);
    await count("2026-12-04", "error", "update", 2);
    await count("2026-11-01", "error", "update", 9);
  };

  test("counts users, widgets, sends, top coins and currencies, commands, and errors", async () => {
    await fill();
    expect(await createStatsQueries(db)(NOW)).toEqual({
      users: { total: 3, day: 2, week: 3, fresh: 1, blocked: 1, banned: 1 },
      widgets: { active: 1, total: 2 },
      sends: { total: 4, day: 2, week: 3, inline: 1 },
      errors: 12,
      coins: [
        ["BTC", 3],
        ["ETH", 3],
      ],
      quotes: [["RUB", 3]],
      daily: expect.arrayContaining([{ day: "2026-12-07", kind: "error", subject: "update", count: 1 }]),
    });
  });

  test("an admin reads the numbers in their language, everybody else gets nothing", async () => {
    await fill();
    const { telegram, calls } = createFakeTelegram();
    const show = createShowStatsAction(createStatsQueries(db), telegram, createFakeClock(NOW), [ADMIN], "0.1.0");
    expect(await show({ userId: 7, chatId: 7, lang: "ru" })).toBe(false);
    expect(await show({ userId: ADMIN, chatId: ADMIN, lang: "ru" })).toBe(true);
    expect(calls).toHaveLength(1);
    const text = String(calls[0]?.params["text"]);
    expect(text).toContain("👥 Пользователи: 3 · сегодня активны 2 · за неделю 3 · новых сегодня 1");
    expect(text).toContain("🧩 Виджеты: обновляются 1 · всего 2");
    expect(text).toContain("⚠️ Ошибки: сегодня 1 · за неделю 3 · всего 12");
    expect(text).toContain("📤 Отправки: сегодня 2 · за неделю 3 · всего 4 · через inline 1");
    expect(text).toContain("🪙 Топ монет: BTC 3, ETH 3");
    expect(text).toContain("⌨️ Команды за неделю: /start 5, /help 1");
  });

  test("an empty database shows zeros", async () => {
    const { telegram, calls } = createFakeTelegram();
    await createShowStatsAction(
      createStatsQueries(db),
      telegram,
      createFakeClock(NOW),
      [ADMIN],
      "0.1.0",
    )({
      userId: ADMIN,
      chatId: ADMIN,
      lang: "en",
    });
    const text = String(calls[0]?.params["text"]);
    expect(text).toContain("🧩 Widgets: updating 0 · in all 0");
    expect(text).toContain("⚠️ Errors: today 0 · this week 0 · in all 0");
    expect(text).toContain("🪙 Top coins: none");
  });
});
