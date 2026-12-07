import { expect, test } from "bun:test";
import { LANGUAGES } from "#shared/i18n/index.ts";
import { defaultQuote } from "./default-quote.ts";

const EXPECTED: Record<(typeof LANGUAGES)[number], string> = {
  en: "USD",
  ru: "RUB",
  uk: "UAH",
  es: "EUR",
  de: "EUR",
  fr: "EUR",
  it: "EUR",
  pl: "USD",
  pt: "BRL",
  tr: "TRY",
  id: "IDR",
  uz: "UZS",
  kk: "KZT",
  hi: "INR",
  zh: "CNY",
  fa: "USD",
  ar: "USD",
};

test.each(LANGUAGES.map((lang) => [lang, EXPECTED[lang]]))("%s quotes in %s by default", (lang, quote) => {
  expect<string>(defaultQuote(lang)).toBe(quote);
});

test("a language Coinbeat doesn't speak quotes in dollars", () => {
  expect(defaultQuote("ja")).toBe("USD");
});
