import type { Catalog } from "../catalog-type.ts";
import { ar } from "./ar/index.ts";
import { de } from "./de/index.ts";
import { en } from "./en/index.ts";
import { es } from "./es/index.ts";
import { fa } from "./fa/index.ts";
import { fr } from "./fr/index.ts";
import { hi } from "./hi/index.ts";
import { id } from "./id/index.ts";
import { it } from "./it/index.ts";
import { kk } from "./kk/index.ts";
import { pl } from "./pl/index.ts";
import { pt } from "./pt/index.ts";
import { ru } from "./ru/index.ts";
import { tr } from "./tr/index.ts";
import { uk } from "./uk/index.ts";
import { uz } from "./uz/index.ts";
import { zh } from "./zh/index.ts";

export const DEFAULT_LANG = "en";

// In the order of LANGUAGES: the /language grid lists them so.
export const CATALOGS: Readonly<Record<string, Catalog>> = {
  en,
  ru,
  uk,
  es,
  de,
  fr,
  it,
  pl,
  pt,
  tr,
  id,
  uz,
  kk,
  hi,
  zh,
  fa,
  ar,
};

export const LANGS: readonly string[] = Object.keys(CATALOGS);
