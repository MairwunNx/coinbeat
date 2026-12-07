import { type Fetch, getJson } from "./http.ts";

const API = "https://api.coingecko.com/api/v3";

// Market cap and the volume of 24 hours across all markets, in dollars.
export type MarketSize = { readonly cap: number; readonly volume: number };
export type CoinGecko = { markets: (symbols: readonly string[]) => Promise<Map<string, MarketSize>> };

type Market = { symbol: string; market_cap: number | null; total_volume: number | null };

// CoinGecko's free API without a key: about 30 requests a minute, one request asks for every coin. Several coins
// share a ticker: `include_tokens=top` keeps the biggest, and the list comes sorted by market cap.
export const createCoinGecko = (fetch: Fetch): CoinGecko => ({
  markets: async (symbols) => {
    const list = symbols.map((symbol) => symbol.toLowerCase()).join(",");
    const url = `${API}/coins/markets?vs_currency=usd&symbols=${encodeURIComponent(list)}&include_tokens=top&per_page=250`;
    const sizes = new Map<string, MarketSize>();
    for (const market of await getJson<Market[]>(fetch, url)) {
      const symbol = market.symbol.toUpperCase();
      if (!sizes.has(symbol)) sizes.set(symbol, { cap: market.market_cap ?? 0, volume: market.total_volume ?? 0 });
    }
    return sizes;
  },
});
createCoinGecko.inject = ["fetch"] as const;
