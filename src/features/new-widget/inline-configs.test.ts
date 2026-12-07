import { expect, test } from "bun:test";
import { inlineConfigs, startParameter } from "./inline-configs.ts";
import { parseRequest } from "./parse-request.ts";
import { shareQuery } from "./share.ts";

const coinsOf = (text: string, fallback = "USD") => inlineConfigs(text, fallback, "en").map((c) => [c.coins, c.quote]);

test.each([
  [
    "",
    "USD",
    [
      [["BTC", "ETH", "GRAM", "SOL"], "USD"],
      [["BTC"], "USD"],
      [["ETH"], "USD"],
      [["SOL"], "USD"],
    ],
  ],
  [
    "  ",
    "RUB",
    [
      [["BTC", "ETH", "GRAM", "USDT"], "RUB"],
      [["BTC"], "RUB"],
      [["ETH"], "RUB"],
      [["SOL"], "RUB"],
    ],
  ],
  [
    "btc eth rub",
    "USD",
    [
      [["BTC", "ETH"], "RUB"],
      [["BTC", "ETH", "GRAM", "USDT"], "RUB"],
      [["BTC"], "RUB"],
      [["ETH"], "RUB"],
      [["SOL"], "RUB"],
    ],
  ],
  [
    "btc",
    "EUR",
    [
      [["BTC"], "EUR"],
      [["BTC", "ETH", "GRAM", "USDT"], "EUR"],
      [["ETH"], "EUR"],
      [["SOL"], "EUR"],
    ],
  ],
  [
    "eth/btc",
    "USD",
    [
      [["ETH"], "BTC"],
      [["ETH", "GRAM", "USDT"], "BTC"],
      [["SOL"], "BTC"],
    ],
  ],
  [
    "ton rub",
    "USD",
    [
      [["GRAM"], "RUB"],
      [["BTC", "ETH", "GRAM", "USDT"], "RUB"],
      [["BTC"], "RUB"],
      [["ETH"], "RUB"],
      [["SOL"], "RUB"],
    ],
  ],
  ["btc:rub eth:usd", "USD", []],
  ["btc eth sol doge pepe", "USD", []],
  ["<b>", "USD", []],
])("%p with %s by default offers %j", (text, fallback, expected) => {
  expect(coinsOf(text, fallback)).toEqual(expected);
});

test("the widgets speak the language they are asked in", () => {
  expect(inlineConfigs("btc", "RUB", "ru").every((config) => config.lang === "ru")).toBe(true);
});

test.each([
  [["BTC", "ETH"], "RUB", "btc eth rub"],
  [["BTC", "USDT"], "EUR", "btc usdt eur"],
  [["ETH", "SOL"], "BTC", "eth/btc sol/btc"],
  [["BTC"], "USDT", "btc/usdt"],
])("%j in %s shares as %p, and /new reads it back", (coins, quote, query) => {
  expect(shareQuery(coins, quote)).toBe(query);
  expect(parseRequest(query)).toEqual({ coins, quote });
});

test.each([
  [["BTC", "ETH"], "RUB", "new_btc_eth_rub"],
  [["ETH"], "BTC", "new"],
])("%j in %s opens the bot with /start %s", (coins, quote, parameter) => {
  expect(startParameter({ coins, quote, lang: "en" })).toBe(parameter);
});
