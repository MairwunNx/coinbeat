import { type CoinInput, PERIOD_SECONDS, type Period, type WidgetInput } from "#shared/codec/index.ts";
import { type Clock, dayOf } from "#shared/time/index.ts";
import type { Candles } from "./candles.ts";
import { isCryptoQuote } from "./catalog.ts";
import type { MarketSizes } from "./sizes.ts";
import type { createSources } from "./sources.ts";
import { createTtlCache } from "./ttl-cache.ts";
import { type Coin, NoMarketData, type Rates } from "./types.ts";
import { createUsdSeries, type UsdSeries } from "./usd-series.ts";

// A live price older than this means the stream is down: the chart's last candle serves instead.
const FRESH_MS = 120_000;

export type Market = {
  // a coin by ticker in Coinbeat's form, its live price started; undefined when no exchange trades it
  find: (symbol: string) => Promise<Coin | undefined>;
  // a period's chart in the quote currency, the last point at the live price
  series: (coin: Coin, quote: string, period: Period) => Promise<number[]>;
  // what the widget shows of a coin: price, change over 24 hours, market cap, volume, the day's chart
  snapshot: (coin: Coin, quote: string) => Promise<CoinInput>;
  // a widget's data: every coin's snapshot in one quote currency, at this moment. Throws NoMarketData for a coin
  // no exchange trades
  widgetInput: (symbols: readonly string[], quote: string) => Promise<WidgetInput>;
};

export const createMarket = (
  sources: ReturnType<typeof createSources>,
  candles: Candles,
  sizes: MarketSizes,
  rates: Rates,
  clock: Clock,
): Market => {
  const usdSeries = createUsdSeries(candles, clock);
  const usdCache = createTtlCache<UsdSeries>(clock);
  const quotedCache = createTtlCache<number[]>(clock);
  // A chart refreshes a hundred times per period: every 36 seconds for an hour, every 3.6 days for a year.
  const ttl = (period: Period) => PERIOD_SECONDS[period] * 10;

  const find = async (symbol: string) => {
    const coin = await sources(symbol);
    if (coin?.source) coin.source.exchange.watch(coin.source.pair);
    return coin;
  };

  const inDollars = (coin: Coin, period: Period) =>
    usdCache(`${coin.symbol} ${period}`, ttl(period), () => usdSeries(coin, period));

  const liveDollars = (coin: Coin): number | undefined => {
    if (!coin.source) return 1;
    const tick = coin.source.exchange.tick(coin.source.pair);
    return tick && clock.now() - tick.at < FRESH_MS ? tick.price : undefined;
  };

  const quoteCoin = async (quote: string) => {
    const coin = await find(quote);
    if (!coin) throw new NoMarketData(quote);
    return coin;
  };

  // The price of a dollar in the quote currency now.
  const perDollar = async (quote: string): Promise<number> => {
    if (quote === "USD" || quote === "USDT") return 1;
    if (!isCryptoQuote(quote)) return rates.now(quote);
    const coin = await quoteCoin(quote);
    const price = liveDollars(coin) ?? (await inDollars(coin, "d")).values.at(-1);
    if (!price) throw new NoMarketData(quote);
    return 1 / price;
  };

  // Crypto quotes divide point by point: ETH in BTC is ETHUSDT / BTCUSDT. Fiat takes the rate of each point's day.
  const convert = async (usd: UsdSeries, quote: string, period: Period): Promise<number[]> => {
    if (quote === "USD" || quote === "USDT") return [...usd.values];
    if (isCryptoQuote(quote)) {
      // The two grids may differ: each point takes the quote's latest point at or before it.
      const divisor = await inDollars(await quoteCoin(quote), period);
      let next = 0;
      let latest: number | undefined;
      return usd.values.flatMap((value, index) => {
        const start = usd.starts[index] ?? 0;
        while ((divisor.starts[next] ?? Number.POSITIVE_INFINITY) <= start) latest = divisor.values[next++];
        return latest ? [value / latest] : [];
      });
    }
    const days = usd.starts.map((start) => dayOf(Math.min(start + usd.step, clock.now())));
    const perDay = await rates.onDays(quote, days);
    return usd.values.map((value, index) => value * (perDay.get(days[index] ?? "") ?? Number.NaN));
  };

  const series = async (coin: Coin, quote: string, period: Period) => {
    const values = await quotedCache(`${coin.symbol} ${quote} ${period}`, ttl(period), async () =>
      convert(await inDollars(coin, period), quote, period),
    );
    const live = liveDollars(coin);
    if (live === undefined || values.length === 0) return [...values];
    return [...values.slice(0, -1), live * (await perDollar(quote))];
  };

  const snapshot = async (coin: Coin, quote: string): Promise<CoinInput> => {
    const [day, factor, size] = await Promise.all([series(coin, quote, "d"), perDollar(quote), sizes(coin.symbol)]);
    const price = day.at(-1) ?? 0;
    const first = day[0] ?? 0;
    const tickVolume = coin.source?.exchange.tick(coin.source.pair)?.volume;
    const { info } = coin;
    return {
      symbol: coin.symbol,
      price,
      change: first ? (price / first - 1) * 100 : 0,
      marketCap: (size?.cap ?? 0) * factor,
      volume: (size?.volume ?? tickVolume ?? 0) * factor,
      series: day,
      ...(info && { name: info.name, color: info.color, glyph: info.glyph }),
    };
  };

  const widgetInput = async (symbols: readonly string[], quote: string): Promise<WidgetInput> => {
    const coins = await Promise.all(
      symbols.map(async (symbol) => {
        const coin = await find(symbol);
        if (!coin) throw new NoMarketData(symbol);
        return snapshot(coin, quote);
      }),
    );
    return { time: Math.floor(clock.now() / 1000), quote, crypto: isCryptoQuote(quote), coins };
  };

  return { find, series, snapshot, widgetInput };
};
createMarket.inject = ["sources", "candles", "marketSizes", "rates", "clock"] as const;
