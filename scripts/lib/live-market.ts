import { createContainer } from "#app/container.ts";
import { MIGRATIONS } from "#app/migrations/index.ts";
import { toPublicData } from "#entities/widget/index.ts";
import { encodePeriodAnswer, encodePeriodRequest, PERIODS } from "#shared/codec/index.ts";
import { parseConfig } from "#shared/config/index.ts";
import { migrate, openDatabase } from "#shared/db/index.ts";
import { createLog } from "#shared/log/index.ts";
import type { Panel, PanelData } from "./scene.ts";

// The real market behind the pictures in docs/: live prices from the exchanges and every period's chart, the way the
// bot sends them. Candles go to DATABASE_URL when it's set, else to data/coinbeat-docs.db for the next run.
export const openLiveMarket = async () => {
  const config = parseConfig(
    {
      ...Bun.env,
      TELEGRAM_BOT_TOKEN: "1:docs-pictures",
      DATABASE_URL: Bun.env["DATABASE_URL"] ?? "sqlite://data/coinbeat-docs.db",
    },
    "dev",
  );
  const db = await openDatabase(config.databaseUrl);
  await migrate(db, MIGRATIONS);
  const container = createContainer(config, createLog("warn"), db, new Map());
  const market = container.resolve("market");

  const publicData = async (panel: Panel) =>
    toPublicData(await market.widgetInput(panel.coins, panel.quote), panel.lang);

  // Every tab the widget may ask for, answered before it asks.
  const answers = async (panel: Panel) => {
    const entries = await Promise.all(
      panel.coins.flatMap((symbol) =>
        PERIODS.map(async (period) => {
          const coin = await market.find(symbol);
          if (!coin) throw new Error(`${symbol} trades nowhere`);
          const series = await market.series(coin, panel.quote, period);
          return [encodePeriodRequest({ symbol, period }), encodePeriodAnswer(series)] as const;
        }),
      ),
    );
    return Object.fromEntries(entries);
  };

  // A coin new to the market waits up to ten seconds for its market cap from CoinGecko: ask until every panel's coin
  // has one, so the pictures show no dashes.
  const warm = async (panels: readonly Panel[]) => {
    const symbols = [...new Set(panels.flatMap((panel) => panel.coins))];
    for (let attempt = 0; attempt < 3; attempt++) {
      const input = await market.widgetInput(symbols, "USD");
      if (input.coins.every((coin) => coin.marketCap > 0)) return;
      await Bun.sleep(11_000);
    }
    throw new Error("CoinGecko gave no market cap: it allows about 30 requests a minute, try again in a minute");
  };

  const data = async (panel: Panel): Promise<PanelData> => ({
    publicData: await publicData(panel),
    answers: await answers(panel),
  });

  const close = async () => {
    container.resolve("binance").close();
    container.resolve("okx").close();
    await db.sql.close();
  };

  return { warm, data, publicData, close };
};
