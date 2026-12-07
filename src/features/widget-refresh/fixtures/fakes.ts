import type { Market } from "#entities/market/index.ts";
import type { SharedWidget, WidgetDal } from "#entities/widget/index.ts";
import type { CoinInput, WidgetInput } from "#shared/codec/index.ts";
import type { Clock } from "#shared/time/index.ts";

// The registry as the refresh reads it: a fixed list of widgets, the edits it marks.
export const fakeWidgetDal = (widgets: readonly SharedWidget[]) => {
  const marked: { ids: readonly string[]; at: number }[] = [];
  const dal = {
    sentSince: async () => [...widgets],
    markEdited: async (ids: readonly string[], at: number) => {
      marked.push({ ids, at });
    },
  } as unknown as WidgetDal;
  return { dal, marked };
};

// A catalog-sized coin: a name, a color, a glyph, and a day of 96 points around its price.
const coin = (symbol: string, price: number): CoinInput => ({
  symbol,
  price,
  change: -1.23,
  marketCap: 1.2345e12,
  volume: 3.456e10,
  series: Array.from({ length: 96 }, (_, i) => price * (1 + Math.sin(i / 7) / 50)),
  name: `Coin ${symbol}`,
  color: "#f7931a",
  glyph: "₿",
});

// Prices follow `price()`: the test decides when they move. Counts what it was asked for.
export const fakeMarket = (clock: Clock, price: (symbol: string) => number) => {
  const asked: string[] = [];
  const market = {
    widgetInput: async (symbols: readonly string[], quote: string): Promise<WidgetInput> => {
      asked.push(`${symbols.join(",")} ${quote}`);
      if (symbols.includes("NOPE")) throw new Error("No market data for NOPE");
      return {
        time: Math.floor(clock.now() / 1000),
        quote,
        crypto: false,
        coins: symbols.map((symbol) => coin(symbol, price(symbol))),
      };
    },
  } as unknown as Market;
  return { market, asked };
};
