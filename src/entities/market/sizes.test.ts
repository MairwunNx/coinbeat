import { expect, test } from "bun:test";
import { createLog } from "#shared/log/index.ts";
import type { MarketSize } from "#shared/providers/index.ts";
import { createFakeClock } from "#shared/time/index.ts";
import { createMarketSizes } from "./sizes.ts";

const setup = (fail = false) => {
  const clock = createFakeClock(1_000_000);
  const requests: string[][] = [];
  const coinGecko = {
    markets: async (symbols: readonly string[]) => {
      requests.push([...symbols]);
      if (fail) throw new Error("429");
      return new Map<string, MarketSize>(symbols.map((symbol) => [symbol, { cap: symbols.length, volume: 1 }]));
    },
  };
  return {
    sizes: createMarketSizes(
      coinGecko,
      clock,
      createLog("error", () => {}),
    ),
    clock,
    requests,
  };
};

test("a coin's first ask waits for CoinGecko, the next ones don't ask again", async () => {
  const { sizes, requests } = setup();
  expect(await sizes("BTC")).toEqual({ cap: 1, volume: 1 });
  await sizes("BTC");
  expect(requests).toEqual([["BTC"]]);
});

test("coins asked about at once share a request, and each waits for its answer", async () => {
  const { sizes, requests } = setup();
  expect(await Promise.all([sizes("BTC"), sizes("ETH")])).toEqual([
    { cap: 2, volume: 1 },
    { cap: 2, volume: 1 },
  ]);
  expect(requests).toEqual([["BTC", "ETH"]]);
});

test("a new coin waits ten seconds for a request, then every coin comes in one", async () => {
  const { sizes, requests, clock } = setup();
  await sizes("BTC");
  expect(await sizes("ETH")).toBeUndefined();
  await clock.sleep(10_000);
  expect(await sizes("ETH")).toEqual({ cap: 2, volume: 1 });
  expect(requests).toEqual([["BTC"], ["BTC", "ETH"]]);
});

test("every coin refreshes after five minutes", async () => {
  const { sizes, requests, clock } = setup();
  await sizes("BTC");
  await clock.sleep(300_000);
  await sizes("BTC");
  await Bun.sleep(0);
  expect(requests).toHaveLength(2);
});

test("a failed request leaves the coin without a size", async () => {
  const { sizes } = setup(true);
  expect(await sizes("BTC")).toBeUndefined();
});
