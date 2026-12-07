import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import type { Database } from "#shared/db/index.ts";
import { dayOf } from "#shared/time/index.ts";
import { NOW, RECORDED } from "./fixtures/fake-market.ts";
import { fakeMarket, openCandleDatabase, RUBLE } from "./fixtures/setup.ts";
import type { Coin } from "./types.ts";

let db: Database & { close: () => Promise<void> };
beforeEach(async () => {
  db = await openCandleDatabase("sqlite://:memory:");
});
afterEach(() => db.close());

const closes = (candles: readonly { close: number }[], count: number) => candles.slice(-count).map((c) => c.close);
const found = async (market: ReturnType<typeof fakeMarket>["market"], symbol: string): Promise<Coin> => {
  const coin = await market.find(symbol);
  if (!coin) throw new Error(`${symbol} not found`);
  return coin;
};

describe("series", () => {
  test("a day in dollars: the closes of the last 96 candles of 15 minutes", async () => {
    const { market } = fakeMarket(db);
    const day = await market.series(await found(market, "BTC"), "USD", "d");
    expect(day).toEqual(closes(RECORDED.BTC_15m, 96));
  });

  test("the live price replaces the last point", async () => {
    const { market, binance } = fakeMarket(db);
    const btc = await found(market, "BTC");
    expect(binance.watched).toEqual(["BTCUSDT"]);
    binance.ticks.set("BTCUSDT", { price: 50_000, open: 46_000, volume: 1e9, at: NOW });
    expect((await market.series(btc, "USDT", "d")).at(-1)).toBe(50_000);
  });

  test("ETH in BTC divides point by point", async () => {
    const { market } = fakeMarket(db);
    const day = await market.series(await found(market, "ETH"), "BTC", "d");
    const eth = closes(RECORDED.ETH_15m, 96);
    const btc = closes(RECORDED.BTC_15m, 96);
    expect(day).toHaveLength(96);
    day.forEach((value, i) => {
      expect(value).toBeCloseTo((eth[i] ?? 0) / (btc[i] ?? 1), 12);
    });
  });

  test("rubles take the rate of each point's day", async () => {
    const { market } = fakeMarket(db);
    const day = await market.series(await found(market, "BTC"), "RUB", "d");
    const usd = closes(RECORDED.BTC_15m, 96);
    const starts = RECORDED.BTC_15m.slice(-96).map((c) => c.time);
    day.forEach((value, i) => {
      const rate = dayOf(Math.min((starts[i] ?? 0) + 900_000, NOW)) < dayOf(NOW) ? 80 : RUBLE;
      expect(value).toBeCloseTo((usd[i] ?? 0) * rate, 6);
    });
    expect(new Set(day.map((value, i) => Math.round(value / (usd[i] ?? 1))))).toEqual(new Set([80, 90]));
  });

  test("Gram's year starts with Toncoin's candles", async () => {
    const { market, binance } = fakeMarket(db);
    const year = await market.series(await found(market, "GRAM"), "USD", "y");
    const firstGram = RECORDED.GRAM_3d[0]?.time ?? 0;
    expect(year).toHaveLength(122);
    expect(binance.requests.map((r) => r.pair)).toEqual(["GRAMUSDT", "TONUSDT"]);
    const ton = RECORDED.TON_3d.filter((c) => c.time < firstGram);
    expect(year).toContain(ton.at(-1)?.close ?? 0);
    expect(year.slice(-RECORDED.GRAM_3d.length)).toEqual(RECORDED.GRAM_3d.map((c) => c.close));
  });

  test("a month from OKX's 4-hour candles takes every second one", async () => {
    const { market, okx } = fakeMarket(db);
    const month = await market.series(await found(market, "XYZ"), "USD", "m");
    expect(okx.requests[0]).toMatchObject({ pair: "XYZ-USDT", resolution: "8h" });
    expect(month).toHaveLength(90);
    // The slots follow the latest candle. Before it, the 4-hour candle that closes an 8-hour slot opens 4 hours
    // after the slot.
    const byTime = new Map(RECORDED.GRAM_4h_okx.map((c) => [c.time, c.close]));
    const last = RECORDED.GRAM_4h_okx.at(-1)?.time ?? 0;
    const expected = month.map((_, i) => byTime.get(i === 89 ? last : last - (89 - i) * 28_800_000 + 14_400_000));
    expect(month).toEqual(expected as number[]);
  });

  test("USDT is a dollar, and in rubles it is the rate", async () => {
    const { market } = fakeMarket(db);
    const usdt = await found(market, "USDT");
    expect(new Set(await market.series(usdt, "USD", "h"))).toEqual(new Set([1]));
    expect((await market.series(usdt, "RUB", "h")).at(-1)).toBe(RUBLE);
  });

  test("a coin without candles is an error the wizard can name", async () => {
    const { market } = fakeMarket(db);
    await expect(market.series(await found(market, "ETH"), "USD", "y")).rejects.toThrow("No market data for ETH");
  });
});

describe("snapshot", () => {
  test("what the widget shows of a coin, in rubles", async () => {
    const { market } = fakeMarket(db);
    const btc = await market.snapshot(await found(market, "BTC"), "RUB");
    const day = await market.series(await found(market, "BTC"), "RUB", "d");
    expect(btc).toMatchObject({ symbol: "BTC", name: "Bitcoin", color: "#f7931a", glyph: "₿", series: day });
    expect(btc.price).toBe(day.at(-1) ?? 0);
    expect(btc.change).toBeCloseTo(((day.at(-1) ?? 0) / (day[0] ?? 1) - 1) * 100, 9);
    expect([btc.marketCap, btc.volume]).toEqual([9e11 * RUBLE, 4e10 * RUBLE]);
  });

  test("a coin CoinGecko doesn't know takes the exchange's volume", async () => {
    const { market, binance } = fakeMarket(db);
    const eth = await found(market, "ETH");
    binance.ticks.set("ETHUSDT", { price: 3000, open: 3100, volume: 5e8, at: NOW });
    const snapshot = await market.snapshot(eth, "USD");
    expect([snapshot.price, snapshot.marketCap, snapshot.volume]).toEqual([3000, 0, 5e8]);
  });

  test("a widget's data holds every coin's snapshot at this moment", async () => {
    const { market } = fakeMarket(db);
    const input = await market.widgetInput(["BTC", "ETH"], "BTC");
    expect(input).toMatchObject({ time: Math.floor(NOW / 1000), quote: "BTC", crypto: true });
    expect(input.coins.map((coin) => coin.symbol)).toEqual(["BTC", "ETH"]);
    expect((await market.widgetInput(["ETH"], "RUB")).crypto).toBe(false);
  });

  test("a widget's data with a coin nobody trades is an error", async () => {
    const { market } = fakeMarket(db);
    await expect(market.widgetInput(["BTC", "NOPE"], "USD")).rejects.toThrow("No market data for NOPE");
  });

  test("a stale tick is ignored", async () => {
    const { market, binance } = fakeMarket(db);
    const eth = await found(market, "ETH");
    binance.ticks.set("ETHUSDT", { price: 3000, open: 3100, volume: 5e8, at: NOW - 600_000 });
    expect((await market.snapshot(eth, "USD")).price).toBe(RECORDED.ETH_15m.at(-1)?.close ?? 0);
  });
});
