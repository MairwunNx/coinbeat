import { packSeries, unpackSeries } from "./series.ts";

// The periods a widget shows, in the order of its tabs. The day comes with the widget's data, the others the
// widget asks the bot for: `request("BTCw")`.
export const PERIOD_SECONDS = {
  h: 3600,
  d: 86400,
  w: 604800,
  m: 2592000,
  y: 31536000,
} as const;
export type Period = keyof typeof PERIOD_SECONDS;
export const PERIODS = Object.keys(PERIOD_SECONDS) as readonly Period[];

// Telegram caps the data of a widget's request at 64 bytes and the answer at 1024.
export const REQUEST_LIMIT = 64;
export const ANSWER_LIMIT = 1024;

export type PeriodRequest = { readonly symbol: string; readonly period: Period };

export const encodePeriodRequest = ({ symbol, period }: PeriodRequest): string => symbol + period;

export const decodePeriodRequest = (data: string): PeriodRequest | undefined => {
  const match = /^([A-Z0-9]{1,20})([hdwmy])$/.exec(data);
  const [, symbol, period] = match ?? [];
  return symbol && period ? { symbol, period: period as Period } : undefined;
};

// The answer is `<points>,<low>,<high>` in the widget's quote currency.
export const encodePeriodAnswer = (series: readonly number[]): string => {
  const { points, low, high } = packSeries(series);
  return `${points},${low},${high}`;
};

export const decodePeriodAnswer = (text: string): number[] | undefined => {
  const [points, low, high] = text.split(",");
  return points && low && high ? unpackSeries(points, +low, +high) : undefined;
};
