import { DEFAULT_LANG, LANGS } from "./locales/index.ts";

// `pt-br`, `zh-hans`, and `RU` name the languages pt, zh, and ru.
export const baseLang = (code: string | undefined): string | undefined => {
  const base = code?.trim().split(/[-_]/)[0]?.toLowerCase();
  return base && /^[a-z]{2,3}$/.test(base) ? base : undefined;
};

// The language the user chose with /language, else the one their Telegram app reports, else English.
export const resolveLang = (
  saved: string | null | undefined,
  languageCode: string | undefined,
  supported: readonly string[] = LANGS,
): string => {
  for (const candidate of [saved ?? undefined, baseLang(languageCode)]) {
    if (candidate && supported.includes(candidate)) return candidate;
  }
  return DEFAULT_LANG;
};
