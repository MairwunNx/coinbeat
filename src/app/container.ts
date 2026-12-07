import { createInjector } from "typed-inject";
import { createFxDal, createRates } from "#entities/fx/index.ts";
import {
  createCandleDal,
  createCandles,
  createMarket,
  createMarketSizes,
  createSources,
} from "#entities/market/index.ts";
import { createWidgetDal } from "#entities/widget/index.ts";
import { createSendWidgetAction, type WidgetBuilds } from "#features/new-widget/index.ts";
import { createAnswerWidgetQueryAction } from "#features/widget-query/index.ts";
import { createRefreshWidgetsAction } from "#features/widget-refresh/index.ts";
import type { Config } from "#shared/config/index.ts";
import type { Database } from "#shared/db/index.ts";
import type { Log } from "#shared/log/index.ts";
import { createBinance, createCbr, createCoinGecko, createOkx } from "#shared/providers/index.ts";
import { createRateLimiter } from "#shared/rate-limit/index.ts";
import { openWebSocket } from "#shared/socket/index.ts";
import { createTelegram, TELEGRAM_RATE } from "#shared/telegram/index.ts";
import { systemClock } from "#shared/time/index.ts";
import { createPolling } from "./polling.ts";
import { createHandleUpdate } from "./updates.ts";

// Shared first, then entities, then features: the order the layers depend on each other. The widget builds are
// made once on start (see buildWidgets).
export const createContainer = (config: Config, log: Log, db: Database, widgetBuilds: WidgetBuilds) =>
  createInjector()
    .provideValue("config", config)
    .provideValue("log", log)
    .provideValue("db", db)
    .provideValue("clock", systemClock)
    .provideValue("fetch", fetch)
    .provideValue("openSocket", openWebSocket)
    .provideValue("telegramOptions", config.telegram)
    .provideValue("rate", TELEGRAM_RATE)
    .provideValue("widgetBuilds", widgetBuilds)
    .provideFactory("limiter", createRateLimiter)
    .provideFactory("telegram", createTelegram)
    .provideFactory("binance", createBinance)
    .provideFactory("okx", createOkx)
    .provideFactory("coinGecko", createCoinGecko)
    .provideFactory("cbr", createCbr)
    .provideFactory("fxDal", createFxDal)
    .provideFactory("rates", createRates)
    .provideFactory("candleDal", createCandleDal)
    .provideFactory("candles", createCandles)
    .provideFactory("sources", createSources)
    .provideFactory("marketSizes", createMarketSizes)
    .provideFactory("market", createMarket)
    .provideFactory("widgetDal", createWidgetDal)
    .provideFactory("sendWidgetAction", createSendWidgetAction)
    .provideFactory("refreshWidgetsAction", createRefreshWidgetsAction)
    .provideFactory("answerWidgetQueryAction", createAnswerWidgetQueryAction)
    .provideFactory("handleUpdate", createHandleUpdate)
    .provideFactory("polling", createPolling);
export type Container = ReturnType<typeof createContainer>;
