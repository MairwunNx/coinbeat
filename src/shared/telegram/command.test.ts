import { expect, test } from "bun:test";
import { TelegramError } from "./client.ts";
import { escapeHtml, isBlockedByUser, parseCommand } from "./command.ts";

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

test("escapes the characters HTML parse mode reads", () => {
  expect(escapeHtml("a < b & c > d")).toBe("a &lt; b &amp; c &gt; d");
});
