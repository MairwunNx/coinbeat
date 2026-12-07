import { createInjector } from "typed-inject";
import { createChatDal } from "#entities/chat/index.ts";
import { createEventDal, createEvents } from "#entities/event/index.ts";
import { createFxDal, createRates } from "#entities/fx/index.ts";
import {
  createCandleDal,
  createCandles,
  createMarket,
  createMarketSizes,
  createSources,
} from "#entities/market/index.ts";
import { createUserDal, createUsers } from "#entities/user/index.ts";
import { createWidgetDal } from "#entities/widget/index.ts";
import { createShowAboutAction } from "#features/about/index.ts";
import { createShowHelpAction } from "#features/help/index.ts";
import { createChooseLanguageAction, createShowLanguagesAction } from "#features/language/index.ts";
import {
  createBanUserAction,
  createRefuseBannedAction,
  createTrackMembershipAction,
  createUnbanUserAction,
} from "#features/moderation/index.ts";
import {
  createAnswerInlineQueryAction,
  createDeliverWidgetAction,
  createNewWidgetAction,
  createPrepareWidgetAction,
  createRecordInlineSendAction,
  createResendWidgetAction,
  createSendWidgetAction,
  createStartWizardAction,
  createTapWizardAction,
  createTypeTickerAction,
  createWidgetTurns,
  createWizards,
  type WidgetBuilds,
} from "#features/new-widget/index.ts";
import { createGreetAction } from "#features/start/index.ts";
import { createShowStatsAction, createStatsQueries } from "#features/stats/index.ts";
import { createAnswerWidgetQueryAction } from "#features/widget-query/index.ts";
import { createRefreshWidgetsAction } from "#features/widget-refresh/index.ts";
import type { Config } from "#shared/config/index.ts";
import type { Database } from "#shared/db/index.ts";
import type { Log } from "#shared/log/index.ts";
import { createBinance, createCbr, createCoinGecko, createOkx } from "#shared/providers/index.ts";
import { createKeyedLimiter, createRateLimiter } from "#shared/rate-limit/index.ts";
import { openWebSocket } from "#shared/socket/index.ts";
import { createMe, createTelegram, GROUP_RATE, TELEGRAM_RATE } from "#shared/telegram/index.ts";
import { systemClock } from "#shared/time/index.ts";
import { createRunCallback, createRunCommand, createRunMessage } from "./commands.ts";
import { createPolling } from "./polling.ts";
import { createHandleUpdate } from "./updates.ts";

// Shared first, then entities, then features: the order the layers depend on each other.
const provideBelow = (config: Config, log: Log, db: Database) =>
  createInjector()
    .provideValue("config", config)
    .provideValue("log", log)
    .provideValue("db", db)
    .provideValue("clock", systemClock)
    .provideValue("fetch", fetch)
    .provideValue("openSocket", openWebSocket)
    .provideValue("telegramOptions", config.telegram)
    .provideValue("rate", TELEGRAM_RATE)
    .provideFactory("limiter", createRateLimiter)
    .provideFactory("groupLimiter", () => createKeyedLimiter(GROUP_RATE, systemClock))
    .provideFactory("telegram", createTelegram)
    .provideFactory("me", createMe)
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
    .provideFactory("userDal", createUserDal)
    .provideFactory("users", createUsers)
    .provideFactory("chatDal", createChatDal)
    .provideFactory("eventDal", createEventDal)
    .provideFactory("events", createEvents);

// typed-inject's types give out past about fifty tokens in one chain, so the features start a fresh injector from
// the values of the layers below that they use. The widget builds are made once on start (see buildWidgets).
export const createContainer = (config: Config, log: Log, db: Database, widgetBuilds: WidgetBuilds) => {
  const below = provideBelow(config, log, db);
  return createInjector()
    .provideValue("version", config.version)
    .provideValue("adminIds", config.adminIds)
    .provideValue("log", log)
    .provideValue("db", db)
    .provideValue("clock", below.resolve("clock"))
    .provideValue("widgetBuilds", widgetBuilds)
    .provideValue("telegram", below.resolve("telegram"))
    .provideValue("me", below.resolve("me"))
    .provideValue("binance", below.resolve("binance"))
    .provideValue("okx", below.resolve("okx"))
    .provideValue("market", below.resolve("market"))
    .provideValue("widgetDal", below.resolve("widgetDal"))
    .provideValue("users", below.resolve("users"))
    .provideValue("chatDal", below.resolve("chatDal"))
    .provideValue("events", below.resolve("events"))
    .provideFactory("widgetTurns", createWidgetTurns)
    .provideFactory("sendWidgetAction", createSendWidgetAction)
    .provideFactory("prepareWidgetAction", createPrepareWidgetAction)
    .provideFactory("answerInlineQueryAction", createAnswerInlineQueryAction)
    .provideFactory("recordInlineSendAction", createRecordInlineSendAction)
    .provideFactory("deliverWidgetAction", createDeliverWidgetAction)
    .provideFactory("newWidgetWizards", createWizards)
    .provideFactory("startWizardAction", createStartWizardAction)
    .provideFactory("newWidgetAction", createNewWidgetAction)
    .provideFactory("tapWizardAction", createTapWizardAction)
    .provideFactory("typeTickerAction", createTypeTickerAction)
    .provideFactory("resendWidgetAction", createResendWidgetAction)
    .provideFactory("refreshWidgetsAction", createRefreshWidgetsAction)
    .provideFactory("answerWidgetQueryAction", createAnswerWidgetQueryAction)
    .provideFactory("greetAction", createGreetAction)
    .provideFactory("showHelpAction", createShowHelpAction)
    .provideFactory("showAboutAction", createShowAboutAction)
    .provideFactory("showLanguagesAction", createShowLanguagesAction)
    .provideFactory("chooseLanguageAction", createChooseLanguageAction)
    .provideFactory("statsQueries", createStatsQueries)
    .provideFactory("showStatsAction", createShowStatsAction)
    .provideFactory("banUserAction", createBanUserAction)
    .provideFactory("unbanUserAction", createUnbanUserAction)
    .provideFactory("refuseBannedAction", createRefuseBannedAction)
    .provideFactory("trackMembershipAction", createTrackMembershipAction)
    .provideFactory("runCommand", createRunCommand)
    .provideFactory("runMessage", createRunMessage)
    .provideFactory("runCallback", createRunCallback)
    .provideFactory("handleUpdate", createHandleUpdate)
    .provideFactory("polling", createPolling);
};
export type Container = ReturnType<typeof createContainer>;
