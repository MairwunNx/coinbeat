import { afterEach, expect, test } from "bun:test";
import { openBot, person, say, tap } from "./fixtures/bot.ts";

let bot: Awaited<ReturnType<typeof openBot>>;
afterEach(() => bot.db.close());

const of = (method: string) => bot.calls.filter((call) => call.method === method).map((call) => call.params);
const texts = () => of("sendMessage").map((params) => String(params["text"]));
const widgets = () => of("sendWidget").map((params) => [params["html"], params["public_data"]]);
// The wizard's message: the last message the bot sent, numbered by the fake Telegram's call count.
const wizardId = () => bot.calls.findLastIndex((call) => call.method === "sendMessage") + 1;
const buttons = (params: Record<string, unknown> = {}) =>
  (params["reply_markup"] as { inline_keyboard: { text: string; callback_data: string }[][] }).inline_keyboard
    .flat()
    .map((button) => button.text);
const alerts = () => of("answerCallbackQuery").flatMap((params) => (params["text"] ? [params["text"]] : []));

test.each([
  ["/new btc eth rub", "en", "<b>en</b>", /^1,RUB,.*\|BTC,.*\|ETH,/],
  ["/new btc", "ru", "<b>ru</b>", /^1,RUB,.*\|BTC,[^|]*$/],
  ["/new btc", "en", "<b>en</b>", /^1,USD,.*\|BTC,[^|]*$/],
  ["/new eth/btc", "en", "<b>en</b>", /^1,BTC,.*\|ETH,[^|]*$/],
  ["/start new_btc_eth_rub", "en", "<b>en</b>", /^1,RUB,.*\|BTC,.*\|ETH,/],
])("%s from a %s user sends the widget at once", async (text, lang, html, data) => {
  bot = await openBot();
  await bot.handle(say(person(7, lang), text));
  expect(widgets()).toEqual([[html, expect.stringMatching(data)]]);
  expect(texts()).toEqual([]);
});

test.each([
  ["/new btc:rub eth:usd", "A widget shows every coin in one currency, and you named RUB and USD."],
  [
    "/new btc/xyz",
    "“btc/xyz”: a widget quotes in USD, EUR, RUB, UAH, KZT, UZS, TRY, BRL, INR, IDR, CNY, GBP, BTC, ETH, and USDT.",
  ],
  ["/new <b>", "I don't understand “&lt;b&gt;”: a coin is letters and digits, like <code>btc</code>."],
  ["/new btc eth sol doge pepe", "A widget holds at most four coins."],
  ["/new rub", "Name at least one coin besides the currency."],
])("%s explains what's wrong, with examples", async (text, problem) => {
  bot = await openBot();
  await bot.handle(say(person(7), text));
  expect(texts()).toEqual([expect.stringMatching(/For example:\n<code>\/new btc<\/code>/)]);
  expect(texts()[0]).toStartWith(problem);
  expect(widgets()).toEqual([]);
});

test("a coin no exchange trades gets a reply instead of a widget", async () => {
  bot = await openBot();
  await bot.handle(say(person(7, "ru"), "/new btc xyz"));
  expect(texts()).toEqual(["XYZ не торгуется ни на Binance, ни на OKX."]);
  expect(widgets()).toEqual([]);
});

test.each([
  ["en", ["✓ ₿ BTC", "✓ Ξ ETH", "✓ ◎ SOL", "✓ 💎 GRAM", "Next · 4/4"], "BTC · ETH · GRAM · SOL"],
  ["ru", ["✓ ₿ BTC", "✓ Ξ ETH", "✓ ₮ USDT", "✓ 💎 GRAM", "Далее · 4/4"], "BTC · ETH · GRAM · USDT"],
])("/new from a %s user opens the wizard with the preset picked", async (lang, checked, chosen) => {
  bot = await openBot();
  await bot.handle(say(person(7, lang), "/new"));
  const [wizard] = of("sendMessage");
  expect(String(wizard?.["text"])).toEndWith(chosen);
  expect(buttons(wizard).filter((text) => text.startsWith("✓") || /4\/4/.test(text))).toEqual(checked);
  expect(buttons(wizard)).toHaveLength(13);
});

test("the wizard toggles coins, takes typed tickers, picks a currency, and sends", async () => {
  bot = await openBot();
  const user = person(7);
  await bot.handle(tap(user, "new"));
  const id = wizardId();
  for (const data of ["nw:c:SOL", "nw:c:GRAM", "nw:c:BTC", "nw:c:DOGE"]) await bot.handle(tap(user, data, id));
  await bot.handle(say(user, "pepe"));
  await bot.handle(say(user, "xyz"));
  await bot.handle(say(user, "hello there, how are you doing"));
  await bot.handle(tap(user, "nw:c:BTC", id));
  await bot.handle(tap(user, "nw:next", id));
  await bot.handle(tap(user, "nw:q:BTC", id));
  await bot.handle(tap(user, "nw:send", id));
  expect(texts().slice(1)).toEqual(["Neither Binance nor OKX trades XYZ."]);
  expect(widgets()).toEqual([["<b>en</b>", expect.stringMatching(/^1,BTC,.*\|ETH,.*\|DOGE,.*\|PEPE,[^|]*$/)]]);
  const edits = of("editMessageText");
  expect(String(edits.at(-1)?.["text"])).toBe("✅ ETH, DOGE, and PEPE in BTC");
  expect(String(edits.at(-2)?.["text"])).toStartWith("<b>In which currency?</b>");
  await bot.handle(tap(user, "nw:c:SOL", id));
  expect(alerts()).toEqual(["This wizard has expired, send /new"]);
});

test("the wizard holds four coins and sends at least one", async () => {
  bot = await openBot();
  const user = person(7);
  await bot.handle(say(user, "/new"));
  const id = wizardId();
  await bot.handle(tap(user, "nw:c:DOGE", id));
  for (const coin of ["BTC", "ETH", "GRAM", "SOL"]) await bot.handle(tap(user, `nw:c:${coin}`, id));
  await bot.handle(tap(user, "nw:next", id));
  await bot.handle(say(user, "pepe btc eth doge sol"));
  expect(alerts()).toEqual(["A widget holds at most four coins.", "Pick at least one coin"]);
  expect(widgets()).toEqual([]);
});

test("a wizard nobody touched for an hour is forgotten", async () => {
  bot = await openBot();
  const user = person(7);
  await bot.handle(say(user, "/new"));
  const id = wizardId();
  await bot.clock.sleep(3_600_001);
  await bot.handle(tap(user, "nw:next", id));
  await bot.handle(say(user, "pepe"));
  expect(alerts()).toEqual(["This wizard has expired, send /new"]);
  expect(of("editMessageText")).toEqual([]);
});

test("after /language the chat's last widget comes again in the new language", async () => {
  bot = await openBot();
  const user = person(7);
  await bot.handle(say(user, "/new btc rub"));
  await bot.handle(tap(user, "lang:ru"));
  expect(of("editMessageText").at(-1)?.["reply_markup"]).toEqual({
    inline_keyboard: [[{ text: "🔁 Отправить виджет заново", callback_data: "resend" }]],
  });
  await bot.handle(tap(user, "resend"));
  expect(widgets().map(([html]) => html)).toEqual(["<b>en</b>", "<b>ru</b>"]);
  await bot.events.flush();
  const rows = await bot.db.sql`SELECT subject FROM daily_stats WHERE kind = 'widget' ORDER BY subject`;
  expect(rows.map((row: { subject: string }) => row.subject)).toEqual(["command", "resend"]);
});
