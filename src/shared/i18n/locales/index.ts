import type { Catalog } from "../catalog-type.ts";
import { en } from "./en/index.ts";
import { ru } from "./ru/index.ts";

export const DEFAULT_LANG = "en";

export const CATALOGS: Readonly<Record<string, Catalog>> = { en, ru };

export const LANGS: readonly string[] = Object.keys(CATALOGS);
