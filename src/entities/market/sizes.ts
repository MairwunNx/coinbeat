import { describeError, type Log } from "#shared/log/index.ts";
import type { CoinGecko, MarketSize } from "#shared/providers/index.ts";
import type { Clock } from "#shared/time/index.ts";

const REFRESH_MS = 300_000;
// CoinGecko's free tier takes about 30 requests a minute: a new coin waits at least this long for a request.
const MIN_GAP_MS = 10_000;
// Coins asked about within this window share one request.
const BATCH_MS = 200;

export type MarketSizes = (symbol: string) => Promise<MarketSize | undefined>;

// Market cap and volume in dollars for every coin anybody asked about, one CoinGecko request every five minutes.
// A coin's first ask waits for the request, later ones get the last answer at once.
export const createMarketSizes = (coinGecko: CoinGecko, clock: Clock, log: Log): MarketSizes => {
  const asked = new Set<string>();
  let covered = new Set<string>();
  let sizes = new Map<string, MarketSize>();
  let fetchedAt = Number.NEGATIVE_INFINITY;
  let loading: Promise<void> | undefined;

  const refresh = () => {
    fetchedAt = clock.now();
    loading ??= clock
      .sleep(BATCH_MS)
      .then(async () => {
        const symbols = [...asked];
        const fresh = await coinGecko.markets(symbols);
        sizes = fresh;
        covered = new Set(symbols);
      })
      .catch((error: unknown) => log.warn("market.sizes_failed", { error: describeError(error) }))
      .finally(() => {
        loading = undefined;
      });
    return loading;
  };

  return async (symbol) => {
    asked.add(symbol);
    const age = clock.now() - fetchedAt;
    const uncovered = !covered.has(symbol);
    if (age >= REFRESH_MS || (uncovered && age >= MIN_GAP_MS)) refresh();
    // A new coin waits for the request it joined, even one another coin started.
    if (uncovered) await loading;
    return sizes.get(symbol);
  };
};
createMarketSizes.inject = ["coinGecko", "clock", "log"] as const;
