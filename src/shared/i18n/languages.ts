// The languages Coinbeat speaks, English first. Persian and Arabic read right to left.
export const LANGUAGES = [
  "en",
  "ru",
  "uk",
  "es",
  "de",
  "fr",
  "it",
  "pl",
  "pt",
  "tr",
  "id",
  "uz",
  "kk",
  "hi",
  "zh",
  "fa",
  "ar",
] as const;

export type Language = (typeof LANGUAGES)[number];

// A bot language as a widget language: every language the bot speaks has a widget build.
export const toLanguage = (lang: string): Language =>
  (LANGUAGES as readonly string[]).includes(lang) ? (lang as Language) : "en";

export const isRtl = (lang: string): boolean => lang === "fa" || lang === "ar";
