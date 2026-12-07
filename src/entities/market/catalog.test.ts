import { describe, expect, test } from "bun:test";
import { CATALOG, catalogCoin, isCryptoQuote, normalizeSymbol } from "./catalog.ts";

describe("normalizeSymbol", () => {
  test.each([
    ["btc", "BTC"],
    [" Eth ", "ETH"],
    ["ton", "GRAM"],
    ["TON", "GRAM"],
    ["pepe", "PEPE"],
    ["1000sats", "1000SATS"],
    ["btc/rub", undefined],
    ["", undefined],
    ["a".repeat(21), undefined],
  ])("%p is %p", (input, symbol) => {
    expect(normalizeSymbol(input)).toBe(symbol);
  });
});

describe("CATALOG", () => {
  test("holds the twelve coins of the /new keyboard, each once", () => {
    expect(CATALOG.map((coin) => coin.symbol)).toEqual([
      "BTC",
      "ETH",
      "SOL",
      "XRP",
      "DOGE",
      "LTC",
      "ADA",
      "USDT",
      "GRAM",
      "BNB",
      "TRX",
      "DOT",
    ]);
  });

  test.each(CATALOG.map((coin) => [coin.symbol, coin]))("%s has a color and one glyph", (_, coin) => {
    expect(coin.color).toMatch(/^#[0-9a-f]{6}$/);
    expect([...coin.glyph]).toHaveLength(1);
    expect(coin.name).not.toMatch(/[,|]/);
  });

  test("Gram remembers Toncoin", () => {
    expect(catalogCoin("GRAM")?.formerly).toBe("TON");
  });

  test.each([
    ["BTC", true],
    ["USDT", true],
    ["RUB", false],
  ])("%s is a crypto quote: %p", (code, crypto) => {
    expect(isCryptoQuote(code)).toBe(crypto);
  });
});
