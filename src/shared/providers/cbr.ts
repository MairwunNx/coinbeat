import { type Fetch, getJson, HttpError } from "./http.ts";

const MIRROR = "https://www.cbr-xml-daily.ru/daily_json.js";
const DYNAMIC = "https://www.cbr.ru/scripts/XML_dynamic.asp";
const TIMEOUT_MS = 15_000;

// The bank's own codes for the currencies Coinbeat asks it about.
const CODES: Readonly<Record<string, string>> = {
  USD: "R01235",
  UAH: "R01720",
  UZS: "R01717",
  INR: "R01270",
  CNY: "R01375",
  GBP: "R01035",
};

// Rubles for one unit of a currency on a day, `YYYY-MM-DD`.
export type CbrDay = { readonly day: string; readonly rubles: number };
// Today's rates: rubles for one unit of each currency.
export type CbrRates = { readonly day: string; readonly rubles: Readonly<Record<string, number>> };
export type Cbr = {
  rates: () => Promise<CbrRates>;
  // the days between `from` and `to` the bank set a rate on, oldest first: no weekends, no holidays
  history: (currency: string, from: string, to: string) => Promise<CbrDay[]>;
};

type Daily = { Date: string; Valute: Record<string, { Nominal: number; Value: number }> };

const toBank = (day: string) => day.split("-").reverse().join("/");

// Today's rates come from cbr-xml-daily.ru, the bank's rates in JSON. History comes from the bank itself:
// XML_dynamic gives a currency's whole period in one request.
export const createCbr = (fetch: Fetch): Cbr => ({
  rates: async () => {
    const daily = await getJson<Daily>(fetch, MIRROR);
    const rubles = Object.fromEntries(
      Object.entries(daily.Valute).map(([code, { Nominal, Value }]) => [code, Value / Nominal]),
    );
    return { day: daily.Date.slice(0, 10), rubles };
  },
  history: async (currency, from, to) => {
    const code = CODES[currency];
    if (!code) throw new Error(`The Bank of Russia has no code for ${currency} in Coinbeat`);
    const url = `${DYNAMIC}?date_req1=${toBank(from)}&date_req2=${toBank(to)}&VAL_NM_RQ=${code}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!response.ok) throw new HttpError(url, response.status);
    const xml = new TextDecoder("windows-1251").decode(await response.arrayBuffer());
    // <Record Date="25.11.2026" Id="R01720">…<VunitRate>1,82264</VunitRate></Record>, a decimal comma
    return [...xml.matchAll(/<Record Date="(\d\d)\.(\d\d)\.(\d{4})"[^>]*>.*?<VunitRate>([\d,]+)<\/VunitRate>/g)].map(
      ([, day, month, year, rate = ""]) => ({ day: `${year}-${month}-${day}`, rubles: Number(rate.replace(",", ".")) }),
    );
  },
});
createCbr.inject = ["fetch"] as const;
