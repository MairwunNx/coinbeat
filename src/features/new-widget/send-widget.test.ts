import { afterEach, beforeEach, expect, test } from "bun:test";
import type { Market } from "#entities/market/index.ts";
import { createWidgetDal, openWidgetDatabase } from "#entities/widget/index.ts";
import type { WidgetInput } from "#shared/codec/index.ts";
import type { Telegram } from "#shared/telegram/index.ts";
import { createFakeClock } from "#shared/time/index.ts";
import { createSendWidgetAction } from "./send-widget.action.ts";
import { createWidgetTurns } from "./shared-widget.ts";

const BUILDS = new Map([
  ["en", "<b>en</b>"],
  ["ru", "<b>ru</b>"],
] as const);

const input = (symbols: readonly string[], quote: string): WidgetInput => ({
  time: 1,
  quote,
  crypto: false,
  coins: symbols.map((symbol) => ({ symbol, price: 2, change: 0, marketCap: 0, volume: 0, series: [1, 2] })),
});
const market = { widgetInput: async (symbols, quote) => input(symbols, quote) } as Market;

let db: Awaited<ReturnType<typeof openWidgetDatabase>>;
beforeEach(async () => {
  db = await openWidgetDatabase("sqlite://:memory:");
});
afterEach(() => db.close());

const setup = (widgetId: (n: number) => string | undefined = (n) => `w${n}`) => {
  const calls: { method: string; params: Record<string, unknown> }[] = [];
  const telegram = {
    call: async (method: string, params: Record<string, unknown>) => {
      calls.push({ method, params });
      await Bun.sleep(1);
      const id = widgetId(calls.length);
      return { message_id: calls.length, date: 0, chat: { id: 1, type: "private" }, ...(id && { widget: { id } }) };
    },
  } as unknown as Telegram;
  const widgetDal = createWidgetDal(db);
  const send = createSendWidgetAction(widgetDal, market, telegram, BUILDS, createFakeClock(1000), createWidgetTurns());
  return { send, calls, widgetDal };
};

const BTC_ETH_RUB = { chatId: 7, userId: 7, coins: ["BTC", "ETH"], quote: "RUB", lang: "ru" } as const;

test("the first send creates a shared widget, the next ones send it again", async () => {
  const { send, calls, widgetDal } = setup();
  expect(await send(BTC_ETH_RUB)).toEqual({ widgetId: "w1", messageId: 1 });
  expect(await send({ ...BTC_ETH_RUB, chatId: 8, userId: 8 })).toEqual({ widgetId: "w1", messageId: 2 });
  expect(calls.map((call) => call.method)).toEqual(["sendWidget", "sendSharedWidget"]);
  expect(calls[0]?.params).toEqual({
    chat_id: 7,
    html: "<b>ru</b>",
    public_data: expect.stringMatching(
      /^1,RUB,,.?₽,[^|]*трлн[^|]*\|BTC,2,0\.00,1,2,0,0,AP8,,,\|ETH,2,0\.00,1,2,0,0,AP8,,,$/,
    ),
    allow_queries: true,
    is_shared: true,
  });
  expect(calls[1]?.params).toEqual({ chat_id: 8, widget_id: "w1" });
  expect(await widgetDal.sentSince(0)).toEqual([{ id: "w1", coins: ["BTC", "ETH"], quote: "RUB", lang: "ru" }]);
});

test("two first sends at once make one shared widget", async () => {
  const { send, calls } = setup();
  const sent = await Promise.all([send(BTC_ETH_RUB), send({ ...BTC_ETH_RUB, chatId: 8 })]);
  expect(sent.map((s) => s.widgetId)).toEqual(["w1", "w1"]);
  expect(calls.map((call) => call.method)).toEqual(["sendWidget", "sendSharedWidget"]);
});

test.each([
  ["another language", { lang: "en" as const }],
  ["another quote", { quote: "USD" }],
  ["another order of coins", { coins: ["ETH", "BTC"] }],
])("%s makes another shared widget", async (_, change) => {
  const { send, calls } = setup();
  await send(BTC_ETH_RUB);
  expect(await send({ ...BTC_ETH_RUB, ...change })).toMatchObject({ widgetId: "w2" });
  expect(calls.map((call) => call.method)).toEqual(["sendWidget", "sendWidget"]);
});

test("a message without a shared widget is an error and registers nothing", async () => {
  const { send, widgetDal } = setup(() => undefined);
  await expect(send(BTC_ETH_RUB)).rejects.toThrow("no shared widget id");
  expect(await widgetDal.sentSince(0)).toEqual([]);
});
