import { expect, test } from "bun:test";
import { createCbr } from "./cbr.ts";
import { serveFixtures } from "./fixtures/serve.ts";

test("reads rubles for one unit of each currency", async () => {
  const { fetch, urls } = serveFixtures([["daily_json.js", "cbr-daily.json"]]);
  const rates = await createCbr(fetch).rates();
  expect(urls).toEqual(["https://www.cbr-xml-daily.ru/daily_json.js"]);
  expect(rates?.day).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  // UAH comes per 10, UZS per 10 000.
  expect(rates?.rubles["UAH"]).toBeLessThan(3);
  expect(rates?.rubles["UZS"]).toBeLessThan(0.01);
  expect(rates?.rubles["USD"]).toBeGreaterThan(50);
});

test("a day without rates is undefined", async () => {
  const { fetch, urls } = serveFixtures([["/archive/", "cbr-missing.json", 404]]);
  expect(await createCbr(fetch).rates("2026-12-06")).toBeUndefined();
  expect(urls).toEqual(["https://www.cbr-xml-daily.ru/archive/2026/12/06/daily_json.js"]);
});
