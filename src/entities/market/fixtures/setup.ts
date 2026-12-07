import { type Database, openTestDatabase } from "#shared/db/index.ts";
import type { MarketSize } from "#shared/providers/index.ts";
import { createFakeClock, dayOf } from "#shared/time/index.ts";
import { createCandles } from "../candles.ts";
import { createCandleDal } from "../dal.ts";
import { createMarket } from "../market.ts";
import { createSources } from "../sources.ts";
import type { Rates } from "../types.ts";
import { fakeBinance, fakeOkx, NOW } from "./fake-market.ts";

// The table of migration 0001.
const CANDLES = `CREATE TABLE candles (symbol VARCHAR(32) NOT NULL, resolution VARCHAR(8) NOT NULL,
  open_time BIGINT NOT NULL, close DOUBLE PRECISION NOT NULL, PRIMARY KEY (symbol, resolution, open_time))`;

export const openCandleDatabase = async (url: string) => {
  const db = await openTestDatabase(url);
  await db.sql.unsafe(CANDLES);
  return db;
};

// A made-up ruble: 80 for a dollar on past days, 90 today.
export const RUBLE = 90;
export const fakeRates: Rates = {
  now: async () => RUBLE,
  onDays: async (_, days) => new Map(days.map((day) => [day, day < dayOf(NOW) ? 80 : RUBLE])),
};

export const SIZES: Readonly<Record<string, MarketSize>> = { BTC: { cap: 9e11, volume: 4e10 } };

// The market over recorded candles, at the moment they were recorded.
export const fakeMarket = (db: Database) => {
  const binance = fakeBinance();
  const okx = fakeOkx();
  const clock = createFakeClock(NOW);
  const market = createMarket(
    createSources(binance.exchange, okx.exchange),
    createCandles(createCandleDal(db), clock),
    async (symbol) => SIZES[symbol],
    fakeRates,
    clock,
  );
  return { market, binance, okx, clock };
};
