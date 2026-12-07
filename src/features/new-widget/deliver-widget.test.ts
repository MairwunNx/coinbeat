import { expect, test } from "bun:test";
import type { Events } from "#entities/event/index.ts";
import { NoMarketData } from "#entities/market/index.ts";
import { type Telegram, TelegramError } from "#shared/telegram/index.ts";
import { createDeliverWidgetAction } from "./deliver-widget.action.ts";
import type { createSendWidgetAction, SendWidgetInput } from "./send-widget.action.ts";

const INPUT = { chatId: 7, userId: 7, coins: ["BTC"], quote: "USD", lang: "en" } as const;

const setup = (failure?: Error, inline = false) => {
  const replies: unknown[] = [];
  const recorded: unknown[] = [];
  const sent: SendWidgetInput[] = [];
  const send = (async (input: SendWidgetInput) => {
    if (failure) throw failure;
    sent.push(input);
    return { widgetId: "w1", messageId: 1 };
  }) as ReturnType<typeof createSendWidgetAction>;
  const events = { record: (event: unknown) => recorded.push(event) } as unknown as Events;
  const telegram = {
    call: async (_: string, params: { text: string }) => replies.push(params.text),
  } as unknown as Telegram;
  const me = async () => ({ id: 1, is_bot: true, first_name: "Coinbeat", supports_inline_queries: inline });
  return { deliver: createDeliverWidgetAction(send, events, telegram, me), replies, recorded, sent };
};

test("a sent widget counts in the statistics", async () => {
  const { deliver, replies, recorded, sent } = setup();
  expect(await deliver(INPUT, "command")).toBe(true);
  expect(replies).toEqual([]);
  expect(recorded).toHaveLength(1);
  expect(sent[0]?.replyMarkup).toBeUndefined();
});

test("with inline mode on, the widget comes with a button to send it to another chat", async () => {
  const { deliver, sent } = setup(undefined, true);
  await deliver({ ...INPUT, coins: ["BTC", "ETH"], quote: "RUB" }, "wizard");
  expect(sent[0]?.replyMarkup?.inline_keyboard).toEqual([
    [
      {
        text: "📤 Send to a chat",
        switch_inline_query_chosen_chat: {
          query: "btc eth rub",
          allow_user_chats: true,
          allow_bot_chats: true,
          allow_group_chats: true,
        },
      },
    ],
  ]);
});

test.each([
  ["a coin nobody trades", new NoMarketData("PEPE"), "Neither Binance nor OKX trades PEPE."],
  [
    "widgets Telegram hasn't opened",
    new TelegramError("sendWidget", 400, "Bad Request: INPUT_MEDIA_WIDGET_NOT_ALLOWED"),
    "test server",
  ],
  [
    "a group that keeps widgets out",
    new TelegramError("sendWidget", 400, "Bad Request: not enough rights to send other messages to the chat"),
    "stickers and GIFs",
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
