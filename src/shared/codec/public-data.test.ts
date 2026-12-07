import { describe, expect, test } from "bun:test";
import {
  type CoinInput,
  decodePublicData,
  encodePublicData,
  PUBLIC_DATA_LIMIT,
  type WidgetInput,
} from "./public-data.ts";

// Intl joins a number and its unit or symbol with a no-break space.
const NB = "\u00a0";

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

const input = (quote: string, coins: CoinInput[], crypto = false): WidgetInput => ({ time: 1, quote, crypto, coins });

describe("public_data", () => {
  test("a coin from the catalog survives the trip", () => {
    const btc = coin("BTC", 5_200_000, { name: "Bitcoin", color: "#f7931a", glyph: "₿" });
    const data = decodePublicData(encodePublicData({ ...input("RUB", [btc]), time: 1796643899 }, "ru"));
    expect(data).toMatchObject({ t: 1796643899, quote: "RUB", pre: "", suf: `${NB}₽` });
    expect(data?.coins[0]).toMatchObject({
      sym: "BTC",
      p: 5264200,
      ch: 1.23,
      cap: 103e12,
      vol: 2.14e12,
      name: "Bitcoin",
      color: "#f7931a",
      glyph: "₿",
    });
  });

  test.each([
    ["en", "USD", false, "$", "", `12T`],
    ["ru", "RUB", false, "", `${NB}₽`, `12${NB}трлн`],
    ["de", "EUR", false, "", `${NB}€`, `12${NB}Bio.`],
    ["pt", "BRL", false, `R$${NB}`, "", `12${NB}tri`],
    ["zh", "CNY", false, "¥", "", `12万亿`],
    ["en", "BTC", true, "", " BTC", `12T`],
  ])("%s writes %s around a price and its largest unit", (lang, quote, crypto, pre, suf, unit) => {
    const data = decodePublicData(encodePublicData(input(quote, [coin("ETH", 5_000_000)], crypto), lang));
    expect(data).toMatchObject({ pre, suf });
    expect(data?.u[0]).toBe(unit);
  });

  test.each([
    ["ru", [9, 6, 3]],
    ["zh", [12, 8, 4]],
    ["hi", [13, 11, 9, 7, 5, 3]],
  ])("%s shortens from its own powers of ten", (lang, powers) => {
    const data = decodePublicData(encodePublicData(input("USD", [coin("ETH", 1)]), lang as string));
    expect(data?.u.map((unit) => Number.parseInt(unit, 10)).slice(-(powers as number[]).length)).toEqual(
      powers as number[],
    );
  });

  test("the last point of the day is the live price, the others stay within a step", () => {
    const eth = coin("ETH", 3100);
    const back = decodePublicData(encodePublicData(input("USD", [eth]), "en"))?.coins[0];
    expect(back?.v.at(-1)).toBe(back?.p ?? -1);
    const step = ((back?.hi ?? 0) - (back?.lo ?? 0)) / 255;
    back?.v.slice(0, -1).forEach((value, i) => {
      expect(Math.abs(value - (eth.series[i] ?? 0))).toBeLessThanOrEqual(step);
    });
  });

  test("a coin outside the catalog gets its ticker, a grey circle and its first letter", () => {
    const data = decodePublicData(encodePublicData(input("BTC", [coin("PEPE", 0.0000036)], true), "en"));
    expect(data?.coins[0]).toMatchObject({ sym: "PEPE", name: "PEPE", color: "#888", glyph: "P" });
  });

  test("a comma or a bar in a name can't split the record", () => {
    const text = encodePublicData(input("USD", [coin("X", 1, { name: "A,B|C" })]), "en");
    expect(decodePublicData(text)?.coins[0]?.name).toBe("ABC");
  });

  test.each([null, undefined, ""])("%p decodes to nothing", (text) => {
    expect(decodePublicData(text)).toBeUndefined();
  });

  test.each(["en", "ru", "hi", "zh", "fa", "ar"])("four coins with long names fit Telegram's limit in %s", (lang) => {
    const coins = ["BTC", "ETH", "SOL", "DOGE"].map((symbol, i) =>
      coin(symbol, 10 ** (i + 1) + 0.123456, { name: "Wrapped Something Long", color: "#abcdef", glyph: "◈" }),
    );
    const text = encodePublicData({ ...input("UZS", coins), time: 1796643899 }, lang);
    expect(new TextEncoder().encode(text).length).toBeLessThanOrEqual(PUBLIC_DATA_LIMIT);
  });
});
