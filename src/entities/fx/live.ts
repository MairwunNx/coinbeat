import type { Binance, Cbr } from "#shared/providers/index.ts";
import type { Clock } from "#shared/time/index.ts";
import { BINANCE_FIAT, dollarIn } from "./currencies.ts";

const BINANCE_TTL_MS = 60_000;
const CBR_TTL_MS = 3_600_000;

// Keeps a value for a while and loads it once for everybody who asks at the same time. A failed reload keeps the
// old value: a rate an hour old beats no widget.
const cached = <T>(load: () => Promise<T>, ttl: number, clock: Clock) => {
  let value: { data: T; at: number } | undefined;
  let loading: Promise<T> | undefined;
  return async (): Promise<T> => {
    if (value && clock.now() - value.at < ttl) return value.data;
    loading ??= load()
      .then((data) => {
        value = { data, at: clock.now() };
        return data;
      })
      .catch((error: unknown) => {
        if (value) return value.data;
        throw error;
      })
      .finally(() => {
        loading = undefined;
      });
    return loading;
  };
};

// The price of a dollar now: Binance refreshes every minute, the Bank of Russia every hour.
export const createLiveRates = (binance: Pick<Binance, "prices">, cbr: Pick<Cbr, "rates">, clock: Clock) => {
  const pairs = Object.values(BINANCE_FIAT).map(({ pair }) => pair);
  const binancePrices = cached(() => binance.prices(pairs), BINANCE_TTL_MS, clock);
  const cbrRates = cached(
    async () => {
      const rates = await cbr.rates();
      if (!rates) throw new Error("The Bank of Russia has no rates for today");
      return rates;
    },
    CBR_TTL_MS,
    clock,
  );

  return async (quote: string): Promise<number> => {
    if (quote === "USD") return 1;
    const binancePair = BINANCE_FIAT[quote as keyof typeof BINANCE_FIAT];
    const rate = binancePair
      ? (await binancePrices()).get(binancePair.pair)
      : dollarIn((await cbrRates()).rubles, quote);
    if (!rate) throw new Error(`No rate for ${quote}`);
    return binancePair?.inverse ? 1 / rate : rate;
  };
};
