import { expect, test } from "bun:test";
import { createCbr } from "./cbr.ts";
import { serveFixtures } from "./fixtures/serve.ts";

test("today: rubles for one unit of each currency", async () => {
  const { fetch, urls } = serveFixtures([["daily_json.js", "cbr-daily.json"]]);
  const rates = await createCbr(fetch).rates();
  expect(urls).toEqual(["https://www.cbr-xml-daily.ru/daily_json.js"]);
  expect(rates.day).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  // UAH comes per 10, UZS per 10 000.
  expect(rates.rubles["UAH"]).toBeLessThan(3);
  expect(rates.rubles["UZS"]).toBeLessThan(0.01);
  expect(rates.rubles["USD"]).toBeGreaterThan(50);
});

test("history: a currency's period in one request, weekends left out", async () => {
  const { fetch, urls } = serveFixtures([["XML_dynamic", "cbr-dynamic-uah.xml"]]);
  const days = await createCbr(fetch).history("UAH", "2026-11-20", "2026-12-07");
  expect(urls).toEqual([
    "https://www.cbr.ru/scripts/XML_dynamic.asp?date_req1=20/11/2026&date_req2=07/12/2026&VAL_NM_RQ=R01720",
  ]);
  expect(days[0]).toEqual({ day: "2026-11-20", rubles: expect.any(Number) });
  expect(days.find((day) => day.day === "2026-11-25")?.rubles).toBe(1.82264);
  expect(days.map((day) => day.day)).not.toContain("2026-11-23");
  expect(days.map((day) => day.day)).toEqual(days.map((day) => day.day).sort());
});

test("a currency the bank isn't asked about is an error", async () => {
  const { fetch } = serveFixtures([]);
  await expect(createCbr(fetch).history("EUR", "2026-12-01", "2026-12-02")).rejects.toThrow("no code for EUR");
});

test("a failed request is an error", async () => {
  const { fetch } = serveFixtures([["XML_dynamic", "cbr-dynamic-uah.xml", 503]]);
  await expect(createCbr(fetch).history("UAH", "2026-12-01", "2026-12-02")).rejects.toThrow("HTTP 503");
});
