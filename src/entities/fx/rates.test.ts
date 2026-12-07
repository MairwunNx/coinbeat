import { describe, expect, test } from "bun:test";
import { openTestDatabase, TEST_DATABASES } from "#shared/db/index.ts";
import { createLog } from "#shared/log/index.ts";
import { type Candle, createCbr, type Fetch } from "#shared/providers/index.ts";
import { createFakeClock } from "#shared/time/index.ts";
import { createFxDal } from "./dal.ts";
import eurDaily from "./fixtures/binance-eur-daily.json";
import { createRates } from "./rates.ts";

// The fixtures were recorded on 2026-12-07 at 14:23 UTC: the Bank of Russia's dollar, hryvnia, and sum from
// November 20 (no rates on Sundays and Mondays), and Binance's daily EURUSDT candles.
const NOW = Date.parse("2026-12-07T14:23:53Z");
const TODAY = {
  Date: "2026-12-05T11:30:00+03:00",
  Valute: {
    USD: { Nominal: 1, Value: 83.3782 },
    UAH: { Nominal: 10, Value: 18.4026 },
    UZS: { Nominal: 10000, Value: 69.1532 },
    CNY: { Nominal: 1, Value: 12.4365 },
  },
};
const CODES: Record<string, string> = { R01235: "usd", R01720: "uah", R01717: "uzs" };

const cbrFetch = (status = 200) => {
  const urls: string[] = [];
  const fetch: Fetch = async (url) => {
    urls.push(url);
    if (url.includes("daily_json")) return Response.json(TODAY);
    if (status !== 200) return new Response("", { status });
    const code = CODES[url.slice(-6)];
    return new Response(await Bun.file(new URL(`fixtures/cbr-dynamic-${code}.xml`, import.meta.url)).arrayBuffer());
  };
  return { fetch, urls, history: () => urls.filter((url) => url.includes("XML_dynamic")) };
};

const fakeBinance = () => {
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

const setup = async (url: string, status = 200) => {
  const db = await openTestDatabase(url);
  // The table of migration 0001.
  await db.sql.unsafe(`CREATE TABLE fx_rates (base VARCHAR(16) NOT NULL, quote VARCHAR(16) NOT NULL,
    day VARCHAR(10) NOT NULL, rate DOUBLE PRECISION NOT NULL, PRIMARY KEY (base, quote, day))`);
  const cbr = cbrFetch(status);
  const binance = fakeBinance();
  const logs: string[] = [];
  const log = createLog("warn", (line) => logs.push(line));
  const make = () => createRates(createFxDal(db), binance, createCbr(cbr.fetch), createFakeClock(NOW), log);
  return { db, make, cbr, binance, logs };
};

describe.each(TEST_DATABASES)("createRates on %s", (_, url) => {
  test("live rates: Binance for the euro, the bank for the ruble and the hryvnia", async () => {
    const { db, make, cbr } = await setup(url);
    try {
      const rates = make();
      expect(await rates.now("USD")).toBe(1);
      expect(await rates.now("EUR")).toBeCloseTo(1 / 1.0859, 9);
      expect(await rates.now("RUB")).toBe(83.3782);
      expect(await rates.now("UAH")).toBeCloseTo(83.3782 / 1.84026, 9);
      await rates.now("CNY");
      expect(cbr.urls).toEqual(["https://www.cbr-xml-daily.ru/daily_json.js"]);
    } finally {
      await db.close();
    }
  });

  test("a day without rates takes the latest before it, today takes the live rate", async () => {
    const { db, make, cbr } = await setup(url);
    try {
      const days = await make().onDays("RUB", ["2026-11-23", "2026-12-04", "2026-12-06", "2026-12-07"]);
      expect([...days]).toEqual([
        ["2026-11-23", 82.1911],
        ["2026-12-04", 82.838],
        ["2026-12-06", 83.3782],
        ["2026-12-07", 83.3782],
      ]);
      // The ruble needs only the dollar: one request, ten days before the first day.
      expect(cbr.history()).toEqual([
        "https://www.cbr.ru/scripts/XML_dynamic.asp?date_req1=13/11/2026&date_req2=06/12/2026&VAL_NM_RQ=R01235",
      ]);
    } finally {
      await db.close();
    }
  });

  test("the hryvnia goes through the ruble", async () => {
    const { db, make } = await setup(url);
    try {
      const days = await make().onDays("UAH", ["2026-12-03"]);
      expect(days.get("2026-12-03")).toBeCloseTo(83.0426 / 1.84059, 9);
    } finally {
      await db.close();
    }
  });

  test("a burst of charts asks the bank once, a restart reads the database", async () => {
    const { db, make, cbr } = await setup(url);
    try {
      const rates = make();
      const days = ["2026-12-02", "2026-12-03"];
      await Promise.all([rates.onDays("UZS", days), rates.onDays("UZS", days), rates.onDays("UZS", days)]);
      expect(cbr.history()).toHaveLength(2);
      const again = await make().onDays("UZS", days);
      expect(cbr.history()).toHaveLength(2);
      expect(again.get("2026-12-02")).toBeCloseTo(83.0415 / 0.00690332, 6);
    } finally {
      await db.close();
    }
  });

  test("the euro's history comes from Binance's daily candles", async () => {
    const { db, make, binance } = await setup(url);
    try {
      const rates = make();
      const days = await rates.onDays("EUR", ["2026-12-01", "2026-12-05"]);
      expect(days.get("2026-12-01")).toBeCloseTo(1 / 1.0867, 9);
      expect(days.get("2026-12-05")).toBeCloseTo(1 / 1.08, 9);
      await rates.onDays("EUR", ["2026-12-03"]);
      expect(binance.calls.filter((call) => call === "EURUSDT")).toHaveLength(1);
    } finally {
      await db.close();
    }
  });

  test("when the bank is down, the chart takes today's rate and the log says why", async () => {
    const { db, make, logs } = await setup(url, 403);
    try {
      const days = await make().onDays("RUB", ["2026-12-01", "2026-12-07"]);
      expect([...days.values()]).toEqual([83.3782, 83.3782]);
      expect(logs.map((line) => JSON.parse(line).event)).toEqual(["fx.history_failed"]);
      const [{ n }] = await db.sql`SELECT COUNT(*) AS n FROM fx_rates`;
      expect(Number(n)).toBe(0);
    } finally {
      await db.close();
    }
  });
});
