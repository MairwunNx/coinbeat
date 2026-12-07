import type { Fiat } from "./currencies.ts";

// The currency a widget quotes in when the user names none: their language's country's, the euro for the languages
// of the eurozone, the dollar for the rest.
const BY_LANG: Readonly<Record<string, Fiat>> = {
  ru: "RUB",
  uk: "UAH",
  kk: "KZT",
  uz: "UZS",
  tr: "TRY",
  pt: "BRL",
  hi: "INR",
  id: "IDR",
  zh: "CNY",
  de: "EUR",
  fr: "EUR",
  it: "EUR",
  es: "EUR",
};

export const defaultQuote = (lang: string): Fiat => BY_LANG[lang] ?? "USD";
