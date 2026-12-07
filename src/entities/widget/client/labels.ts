import type { Period } from "#shared/codec/index.ts";

// The build defines these with one language's strings, so each build carries only its own (see ../build.ts).
declare const WIDGET_LANG: string;
declare const WIDGET_LOW: string;
declare const WIDGET_HIGH: string;
declare const WIDGET_MARKET_CAP: string;
declare const WIDGET_VOLUME: string;
declare const WIDGET_LOADING: readonly string[];
declare const WIDGET_NO_DATA: string;
declare const WIDGET_PERIODS: Readonly<Record<Period, string>>;

export const LANG = WIDGET_LANG;
export const LOW = WIDGET_LOW;
export const HIGH = WIDGET_HIGH;
export const MARKET_CAP = WIDGET_MARKET_CAP;
export const VOLUME = WIDGET_VOLUME;
export const LOADING = WIDGET_LOADING;
export const NO_DATA = WIDGET_NO_DATA;
export const PERIOD_LABELS = WIDGET_PERIODS;
