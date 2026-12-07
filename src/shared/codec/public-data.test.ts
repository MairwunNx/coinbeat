import { describe, expect, test } from "bun:test";
import { type CoinInput, decodePublicData, encodePublicData, PUBLIC_DATA_LIMIT } from "./public-data.ts";

const day = (base: number) => Array.from({ length: 96 }, (_, i) => base * (1 + Math.sin(i / 6) * 0.03));

const coin = (symbol: string, base: number, extra: Partial<CoinInput> = {}): CoinInput => ({
  symbol,
  price: base * 1.0123456,
  change: 1.23456,
  marketCap: base * 19_800_000,
  volume: base * 412_345,
  series: day(base),
  ...extra,
});

describe("public_data", () => {
  test("a coin from the catalog survives the trip", () => {
    const text = encodePublicData({
      time: 1796643899,
      quote: "RUB",
      crypto: false,
      coins: [coin("BTC", 5_200_000, { name: "Bitcoin", color: "#f7931a", glyph: "₿" })],
    });
    const data = decodePublicData(text);
    expect(data).toMatchObject({ t: 1796643899, quote: "RUB", crypto: false });
    expect(data?.coins[0]).toMatchObject({
      sym: "BTC",
      p: 5264200,
      ch: 1.23,
      cap: 103000000000000,
      vol: 2140000000000,
      name: "Bitcoin",
      color: "#f7931a",
      glyph: "₿",
    });
  });

  test("the last point of the day is the live price, the others stay within a step", () => {
    const input = coin("ETH", 3100);
    const decoded = decodePublicData(encodePublicData({ time: 1, quote: "USD", crypto: false, coins: [input] }));
    const back = decoded?.coins[0];
    expect(back?.v.at(-1)).toBe(back?.p ?? -1);
    const step = ((back?.hi ?? 0) - (back?.lo ?? 0)) / 255;
    back?.v.slice(0, -1).forEach((value, i) => {
      expect(Math.abs(value - (input.series[i] ?? 0))).toBeLessThanOrEqual(step);
    });
  });

  test("a coin outside the catalog gets its ticker, a grey circle and its first letter", () => {
    const text = encodePublicData({ time: 1, quote: "BTC", crypto: true, coins: [coin("PEPE", 0.0000036)] });
    const data = decodePublicData(text);
    expect(data?.crypto).toBe(true);
    expect(data?.coins[0]).toMatchObject({ sym: "PEPE", name: "PEPE", color: "#888", glyph: "P" });
  });

  test("a comma or a bar in a name can't split the record", () => {
    const text = encodePublicData({ time: 1, quote: "USD", crypto: false, coins: [coin("X", 1, { name: "A,B|C" })] });
    expect(decodePublicData(text)?.coins[0]?.name).toBe("ABC");
  });

  test.each([null, undefined, ""])("%p decodes to nothing", (text) => {
    expect(decodePublicData(text)).toBeUndefined();
  });

  test("four coins with long names fit Telegram's limit", () => {
    const coins = ["BTC", "ETH", "SOL", "DOGE"].map((symbol, i) =>
      coin(symbol, 10 ** (i + 1) + 0.123456, { name: "Wrapped Something Long", color: "#abcdef", glyph: "◈" }),
    );
    const text = encodePublicData({ time: 1796643899, quote: "USDT", crypto: true, coins });
    expect(new TextEncoder().encode(text).length).toBeLessThanOrEqual(PUBLIC_DATA_LIMIT);
  });
});
