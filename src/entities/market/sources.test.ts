import { expect, test } from "bun:test";
import { fakeBinance, fakeOkx } from "./fixtures/fake-market.ts";
import { createSources } from "./sources.ts";

const setup = () => {
  const binance = fakeBinance();
  const okx = fakeOkx();
  return { find: createSources(binance.exchange, okx.exchange), binance, okx };
};

test("Binance comes first, OKX takes the rest", async () => {
  const { find } = setup();
  const btc = await find("BTC");
  const xyz = await find("XYZ");
  expect([btc?.source?.exchange.name, btc?.source?.pair, btc?.info?.name]).toEqual(["binance", "BTCUSDT", "Bitcoin"]);
  expect([xyz?.source?.exchange.name, xyz?.source?.pair, xyz?.info]).toEqual(["okx", "XYZ-USDT", undefined]);
});

test("a coin nobody trades is missing, and the answer is kept", async () => {
  const { find, binance } = setup();
  let asked = 0;
  const trades = binance.exchange.trades;
  binance.exchange.trades = (pair) => {
    asked++;
    return trades(pair);
  };
  expect(await find("NOPE")).toBeUndefined();
  expect(await find("NOPE")).toBeUndefined();
  expect(asked).toBe(1);
});

test("Gram keeps Toncoin's pair for its history, USDT needs no exchange", async () => {
  const { find } = setup();
  expect((await find("GRAM"))?.former?.pair).toBe("TONUSDT");
  expect(await find("USDT")).toMatchObject({ symbol: "USDT", info: { name: "Tether" } });
  expect((await find("USDT"))?.source).toBeUndefined();
});
