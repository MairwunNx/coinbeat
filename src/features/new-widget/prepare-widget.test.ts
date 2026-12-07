import { afterEach, beforeEach, expect, test } from "bun:test";
import type { Market } from "#entities/market/index.ts";
import { createWidgetDal, openWidgetDatabase } from "#entities/widget/index.ts";
import type { WidgetInput } from "#shared/codec/index.ts";
import { createFakeTelegram } from "#shared/telegram/index.ts";
import { createFakeClock } from "#shared/time/index.ts";
import { createPrepareWidgetAction } from "./prepare-widget.action.ts";
import { createSendWidgetAction } from "./send-widget.action.ts";
import { createWidgetTurns } from "./shared-widget.ts";

const BUILDS = new Map([["en", "<b>en</b>"]] as const);
const market = {
  widgetInput: async (symbols: readonly string[], quote: string): Promise<WidgetInput> => ({
    time: 1,
    quote,
    crypto: false,
    coins: symbols.map((symbol) => ({ symbol, price: 2, change: 0, marketCap: 0, volume: 0, series: [1, 2] })),
  }),
} as Market;
const BTC_USD = { coins: ["BTC"], quote: "USD", lang: "en" } as const;

let db: Awaited<ReturnType<typeof openWidgetDatabase>>;
beforeEach(async () => {
  db = await openWidgetDatabase("sqlite://:memory:");
});
afterEach(() => db.close());

const setup = () => {
  let widgets = 0;
  const { telegram, calls } = createFakeTelegram({
    sendWidget: (params) => ({
      message_id: 50,
      date: 0,
      chat: { id: params["chat_id"] },
      widget: { id: `w${++widgets}` },
    }),
    deleteMessage: () => true,
  });
  const widgetDal = createWidgetDal(db);
  const clock = createFakeClock(1000);
  const turns = createWidgetTurns();
  const prepare = createPrepareWidgetAction(widgetDal, market, telegram, BUILDS, clock, turns);
  const send = createSendWidgetAction(widgetDal, market, telegram, BUILDS, clock, turns);
  return { prepare, send, calls, widgetDal };
};

test("a missing widget is made silently in the given chat, its message deleted, and no send counted", async () => {
  const { prepare, calls, widgetDal } = setup();
  expect(await prepare(BTC_USD)).toBeUndefined();
  expect(await prepare(BTC_USD, 7)).toBe("w1");
  expect(await prepare(BTC_USD, 7)).toBe("w1");
  expect(calls.map((call) => [call.method, call.params["chat_id"]])).toEqual([
    ["sendWidget", 7],
    ["deleteMessage", 7],
  ]);
  expect(calls[0]?.params).toMatchObject({ disable_notification: true, is_shared: true, allow_queries: true });
  expect(await widgetDal.byId("w1")).toEqual({ id: "w1", ...BTC_USD });
  expect(await widgetDal.sentSince(0)).toEqual([]);
});

test("a send and a preparation of one config at once make one widget", async () => {
  const { prepare, send, calls } = setup();
  const [id, sent] = await Promise.all([prepare(BTC_USD, 7), send({ ...BTC_USD, chatId: 8, userId: 8 })]);
  expect(sent.widgetId).toBe(id ?? "");
  expect(calls.filter((call) => call.method === "sendWidget")).toHaveLength(1);
});
