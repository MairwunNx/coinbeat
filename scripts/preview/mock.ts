import {
  decodePeriodRequest,
  encodePeriodAnswer,
  encodePublicData,
  PERIODS,
  type Period,
} from "#shared/codec/index.ts";

// A made-up market for the preview: random walks from the same seed on every run, prices in dollars.
type Coin = { price: number; supply: number; meta?: { name: string; color: string; glyph: string } };

const COINS: Record<string, Coin> = {
  BTC: { price: 62000, supply: 19.7e6, meta: { name: "Bitcoin", color: "f7931a", glyph: "₿" } },
  ETH: { price: 3100, supply: 120e6, meta: { name: "Ethereum", color: "627eea", glyph: "Ξ" } },
  SOL: { price: 145, supply: 460e6, meta: { name: "Solana", color: "9945ff", glyph: "◎" } },
  XRP: { price: 0.52, supply: 55e9, meta: { name: "XRP", color: "0085c0", glyph: "✕" } },
  DOGE: { price: 0.12, supply: 144e9, meta: { name: "Dogecoin", color: "c2a633", glyph: "Ð" } },
  LTC: { price: 71, supply: 75e6, meta: { name: "Litecoin", color: "345d9d", glyph: "Ł" } },
  ADA: { price: 0.38, supply: 35e9, meta: { name: "Cardano", color: "0033ad", glyph: "₳" } },
  USDT: { price: 1, supply: 110e9, meta: { name: "Tether", color: "26a17b", glyph: "₮" } },
  TON: { price: 5.2, supply: 2.5e9, meta: { name: "Toncoin", color: "0098ea", glyph: "💎" } },
  BNB: { price: 580, supply: 146e6, meta: { name: "BNB", color: "f0b90b", glyph: "◈" } },
  TRX: { price: 0.12, supply: 87e9, meta: { name: "TRON", color: "ff060a", glyph: "▽" } },
  DOT: { price: 6.1, supply: 1.4e9, meta: { name: "Polkadot", color: "e6007a", glyph: "●" } },
  // Outside the catalog and without a market cap: a grey circle, the ticker, and a dash.
  PEPE: { price: 0.0000036, supply: 0 },
};

const FX: Record<string, number> = { USD: 1, EUR: 0.92, RUB: 82.98, UAH: 41.3, KZT: 515, UZS: 12750, GBP: 0.79 };

const POINTS: Record<Period, number> = { h: 60, d: 96, w: 84, m: 90, y: 122 };
const STEP: Record<Period, number> = { h: 0.0008, d: 0.003, w: 0.008, m: 0.015, y: 0.05 };

const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export type Market = {
  time: number;
  readonly series: Record<string, Record<Period, number[]>>;
};

export const createMarket = (): Market => {
  const random = seeded(7);
  const walk = (price: number, period: Period) => {
    const points = [price];
    while (points.length < POINTS[period])
      points.unshift((points[0] ?? price) * (1 + (random() - 0.5) * STEP[period] * 2));
    return points;
  };
  const series = Object.fromEntries(
    Object.entries(COINS).map(([symbol, coin]) => [
      symbol,
      Object.fromEntries(PERIODS.map((period) => [period, walk(coin.price, period)])) as Record<Period, number[]>,
    ]),
  );
  return { time: Math.floor(Date.now() / 1000), series };
};

// A tick moves every price a little. Every sixth tick the day moves on by a point of 15 minutes.
export const tick = (market: Market, count: number): void => {
  const random = Math.random;
  for (const periods of Object.values(market.series)) {
    const day = periods.d;
    const price = (day.at(-1) ?? 0) * (1 + (random() - 0.5) * 0.003);
    if (count % 6 === 0) {
      day.shift();
      day.push(price);
    }
    for (const points of Object.values(periods)) points[points.length - 1] = price;
  }
  market.time = Math.floor(Date.now() / 1000);
};

const inQuote = (market: Market, symbol: string, quote: string, period: Period): number[] => {
  const usd = market.series[symbol]?.[period] ?? [];
  const cross = market.series[quote]?.[period];
  return usd.map((value, i) => (cross ? value / (cross[i] ?? 1) : value * (FX[quote] ?? 1)));
};

export const publicData = (market: Market, quote: string, symbols: readonly string[], lang: string): string =>
  encodePublicData(
    {
      time: market.time,
      quote,
      crypto: quote in market.series,
      coins: symbols
        .filter((symbol) => symbol !== quote)
        .map((symbol) => {
          const day = inQuote(market, symbol, quote, "d");
          const price = day.at(-1) ?? 0;
          const marketCap = (COINS[symbol]?.supply ?? 0) * price;
          const change = (price / (day[0] ?? price) - 1) * 100;
          return {
            symbol,
            price,
            change,
            marketCap,
            volume: marketCap * 0.03 || price * 1e13,
            series: day,
            ...COINS[symbol]?.meta,
          };
        }),
    },
    lang,
  );

// What the bot answers to `request("BTCw")`.
export const answer = (market: Market, quote: string, data: string): string => {
  const request = decodePeriodRequest(data);
  return request && market.series[request.symbol]
    ? encodePeriodAnswer(inQuote(market, request.symbol, quote, request.period))
    : "";
};
