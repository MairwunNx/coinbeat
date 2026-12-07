import { expect, test } from "bun:test";
import type { Events } from "#entities/event/index.ts";
import { NoMarketData } from "#entities/market/index.ts";
import { type Telegram, TelegramError } from "#shared/telegram/index.ts";
import { createDeliverWidgetAction } from "./deliver-widget.action.ts";
import type { createSendWidgetAction } from "./send-widget.action.ts";

const INPUT = { chatId: 7, userId: 7, coins: ["BTC"], quote: "USD", lang: "en" } as const;

const setup = (failure?: Error) => {
  const replies: unknown[] = [];
  const recorded: unknown[] = [];
  const send = (async () => {
    if (failure) throw failure;
    return { widgetId: "w1", messageId: 1 };
  }) as ReturnType<typeof createSendWidgetAction>;
  const events = { record: (event: unknown) => recorded.push(event) } as unknown as Events;
  const telegram = {
    call: async (_: string, params: { text: string }) => replies.push(params.text),
  } as unknown as Telegram;
  return { deliver: createDeliverWidgetAction(send, events, telegram), replies, recorded };
};

test("a sent widget counts in the statistics", async () => {
  const { deliver, replies, recorded } = setup();
  expect(await deliver(INPUT, "command")).toBe(true);
  expect(replies).toEqual([]);
  expect(recorded).toHaveLength(1);
});

test.each([
  ["a coin nobody trades", new NoMarketData("PEPE"), "Neither Binance nor OKX trades PEPE."],
  [
    "widgets Telegram hasn't opened",
    new TelegramError("sendWidget", 400, "Bad Request: INPUT_MEDIA_WIDGET_NOT_ALLOWED"),
    "test server",
  ],
])("%s gets a reply instead of a widget", async (_, failure, reply) => {
  const { deliver, replies, recorded } = setup(failure);
  expect(await deliver(INPUT, "command")).toBe(false);
  expect(String(replies[0])).toContain(reply);
  expect(recorded).toEqual([]);
});

test("any other failure goes up", async () => {
  const { deliver } = setup(new TelegramError("sendWidget", 400, "Bad Request: chat not found"));
  expect(deliver(INPUT, "command")).rejects.toThrow("chat not found");
});
