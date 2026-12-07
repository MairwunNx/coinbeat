import { expect, test } from "bun:test";
import { createCoinGecko } from "./coingecko.ts";
import { serveFixtures } from "./fixtures/serve.ts";

test("reads market cap and volume by ticker", async () => {
  const { fetch, urls } = serveFixtures([["/coins/markets", "coingecko-markets.json"]]);
  const sizes = await createCoinGecko(fetch).markets(["BTC", "GRAM", "USDT"]);
  expect(urls[0]).toContain("vs_currency=usd&symbols=btc%2Cgram%2Cusdt&include_tokens=top");
  expect([...sizes.keys()].sort()).toEqual(["BTC", "GRAM", "USDT"]);
  expect(sizes.get("BTC")?.cap).toBeGreaterThan(1e11);
  expect(sizes.get("GRAM")?.volume).toBeGreaterThan(0);
});
