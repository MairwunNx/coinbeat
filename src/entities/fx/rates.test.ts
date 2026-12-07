import { describe, expect, test } from "bun:test";
import { openTestDatabase, TEST_DATABASES } from "#shared/db/index.ts";
import { type Candle, createCbr, type Fetch } from "#shared/providers/index.ts";
import { createFakeClock } from "#shared/time/index.ts";
import { createFxDal } from "./dal.ts";
import eurDaily from "./fixtures/binance-eur-daily.json";
import archive from "./fixtures/cbr-archive.json";
import { createRates } from "./rates.ts";

// The fixtures were recorded on 2026-12-07 at 14:23 UTC: the bank's archive from December 1 to 7, Sunday and
// Monday without rates of their own, and Binance's daily EURUSDT candles.
const NOW = Date.parse("2026-12-07T14:23:53Z");
const archiveDays = archive as Record<string, unknown>;

const cbrFetch = () => {
  const urls: string[] = [];
  const fetch: Fetch = async (url) => {
    urls.push(url);
    const day = /archive\/(\d{4})\/(\d{2})\/(\d{2})/.exec(url)?.slice(1).join("-") ?? "2026-12-05";
    const data = archiveDays[day];
    return data ? Response.json(data) : new Response("{}", { status: 404 });
  };
  return { fetch, urls };
};

const binance = () => {
  const calls: string[] = [];
  return {
    calls,
    prices: async (pairs: readonly string[]) => {
      calls.push("prices");
      return new Map(pairs.map((pair) => [pair, pair === "EURUSDT" ? 1.0859 : 40]));
    },
    candles: async (pair: string): Promise<Candle[]> => {
      calls.push(pair);
      return eurDaily.map(([time, close]) => ({ time: Number(time), close: Number(close) }));
    },
  };
};

const setup = async (url: string) => {
  const db = await openTestDatabase(url);
  // The table of migration 0001.
  await db.sql.unsafe(`CREATE TABLE fx_rates (base VARCHAR(16) NOT NULL, quote VARCHAR(16) NOT NULL, day VARCHAR(10) NOT NULL,
    rate DOUBLE PRECISION NOT NULL, PRIMARY KEY (base, quote, day))`);
  const cbr = cbrFetch();
  const exchange = binance();
  const make = () => createRates(createFxDal(db), exchange, createCbr(cbr.fetch), createFakeClock(NOW));
  return { db, make, cbr, exchange };
};

describe.each(TEST_DATABASES)("createRates on %s", (_, url) => {
  test("live rates: Binance for the euro, the bank for the ruble and the hryvnia", async () => {
    const { db, make, cbr } = await setup(url);
    try {
      const rates = make();
      expect(await rates.now("USD")).toBe(1);
      expect(await rates.now("EUR")).toBeCloseTo(1 / 1.0859, 6);
      expect(await rates.now("RUB")).toBe(83.3782);
      expect(await rates.now("UAH")).toBeCloseTo(83.3782 / 1.84026, 6);
      await rates.now("CNY");
      expect(cbr.urls).toEqual(["https://www.cbr-xml-daily.ru/daily_json.js"]);
    } finally {
      await db.close();
    }
  });

  test("a day without rates takes the latest ones before it, today takes the live rate", async () => {
    const { db, make, cbr } = await setup(url);
    try {
      const days = await make().onDays("RUB", ["2026-12-04", "2026-12-06", "2026-12-07"]);
      expect([...days]).toEqual([
        ["2026-12-04", 82.838],
        ["2026-12-06", 83.3782],
        ["2026-12-07", 83.3782],
      ]);
      expect(cbr.urls.filter((u) => u.includes("archive")).map((u) => u.slice(-24, -14))).toEqual([
        "2026/12/04",
        "2026/12/06",
        "2026/12/05",
      ]);
    } finally {
      await db.close();
    }
  });

  test("past rates come from the database after a restart", async () => {
    const { db, make, cbr } = await setup(url);
    try {
      await make().onDays("UZS", ["2026-12-02", "2026-12-03"]);
      const before = cbr.urls.length;
      const days = await make().onDays("RUB", ["2026-12-02", "2026-12-03"]);
      expect(cbr.urls.length - before).toBe(1);
      expect(days.get("2026-12-03")).toBe(83.0426);
    } finally {
      await db.close();
    }
  });

  test("the euro's history comes from Binance's daily candles", async () => {
    const { db, make, exchange } = await setup(url);
    try {
      const rates = make();
      const days = await rates.onDays("EUR", ["2026-12-01", "2026-12-05"]);
      expect(days.get("2026-12-01")).toBeCloseTo(1 / 1.0867, 6);
      expect(days.get("2026-12-05")).toBeCloseTo(1 / 1.08, 6);
      await rates.onDays("EUR", ["2026-12-03"]);
      expect(exchange.calls.filter((call) => call === "EURUSDT")).toHaveLength(1);
    } finally {
      await db.close();
    }
  });

  test("a day before any data takes the first known rate", async () => {
    const { db, make } = await setup(url);
    try {
      const days = await make().onDays("RUB", ["2026-11-20", "2026-12-01"]);
      // The fixture has nothing before December 1.
      expect(days.get("2026-11-20")).toBe(days.get("2026-12-01"));
    } finally {
      await db.close();
    }
  });
});
