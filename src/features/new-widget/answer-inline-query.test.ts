import { expect, test } from "bun:test";
import type { Users } from "#entities/user/index.ts";
import type { WidgetConfig } from "#entities/widget/index.ts";
import { createFakeTelegram, type InlineQuery, TelegramError } from "#shared/telegram/index.ts";
import type { Clock } from "#shared/time/index.ts";
import { createAnswerInlineQueryAction } from "./answer-inline-query.action.ts";
import type { PrepareWidget } from "./prepare-widget.action.ts";

const key = (config: WidgetConfig) => `${config.coins.join(",")}/${config.quote}`;

// Widgets by config, the ones already made. `make` decides what a missing one becomes.
const setup = (made: Record<string, string>, make: (config: WidgetConfig) => string | Error = () => "new") => {
  const { telegram, calls } = createFakeTelegram({ answerInlineQuery: () => true });
  const created: [string, number | undefined][] = [];
  const prepare: PrepareWidget = async (config, createIn) => {
    const known = made[key(config)];
    if (known || createIn === undefined) return known;
    created.push([key(config), createIn]);
    const id = make(config);
    if (id instanceof Error) throw id;
    return id;
  };
  let banned = false;
  const users = {
    state: async () => ({ lang: null, banned }),
    langOf: async () => "en",
  } as unknown as Users;
  // Sleeps wait for the test to wake them, so it can type the next key meanwhile.
  const wakes: (() => void)[] = [];
  const clock: Clock = { now: () => 0, sleep: () => new Promise<void>((wake) => wakes.push(wake)) };
  const answer = createAnswerInlineQueryAction(prepare, users, telegram, clock);
  const answers = () => calls.filter((call) => call.method === "answerInlineQuery").map((call) => call.params);
  return { answer, answers, created, wakes, ban: () => (banned = true) };
};

let next = 1;
const typed = (query: string, chat_type?: InlineQuery["chat_type"]): InlineQuery => ({
  id: `q${next++}`,
  from: { id: 7, is_bot: false, first_name: "A" },
  query,
  offset: "",
  ...(chat_type && { chat_type }),
});
const ticks = async (wakes: unknown[], count: number) => {
  while (wakes.length < count) await Bun.sleep(0);
};

test("widgets that exist come at once, the asked one first, each with a button to send it on", async () => {
  const { answer, answers, created } = setup({ "BTC,ETH/RUB": "w1", "BTC/RUB": "w2" });
  await answer(typed("btc eth rub"));
  const [params] = answers();
  expect(created).toEqual([]);
  expect(params).toMatchObject({ cache_time: 10, is_personal: true });
  expect(params?.["button"]).toBeUndefined();
  expect(params?.["results"]).toEqual([
    {
      type: "article",
      id: "w1",
      title: "BTC · ETH",
      description: "A live widget in RUB",
      input_message_content: { widget_id: "w1" },
      reply_markup: { inline_keyboard: [[expect.objectContaining({ text: "📤 Send to a chat" })]] },
    },
    expect.objectContaining({ id: "w2", title: "BTC" }),
  ]);
});

test("a missing widget is made in the user's chat once they stop typing", async () => {
  const { answer, answers, created, wakes } = setup({});
  const first = answer(typed("btc e"));
  await ticks(wakes, 1);
  const second = answer(typed("btc eth"));
  await ticks(wakes, 2);
  for (const wake of wakes) wake();
  await Promise.all([first, second]);
  expect(created).toEqual([["BTC,ETH/USD", 7]]);
  expect(answers().map((params) => params["inline_query_id"])).toEqual([`q${next - 1}`]);
  expect(answers()[0]?.["results"]).toEqual([expect.objectContaining({ id: "new", title: "BTC · ETH" })]);
});

test.each([
  ["the user never opened the bot", new TelegramError("sendWidget", 403, "Forbidden: bot can't initiate conversation")],
  ["widgets are closed here", new TelegramError("sendWidget", 400, "Bad Request: INPUT_MEDIA_WIDGET_NOT_ALLOWED")],
])("when %s, a button opens the bot with the same widget", async (_, failure) => {
  const { answer, answers, wakes } = setup({ "BTC,ETH,GRAM,USDT/RUB": "w9" }, () => failure);
  const pending = answer(typed("btc eth rub"));
  await ticks(wakes, 1);
  wakes[0]?.();
  await pending;
  expect(answers()[0]).toMatchObject({
    results: [expect.objectContaining({ id: "w9" })],
    button: { text: "➕ Create this widget in the bot", start_parameter: "new_btc_eth_rub" },
  });
});

test.each([
  ["words that make no widget", "btc:rub eth:usd", undefined],
  ["a channel", "btc", "channel" as const],
])("%s get no results", async (_, query, chatType) => {
  const { answer, answers, created } = setup({ "BTC,ETH,GRAM,SOL/USD": "w1" });
  await answer(typed(query, chatType));
  expect(answers()[0]?.["results"]).toEqual([]);
  expect(created).toEqual([]);
});

test("a banned user gets nothing", async () => {
  const { answer, answers, ban } = setup({ "BTC,ETH,GRAM,SOL/USD": "w1" });
  ban();
  await answer(typed(""));
  expect(answers()[0]?.["results"]).toEqual([]);
});
