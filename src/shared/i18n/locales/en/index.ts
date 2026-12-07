// The source catalog: every other language holds exactly these keys.
export const en = {
  "access.banned": "Access to Coinbeat is restricted for you",
  "error.generic": "Something went wrong. Try again in a minute",
  "count.coins": { one: "{count} coin", other: "{count} coins" },
  "widget.low": "Low",
  "widget.high": "High",
  "widget.marketCap": "Market cap",
  "widget.volume": "Volume 24h",
  // Phrases the widget cycles through while a period loads, separated by “|”.
  "widget.loading": "Counting sats|Waking miners|Catching candles|Asking whales",
  "widget.noData": "No data",
  "widget.period.h": "1H",
  "widget.period.d": "24H",
  "widget.period.w": "7D",
  "widget.period.m": "30D",
  "widget.period.y": "1Y",
} as const;
