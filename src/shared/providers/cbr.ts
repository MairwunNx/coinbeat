import { type Fetch, getJson, HttpError } from "./http.ts";

const API = "https://www.cbr-xml-daily.ru";

// The Bank of Russia's rates for a day: rubles for one unit of each currency.
export type CbrRates = { readonly day: string; readonly rubles: Readonly<Record<string, number>> };
export type Cbr = {
  // today's rates, or the rates of a past day, `YYYY-MM-DD`: undefined for a day the bank set no rates
  rates: (day?: string) => Promise<CbrRates | undefined>;
};

type Daily = { Date: string; Valute: Record<string, { Nominal: number; Value: number }> };

// cbr-xml-daily.ru mirrors the Bank of Russia in JSON, with an archive by date.
export const createCbr = (fetch: Fetch): Cbr => ({
  rates: async (day) => {
    const url = day ? `${API}/archive/${day.replaceAll("-", "/")}/daily_json.js` : `${API}/daily_json.js`;
    try {
      const daily = await getJson<Daily>(fetch, url);
      const rubles = Object.fromEntries(
        Object.entries(daily.Valute).map(([code, { Nominal, Value }]) => [code, Value / Nominal]),
      );
      return { day: daily.Date.slice(0, 10), rubles };
    } catch (error) {
      if (error instanceof HttpError && error.status === 404) return undefined;
      throw error;
    }
  },
});
createCbr.inject = ["fetch"] as const;
