import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { TEST_DATABASES } from "#shared/db/index.ts";
import { createFakeClock } from "#shared/time/index.ts";
import { createEventDal } from "./dal.ts";
import { createEvents } from "./events.ts";
import { openEventDatabase } from "./fixtures/schema.ts";

const DAY = 86_400_000;
const START = Date.parse("2026-12-07T23:59:59Z");

describe.each(TEST_DATABASES)("events on %s", (_, url) => {
  let db: Awaited<ReturnType<typeof openEventDatabase>>;
  beforeEach(async () => {
    db = await openEventDatabase(url);
  });
  afterEach(() => db.close());

  const daily = async () => {
    const rows = await db.sql`SELECT day, kind, subject, count FROM daily_stats ORDER BY day, kind, subject`;
    return rows.map((row: { count: unknown }) => ({ ...row, count: Number(row.count) }));
  };

  test("a flush writes the events and adds them to their days' counts", async () => {
    const clock = createFakeClock(START);
    const events = createEvents(createEventDal(db), clock);
    events.record({ kind: "command", subject: "start", userId: 7, chatId: 7 });
    events.record({ kind: "command", subject: "start", userId: 8, chatId: 8 });
    events.record({ kind: "error", subject: "update", data: { type: "message" } });
    expect(await events.flush()).toBe(3);
    await clock.sleep(1000);
    events.record({ kind: "command", subject: "start", userId: 7, chatId: 7 });
    expect(await events.flush()).toBe(1);
    expect(await events.flush()).toBe(0);

    expect(await daily()).toEqual([
      { day: "2026-12-07", kind: "command", subject: "start", count: 2 },
      { day: "2026-12-07", kind: "error", subject: "update", count: 1 },
      { day: "2026-12-08", kind: "command", subject: "start", count: 1 },
    ]);
    const [error] = await db.sql`SELECT data FROM events WHERE kind = 'error'`;
    expect(JSON.parse(error.data)).toEqual({ type: "message" });
  });

  test("events older than 90 days go, their counts stay", async () => {
    const clock = createFakeClock(START);
    const events = createEvents(createEventDal(db), clock);
    events.record({ kind: "command", subject: "help" });
    await events.flush();
    await clock.sleep(91 * DAY);
    events.record({ kind: "command", subject: "help" });
    await events.flush();
    const [row] = await db.sql`SELECT COUNT(*) AS n FROM events`;
    expect(Number(row.n)).toBe(1);
    expect((await daily()).map((count: { count: number }) => count.count)).toEqual([1, 1]);
  });
});
