import { afterEach, expect, test } from "bun:test";
import { TelegramError } from "#shared/telegram/index.ts";
import { ADMIN, openBot, person, say, tap } from "./fixtures/bot.ts";

let bot: Awaited<ReturnType<typeof openBot>>;
afterEach(() => bot.db.close());

const sent = () => bot.calls.filter((call) => call.method === "sendMessage").map((call) => String(call.params["text"]));
// The start of every reply, as long as the expected starts.
const replies = (...starts: string[]) => sent().map((text, i) => text.slice(0, starts[i]?.length));

test.each([
  ["/start", "en", "💓 <b>Coinbeat</b> sends a live crypto widget"],
  ["/start", "ru", "💓 <b>Coinbeat</b> присылает в чат живой виджет"],
  ["/help", "en", "<b>How to use Coinbeat</b>"],
  ["/help", "ru-RU", "<b>Как пользоваться Coinbeat</b>"],
  ["/about", "en", "💓 <b>Coinbeat</b> 0.1.0 is an open-source bot"],
  ["/about", "ru", "💓 <b>Coinbeat</b> 0.1.0 — бот с открытым кодом"],
  ["/language", "en", "Choose the language of the bot"],
  ["/language", "ru", "Выберите язык бота"],
  ["/help", "ja", "<b>How to use Coinbeat</b>"],
])("%s from a %s app", async (text, lang, reply) => {
  bot = await openBot();
  await bot.handle(say(person(7, lang), text));
  expect(replies(reply)).toEqual([reply]);
});

test("/start carries the button that starts the wizard", async () => {
  bot = await openBot();
  await bot.handle(say(person(7), "/start"));
  expect(bot.calls.at(-1)?.params["reply_markup"]).toEqual({
    inline_keyboard: [[{ text: "➕ Create a widget", callback_data: "new" }]],
  });
});

test("a chosen language beats the app's in every reply after it", async () => {
  bot = await openBot();
  const user = person(7, "en");
  await bot.handle(tap(user, "lang:ru"));
  await bot.handle(say(user, "/help"));
  expect(replies("<b>Как пользоваться Coinbeat</b>")).toEqual(["<b>Как пользоваться Coinbeat</b>"]);
});

test("commands for other bots, unknown commands, and plain text go unanswered", async () => {
  bot = await openBot();
  for (const text of ["/help@OtherBot", "/nope", "hello"]) await bot.handle(say(person(7), text));
  await bot.handle(say(person(7), "/help@CoinbeatBot"));
  expect(sent()).toHaveLength(1);
});

test("a banned user hears “restricted” to commands and taps, an unbanned one is back", async () => {
  bot = await openBot();
  const admin = person(ADMIN, "ru");
  const user = person(8, "ru");
  await bot.handle(say(admin, "/ban 8 spam"));
  await bot.handle(say(user, "/start"));
  await bot.handle(tap(user, "lang:en"));
  expect(bot.calls.slice(-2).map((call) => [call.method, call.params["text"]])).toEqual([
    ["sendMessage", "Доступ к Coinbeat для вас ограничен"],
    ["answerCallbackQuery", "Доступ к Coinbeat для вас ограничен"],
  ]);
  expect((await bot.users.state(8)).lang).toBeNull();
  await bot.handle(say(admin, "/unban 8"));
  await bot.handle(say(user, "/help"));
  expect(sent().at(-1)).toStartWith("<b>Как пользоваться Coinbeat</b>");
});

test("/stats and /ban don't exist for strangers", async () => {
  bot = await openBot();
  await bot.handle(say(person(7), "/stats"));
  await bot.handle(say(person(7), "/ban 8"));
  expect(sent()).toEqual([]);
  await bot.handle(say(person(ADMIN), "/stats"));
  expect(replies("📊 <b>Coinbeat</b> 0.1.0")).toEqual(["📊 <b>Coinbeat</b> 0.1.0"]);
});

test("commands count in the statistics once a feature took them", async () => {
  bot = await openBot();
  for (const text of ["/start", "/help", "/help", "/stats", "/nope"]) await bot.handle(say(person(7), text));
  await bot.events.flush();
  const rows = await bot.db.sql`SELECT subject, count FROM daily_stats WHERE kind = 'command' ORDER BY subject`;
  expect(rows.map((row: { subject: string; count: unknown }) => [row.subject, Number(row.count)])).toEqual([
    ["help", 2],
    ["start", 1],
  ]);
});

test("a user who blocked the bot before the reply is marked blocked, not failed", async () => {
  bot = await openBot({
    sendMessage: () => {
      throw new TelegramError("sendMessage", 403, "Forbidden: bot was blocked by the user");
    },
  });
  await bot.handle(say(person(7), "/help"));
  const [row] = await bot.db.sql`SELECT blocked_at FROM users WHERE id = 7`;
  expect(Number(row.blocked_at)).toBeGreaterThan(0);
  expect(bot.lines.filter((line) => line.includes("update.failed"))).toEqual([]);
});

test("a failing feature is logged and counted as an error", async () => {
  bot = await openBot({
    sendMessage: () => {
      throw new Error("sendMessage: request failed");
    },
  });
  await bot.handle(say(person(7), "/help"));
  await bot.events.flush();
  const [row] = await bot.db.sql`SELECT subject, count FROM daily_stats WHERE kind = 'error'`;
  expect(row).toEqual({ subject: "message", count: 1 });
  expect(JSON.parse(bot.lines.at(-1) ?? "{}")).toMatchObject({ event: "update.failed", type: "message" });
});

test("users are written once per flush with what their app says", async () => {
  bot = await openBot();
  await bot.handle(say(person(7, "ru"), "hello"));
  await bot.handle(say(person(7, "ru"), "/help"));
  expect(await bot.users.flush()).toBe(1);
  const [row] = await bot.db.sql`SELECT lang, lang_source FROM users WHERE id = 7`;
  expect(row).toEqual({ lang: "ru", lang_source: "auto" });
});

test("widget queries of both kinds go to their answer without holding the next update", async () => {
  bot = await openBot();
  const from = person(7);
  const type = { type: "data" } as const;
  await bot.handle({
    update_id: 1,
    widget_query: { id: "q1", from, chat_instance: "c", type, data: "BTCw", widget_id: "w1" },
  });
  await bot.handle({ update_id: 2, shared_widget_query: { id: "q2", from, type, data: "BTCy", widget_id: "w1" } });
  await Bun.sleep(0);
  expect(bot.answered).toEqual(["q1", "q2"]);
  expect(bot.lines.map((line) => JSON.parse(line).event)).toEqual(["widget_query.unanswered"]);
});
