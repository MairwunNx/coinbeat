import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { TEST_DATABASES } from "#shared/db/index.ts";
import { configHash } from "./config-hash.ts";
import { createWidgetDal } from "./dal.ts";
import { openWidgetDatabase } from "./fixtures/schema.ts";
import type { SharedWidget } from "./types.ts";

const BTC_RUB: SharedWidget = { id: "w1", coins: ["BTC", "ETH"], quote: "RUB", lang: "ru" };

describe.each(TEST_DATABASES)("%s", (_, url) => {
  let db: Awaited<ReturnType<typeof openWidgetDatabase>>;
  beforeEach(async () => {
    db = await openWidgetDatabase(url);
  });
  afterEach(() => db.close());

  const counts = async (id: string) => {
    const [row]: { sends: unknown; last_sent_at: unknown; last_edit_at: unknown }[] =
      await db.sql`SELECT sends, last_sent_at, last_edit_at FROM widgets WHERE id = ${id}`;
    return row && { sends: Number(row.sends), sentAt: Number(row.last_sent_at), editedAt: Number(row.last_edit_at) };
  };

  test("finds a widget by its hash and by its id", async () => {
    const dal = createWidgetDal(db);
    await dal.create(BTC_RUB, "h1", 7, 1000);
    expect(await dal.byHash("h1")).toEqual(BTC_RUB);
    expect(await dal.byId("w1")).toEqual(BTC_RUB);
    expect(await dal.byHash("h2")).toBeUndefined();
    expect(await dal.byId("w2")).toBeUndefined();
  });

  test("a send counts and makes the widget recent", async () => {
    const dal = createWidgetDal(db);
    await dal.create(BTC_RUB, "h1", 7, 1000);
    await dal.create({ ...BTC_RUB, id: "w2" }, "h2", 7, 1000);
    await dal.recordSend({ widgetId: "w1", chatId: 7, messageId: 1, sentBy: 7, at: 2000 });
    await dal.recordSend({ widgetId: "w1", chatId: 8, messageId: 1, sentBy: undefined, at: 3000 });
    expect(await counts("w1")).toMatchObject({ sends: 2, sentAt: 3000 });
    expect(await dal.sentSince(2500)).toEqual([BTC_RUB]);
    expect(await dal.sentSince(5000)).toEqual([]);
  });

  test("an inline send counts and makes the widget recent, with or without its message id", async () => {
    const dal = createWidgetDal(db);
    await dal.create(BTC_RUB, "h1", 7, 1000);
    await dal.recordInlineSend({ widgetId: "w1", inlineMessageId: "AgAAAPxT", sentBy: 7, at: 2000 });
    await dal.recordInlineSend({ widgetId: "w1", inlineMessageId: undefined, sentBy: 8, at: 3000 });
    expect(await counts("w1")).toMatchObject({ sends: 2, sentAt: 3000 });
    const rows = await db.sql`SELECT inline_message_id, sent_by FROM widget_inline_messages ORDER BY sent_at`;
    expect(
      rows.map((row: { inline_message_id: unknown; sent_by: unknown }) => [row.inline_message_id, Number(row.sent_by)]),
    ).toEqual([
      ["AgAAAPxT", 7],
      [null, 8],
    ]);
  });

  test("finds the widget a chat saw last", async () => {
    const dal = createWidgetDal(db);
    await dal.create(BTC_RUB, "h1", 7, 1000);
    await dal.create({ ...BTC_RUB, id: "w2", quote: "USD" }, "h2", 7, 1000);
    await dal.recordSend({ widgetId: "w2", chatId: 7, messageId: 1, sentBy: 7, at: 2000 });
    await dal.recordSend({ widgetId: "w1", chatId: 7, messageId: 2, sentBy: 7, at: 3000 });
    await dal.recordSend({ widgetId: "w2", chatId: 8, messageId: 1, sentBy: 8, at: 4000 });
    expect(await dal.lastInChat(7)).toEqual(BTC_RUB);
    expect(await dal.lastInChat(9)).toBeUndefined();
  });

  test("marks edits in chunks", async () => {
    const dal = createWidgetDal(db);
    const ids = Array.from({ length: 450 }, (_, i) => `w${i}`);
    for (const id of ids) await dal.create({ ...BTC_RUB, id }, id, undefined, 0);
    await dal.markEdited(ids.slice(0, 449), 9000);
    expect(await counts("w448")).toMatchObject({ editedAt: 9000 });
    expect(await counts("w449")).toMatchObject({ editedAt: 0 });
  });
});

describe("configHash", () => {
  const hash = configHash(BTC_RUB, "<b>v1</b>");

  test.each([
    ["the coins' order", { ...BTC_RUB, coins: ["ETH", "BTC"] }, "<b>v1</b>"],
    ["the quote", { ...BTC_RUB, quote: "USD" }, "<b>v1</b>"],
    ["the language", { ...BTC_RUB, lang: "en" as const }, "<b>v1</b>"],
    ["the build", BTC_RUB, "<b>v2</b>"],
  ])("changes with %s", (_, config, html) => {
    expect(configHash(config, html)).not.toBe(hash);
  });

  test("is the same for the same config and build, and fits the column", () => {
    expect(configHash({ coins: ["BTC", "ETH"], quote: "RUB", lang: "ru" }, "<b>v1</b>")).toBe(hash);
    expect(hash).toHaveLength(64);
  });
});
