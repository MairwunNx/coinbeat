// A manual check of market data: live prices of the catalog's coins in dollars, rubles, and bitcoin, refreshed
// every 5 seconds, and the length of every period's chart. It reads the network and writes candles and rates to
// the database, as the bot does.
//
//   DATABASE_URL=sqlite://data/coinbeat.db bun run market [rounds]
import { createContainer } from "#app/container.ts";
import { MIGRATIONS } from "#app/migrations/index.ts";
import { CATALOG, type Coin } from "#entities/market/index.ts";
import { PERIODS } from "#shared/codec/index.ts";
import { parseConfig } from "#shared/config/index.ts";
import { migrate, openDatabase } from "#shared/db/index.ts";
import { createLog } from "#shared/log/index.ts";

const QUOTES = ["USD", "RUB", "BTC"] as const;
const rounds = Number(Bun.argv[2] ?? 3);

// The market needs no bot token: a made-up one satisfies the config.
const config = parseConfig({ ...Bun.env, TELEGRAM_BOT_TOKEN: "1:market-check" }, "dev");
const log = createLog("warn");
const db = await openDatabase(config.databaseUrl);
await migrate(db, MIGRATIONS);
const container = createContainer(config, log, db, new Map());
const market = container.resolve("market");

const coins = (await Promise.all(CATALOG.map((coin) => market.find(coin.symbol)))).filter(
  (coin): coin is Coin => coin !== undefined,
);

const time = async <T>(work: () => Promise<T>) => {
  const start = performance.now();
  const value = await work();
  return [value, Math.round(performance.now() - start)] as const;
};

const [charts, chartsMs] = await time(() =>
  Promise.all(
    coins.map(async (coin) => {
      const lengths = await Promise.all(PERIODS.map((period) => market.series(coin, "RUB", period)));
      return [coin.symbol, lengths.map((points) => points.length).join("/")] as const;
    }),
  ),
);
console.log(`Charts in RUB, points per ${PERIODS.join("/")}, ${chartsMs} ms on a cold cache:`);
console.log(Object.fromEntries(charts));

const format = (value: number) => (value >= 1 ? value.toFixed(2) : value.toPrecision(4));
for (let round = 1; round <= rounds; round++) {
  if (round > 1) await Bun.sleep(5000);
  const [rows, ms] = await time(() =>
    Promise.all(
      coins.map(async (coin) => {
        const quoted = await Promise.all(
          QUOTES.filter((quote) => quote !== coin.symbol).map(async (quote) => {
            const snapshot = await market.snapshot(coin, quote);
            return [quote, `${format(snapshot.price)} (${snapshot.change.toFixed(2)}%)`] as const;
          }),
        );
        const usd = await market.snapshot(coin, "USD");
        return { coin: coin.symbol, ...Object.fromEntries(quoted), cap: usd.marketCap.toExponential(2) };
      }),
    ),
  );
  console.log(`Round ${round}, ${ms} ms:`);
  console.table(rows);
}

container.resolve("binance").close();
container.resolve("okx").close();
await db.sql.close();
