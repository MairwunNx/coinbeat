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

export const isRtl = (lang: string): boolean => lang === "fa" || lang === "ar";
