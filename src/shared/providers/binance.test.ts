import { describe, expect, test } from "bun:test";
import { createLog } from "#shared/log/index.ts";
import { createBinance } from "./binance.ts";
import { fakeSockets } from "./fixtures/fake-socket.ts";
import { type Route, serveFixtures } from "./fixtures/serve.ts";

const log = createLog("error", () => {});

const setup = (routes: readonly Route[] = []) => {
  const served = serveFixtures(routes);
  const sockets = fakeSockets();
  return { binance: createBinance(served.fetch, log, sockets.open), ...served, ...sockets };
};

describe("createBinance", () => {
  test("reads candles: open time and close", async () => {
    const { binance, urls } = setup([["/klines", "binance-klines.json"]]);
    const candles = await binance.candles("BTCUSDT", "15m", 1796654700000);
    expect(urls).toEqual([
      "https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=15m&startTime=1796654700000&limit=1000",
    ]);
    expect(candles).toHaveLength(3);
    expect(candles[0]).toEqual({ time: expect.any(Number), close: expect.any(Number) });
    expect(candles.map((candle) => candle.time)).toEqual([...candles.map((candle) => candle.time)].sort());
  });

  test.each([
    ["a pair on a break", [["exchangeInfo", "binance-exchange-info.json"]] as Route[], false],
    ["an unknown pair", [["exchangeInfo", "binance-unknown-symbol.json", 400]] as Route[], false],
  ])("%s doesn't trade", async (_, routes, trades) => {
    expect(await setup(routes).binance.trades("TONUSDT")).toBe(trades);
  });

  test("a server error is not a missing pair", async () => {
    const { binance } = setup([["exchangeInfo", "binance-unknown-symbol.json", 503]]);
    await expect(binance.trades("BTCUSDT")).rejects.toThrow("HTTP 503");
  });

  test("reads the prices of several pairs in one request", async () => {
    const { binance, urls } = setup([["ticker/price", "binance-prices.json"]]);
    const prices = await binance.prices(["EURUSDT", "USDTTRY"]);
    expect([...prices.keys()].sort()).toEqual(["EURUSDT", "USDTTRY"]);
    expect(prices.get("EURUSDT")).toBeGreaterThan(0.5);
    expect(urls).toHaveLength(1);
  });

  test("streams live prices over one connection", async () => {
    const { binance, sockets } = setup();
    binance.watch("BTCUSDT");
    binance.watch("BTCUSDT");
    const [socket] = sockets;
    if (!socket) throw new Error("no socket");
    socket.onopen?.();
    binance.watch("ETHUSDT");
    binance.watch("SOLUSDT");
    await Promise.resolve();
    socket.onmessage?.({ data: '{"result":null,"id":1}' });
    socket.onmessage?.({
      data: '{"stream":"btcusdt@miniTicker","data":{"e":"24hrMiniTicker","s":"BTCUSDT","c":"46688.46","o":"46157.62","h":"1","l":"1","v":"1","q":"2176658273.37"}}',
    });
    expect(sockets).toHaveLength(1);
    expect(socket.url).toBe("wss://stream.binance.com:9443/stream");
    expect(socket.sent.map((text) => JSON.parse(text).params)).toEqual([
      ["btcusdt@miniTicker"],
      ["ethusdt@miniTicker", "solusdt@miniTicker"],
    ]);
    expect(binance.tick("BTCUSDT")).toMatchObject({ price: 46688.46, open: 46157.62, volume: 2176658273.37 });
    expect(binance.tick("ETHUSDT")).toBeUndefined();
    binance.close();
  });
});
