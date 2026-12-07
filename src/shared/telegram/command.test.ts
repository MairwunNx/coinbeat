import { expect, test } from "bun:test";
import { TelegramError } from "./client.ts";
import { escapeHtml, isBlockedByUser, isMissingRights, isWidgetNotAllowed, parseCommand } from "./command.ts";

test.each([
  ["/start", { name: "start", args: "" }],
  ["/START", { name: "start", args: "" }],
  ["/start new_btc_rub", { name: "start", args: "new_btc_rub" }],
  ["/ban@CoinbeatBot 42  spam and flood ", { name: "ban", args: "42  spam and flood" }],
  ["/new@coinbeatbot btc\neth", { name: "new", args: "btc\neth" }],
  ["/help@OtherBot", undefined],
  ["hello /start", undefined],
  ["/", undefined],
  ["/start-now", undefined],
  [undefined, undefined],
])("%p reads as %p", (text, command) => {
  expect(parseCommand(text, "CoinbeatBot")).toEqual(command);
});

test.each([
  [new TelegramError("sendMessage", 403, "Forbidden: bot was blocked by the user"), true],
  [new TelegramError("sendMessage", 403, "Forbidden: bot can't initiate conversation with a user"), false],
  [new TelegramError("sendMessage", 400, "Bad Request: chat not found"), false],
  [new Error("Forbidden: bot was blocked by the user"), false],
])("%p means the user blocked the bot: %p", (error, blocked) => {
  expect(isBlockedByUser(error)).toBe(blocked);
});

test.each([
  [new TelegramError("sendWidget", 400, "Bad Request: INPUT_MEDIA_WIDGET_NOT_ALLOWED"), true],
  [new TelegramError("sendSharedWidget", 400, "Bad Request: INPUT_MEDIA_WIDGET_NOT_ALLOWED"), true],
  [new TelegramError("sendWidget", 400, "Bad Request: chat not found"), false],
  [new Error("INPUT_MEDIA_WIDGET_NOT_ALLOWED"), false],
])("%p means widgets are closed to the bot: %p", (error, closed) => {
  expect(isWidgetNotAllowed(error)).toBe(closed);
});

test.each([
  [new TelegramError("sendWidget", 400, "Bad Request: not enough rights to send other messages to the chat"), true],
  [new TelegramError("sendWidget", 403, "Forbidden: bot is not a member of the supergroup chat"), false],
  [new Error("not enough rights"), false],
])("%p means the group keeps widgets from the bot: %p", (error, missing) => {
  expect(isMissingRights(error)).toBe(missing);
});

test("escapes the characters HTML parse mode reads", () => {
  expect(escapeHtml("a < b & c > d")).toBe("a &lt; b &amp; c &gt; d");
});
