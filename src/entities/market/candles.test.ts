import { describe, expect, test } from "bun:test";
import { TEST_DATABASES } from "#shared/db/index.ts";
import { RESOLUTION_MS } from "#shared/providers/index.ts";
import { NOW, RECORDED } from "./fixtures/fake-market.ts";
import { fakeMarket, openCandleDatabase } from "./fixtures/setup.ts";

describe.each(TEST_DATABASES)("candles on %s", (_, url) => {
  test("a restart asks the exchange only for candles after the stored ones", async () => {
    const db = await openCandleDatabase(url);
    try {
      const first = fakeMarket(db);
      const btc = await first.market.find("BTC");
      if (!btc) throw new Error("BTC not found");
      const before = await first.market.series(btc, "USD", "d");

      const second = fakeMarket(db);
      const btcAgain = await second.market.find("BTC");
      if (!btcAgain) throw new Error("BTC not found");
      const again = await second.market.series(btcAgain, "USD", "d");
      const lastClosed = RECORDED.BTC_15m.filter((c) => c.time + RESOLUTION_MS["15m"] <= NOW).at(-1)?.time ?? 0;
      expect(again).toEqual(before);
      expect(first.binance.requests[0]?.from).toBeLessThan(lastClosed);
      expect(second.binance.requests).toEqual([{ pair: "BTCUSDT", resolution: "15m", from: lastClosed + 1 }]);
    } finally {
      await db.close();
    }
  });

  test("the still open candle stays out of the database", async () => {
    const db = await openCandleDatabase(url);
    try {
      const { market } = fakeMarket(db);
      const btc = await market.find("BTC");
      if (btc) await market.series(btc, "USD", "d");
      const [row] = await db.sql`SELECT MAX(open_time) AS last, COUNT(*) AS n FROM candles`;
      expect(Number(row.last) + RESOLUTION_MS["15m"]).toBeLessThanOrEqual(NOW);
      expect(Number(row.n)).toBeGreaterThanOrEqual(96);
    } finally {
      await db.close();
    }
  });
});
