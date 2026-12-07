import { describe, expect, test } from "bun:test";
import type { Catalog } from "./catalog-type.ts";
import { CATALOGS } from "./locales/index.ts";
import { resolveLang } from "./resolve-lang.ts";
import { createTranslator } from "./translate.ts";

const nbsp = String.fromCharCode(160); // Russian groups digits with a no-break space

describe("plurals", () => {
  test.each([
    ["en", 1, "1 coin"],
    ["en", 4, "4 coins"],
    ["en", 1000, "1,000 coins"],
    ["ru", 1, "1 монета"],
    ["ru", 2, "2 монеты"],
    ["ru", 5, "5 монет"],
    ["ru", 11, "11 монет"],
    ["ru", 21, "21 монета"],
    ["ru", 22, "22 монеты"],
    ["ru", 1.5, "1,5 монеты"],
    ["ru", 12345, `12${nbsp}345 монет`],
  ])("%s: %p → %s", (lang, count, text) => {
    expect(createTranslator(lang)("count.coins", { count })).toBe(text);
  });
});

describe("fallbacks", () => {
  test("a language without a catalog speaks English", () => {
    expect(createTranslator("nl")("access.banned")).toBe(CATALOGS["en"]?.["access.banned"] as string);
  });

  test("a missing key falls back to English and says so", () => {
    const partial = { "access.banned": "Zugang gesperrt" } as unknown as Catalog;
    const missing: string[] = [];
    const t = createTranslator("de", { ...CATALOGS, de: partial }, (key, lang) => missing.push(`${lang}:${key}`));
    expect(t("access.banned")).toBe("Zugang gesperrt");
    expect(t("error.generic")).toBe(CATALOGS["en"]?.["error.generic"] as string);
    expect(missing).toEqual(["de:error.generic"]);
  });

  test("leaves a placeholder without a value as it is", () => {
    expect(createTranslator("en")("count.coins")).toBe("{count} coins");
  });
});

describe("resolveLang", () => {
  test.each<[string | null, string | undefined, string]>([
    ["ru", "en", "ru"],
    [null, "ru", "ru"],
    [null, "ru-RU", "ru"],
    [null, "RU", "ru"],
    [null, "pt-br", "en"],
    [null, undefined, "en"],
    [null, "", "en"],
    ["xx", "ru", "ru"],
  ])("saved %p, Telegram %p → %s", (saved, code, lang) => {
    expect(resolveLang(saved, code, ["en", "ru"])).toBe(lang);
  });
});
