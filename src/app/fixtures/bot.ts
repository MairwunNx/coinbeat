import { createChatDal } from "#entities/chat/index.ts";
import { createEventDal, createEvents } from "#entities/event/index.ts";
import { type Market, NoMarketData } from "#entities/market/index.ts";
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
} from "#features/new-widget/index.ts";
import { createGreetAction } from "#features/start/index.ts";
import { createShowStatsAction, createStatsQueries } from "#features/stats/index.ts";
import type { AnyWidgetQuery } from "#features/widget-query/index.ts";
import type { WidgetInput } from "#shared/codec/index.ts";
import { migrate, openTestDatabase } from "#shared/db/index.ts";
import { createLog } from "#shared/log/index.ts";
import { createFakeTelegram, createMe, type Method, type Update, type User } from "#shared/telegram/index.ts";
import { createFakeClock } from "#shared/time/index.ts";
import { createRunCallback, createRunCommand, createRunMessage } from "../commands.ts";
import { MIGRATIONS } from "../migrations/index.ts";
import { createHandleUpdate } from "../updates.ts";

export const ADMIN = 362695653;

// Coins the fake market trades: anything else has no market.
const TRADED = new Set(["BTC", "ETH", "GRAM", "USDT", "SOL", "PEPE", "DOGE"]);
const market = {
  find: async (symbol: string) => (TRADED.has(symbol) ? { symbol } : undefined),
  widgetInput: async (symbols: readonly string[], quote: string): Promise<WidgetInput> => {
    const unknown = symbols.find((symbol) => !TRADED.has(symbol));
    if (unknown) throw new NoMarketData(unknown);
    const coins = symbols.map((symbol) => ({ symbol, price: 2, change: 0, marketCap: 0, volume: 0, series: [1, 2] }));
    return { time: 1, quote, crypto: false, coins };
  },
} as unknown as Market;
const BUILDS = new Map([
  ["en", "<b>en</b>"],
  ["ru", "<b>ru</b>"],
] as const);

// The bot as the container wires it, on a migrated database and a fake Telegram. `fail` makes a method throw.
export const openBot = async (fail: Partial<Record<Method, () => never>> = {}) => {
  const db = await openTestDatabase("sqlite://:memory:");
  await migrate(db, MIGRATIONS);
  const clock = createFakeClock(Date.parse("2026-12-07T12:00:00Z"));
  let widgets = 0;
  const { telegram, calls } = createFakeTelegram({
    getMe: () => ({ id: 1, is_bot: true, first_name: "Coinbeat", username: "CoinbeatBot" }),
    getChatMember: () => ({ status: "member" }),
    answerCallbackQuery: () => true,
    editMessageText: () => true,
    sendWidget: (params) => ({
      message_id: 900 + ++widgets,
      date: 0,
      chat: { id: params["chat_id"] },
      widget: { id: `w${widgets}` },
    }),
    ...fail,
  });
  const users = createUsers(createUserDal(db), clock);
  const chatDal = createChatDal(db);
  const events = createEvents(createEventDal(db), clock);
  const refuseBanned = createRefuseBannedAction(users, telegram);
  const widgetDal = createWidgetDal(db);
  const me = createMe(telegram);
  const turns = createWidgetTurns();
  const sendWidget = createSendWidgetAction(widgetDal, market, telegram, BUILDS, clock, turns);
  const prepareWidget = createPrepareWidgetAction(widgetDal, market, telegram, BUILDS, clock, turns);
  const deliver = createDeliverWidgetAction(sendWidget, events, telegram, me);
  const wizards = createWizards(clock);
  const startWizard = createStartWizardAction(wizards, telegram);
  const runCommand = createRunCommand(
    createGreetAction(telegram),
    createNewWidgetAction(startWizard, deliver, telegram),
    createShowHelpAction(telegram),
    createShowAboutAction(telegram, "0.1.0"),
    createShowLanguagesAction(telegram),
    createShowStatsAction(createStatsQueries(db), telegram, clock, [ADMIN], "0.1.0"),
    createBanUserAction(users, events, telegram, [ADMIN]),
    createUnbanUserAction(users, events, telegram, [ADMIN]),
    refuseBanned,
    events,
  );
  const runCallback = createRunCallback(
    createChooseLanguageAction(users, chatDal, widgetDal, events, telegram),
    startWizard,
    createTapWizardAction(wizards, deliver, telegram, me),
    createResendWidgetAction(widgetDal, deliver, telegram),
    refuseBanned,
    telegram,
  );
  const answered: string[] = [];
  const answerWidgetQuery = async (query: AnyWidgetQuery) => {
    answered.push(query.id);
    if (query.id === "q2") throw new Error("answerWidgetQuery: 400 query is too old");
  };
  const lines: string[] = [];
  const log = createLog("info", (line) => lines.push(line));
  const handle = createHandleUpdate(
    answerWidgetQuery,
    createAnswerInlineQueryAction(prepareWidget, users, telegram, clock),
    createRecordInlineSendAction(widgetDal, events, clock),
    createRunMessage(runCommand, createTypeTickerAction(wizards, market, telegram, me)),
    runCallback,
    createTrackMembershipAction(users, chatDal, events, clock),
    users,
    chatDal,
    events,
    me,
    log,
  );
  return { db, handle, calls, users, events, answered, lines, clock };
};

let nextId = 1;
export const person = (id: number, language_code = "en"): User => ({
  id,
  is_bot: false,
  first_name: "A",
  language_code,
});

export const say = (from: User, text: string, chat = { id: from.id, type: "private" as const }): Update => ({
  update_id: nextId++,
  message: { message_id: nextId, date: 0, chat, from, text },
});

export const tap = (from: User, data: string, messageId = 50): Update => ({
  update_id: nextId++,
  callback_query: {
    id: `cb${nextId}`,
    from,
    chat_instance: "c",
    data,
    message: { message_id: messageId, date: 0, chat: { id: from.id, type: "private" } },
  },
});
