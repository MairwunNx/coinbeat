import { afterEach, expect, test } from "bun:test";
import type { Update } from "#shared/telegram/index.ts";
import { ADMIN, openBot, person, say } from "./fixtures/bot.ts";

let bot: Awaited<ReturnType<typeof openBot>>;
afterEach(() => bot.db.close());

let next = 1000;
const chosen = (widgetId: string, inlineMessageId?: string): Update => ({
  update_id: next++,
  chosen_inline_result: {
    result_id: widgetId,
    from: person(8),
    query: "btc",
    ...(inlineMessageId && { inline_message_id: inlineMessageId }),
  },
});

test("a widget sent through inline mode counts and stays in the refresh rounds", async () => {
  bot = await openBot();
  await bot.handle(say(person(7), "/new btc"));
  await bot.handle(chosen("w1", "AgAAAPxT"));
  await bot.handle(chosen("unknown"));
  await bot.events.flush();
  const rows = await bot.db.sql`SELECT inline_message_id, widget_id, sent_by FROM widget_inline_messages`;
  expect(rows.map((row: Record<string, unknown>) => ({ ...row, sent_by: Number(row["sent_by"]) }))).toEqual([
    { inline_message_id: "AgAAAPxT", widget_id: "w1", sent_by: 8 },
  ]);
  const [widget] = await bot.db.sql`SELECT sends FROM widgets WHERE id = ${"w1"}`;
  expect(Number(widget.sends)).toBe(2);
  await bot.handle(say(person(ADMIN), "/stats"));
  const stats = bot.calls.findLast((call) => call.method === "sendMessage")?.params["text"];
  expect(String(stats)).toContain("in all 2 · via inline 1");
});

test("an inline query gets its answer without holding the updates after it", async () => {
  bot = await openBot();
  await bot.handle(say(person(7), "/new btc eth gram sol"));
  await bot.handle({ update_id: next++, inline_query: { id: "iq", from: person(7), query: "", offset: "" } });
  await Bun.sleep(5);
  const answer = bot.calls.find((call) => call.method === "answerInlineQuery")?.params;
  expect(answer?.["results"]).toEqual([expect.objectContaining({ id: "w1", title: "BTC · ETH · GRAM · SOL" })]);
});
