import { createChatDal } from "#entities/chat/index.ts";
import { createEventDal, createEvents } from "#entities/event/index.ts";
import { createUserDal, createUsers } from "#entities/user/index.ts";
import { createShowAboutAction } from "#features/about/index.ts";
import { createShowHelpAction } from "#features/help/index.ts";
import { createChooseLanguageAction, createShowLanguagesAction } from "#features/language/index.ts";
import {
  createBanUserAction,
  createRefuseBannedAction,
  createTrackMembershipAction,
  createUnbanUserAction,
} from "#features/moderation/index.ts";
import { createGreetAction } from "#features/start/index.ts";
import { createShowStatsAction, createStatsQueries } from "#features/stats/index.ts";
import type { AnyWidgetQuery } from "#features/widget-query/index.ts";
import { migrate, openTestDatabase } from "#shared/db/index.ts";
import { createLog } from "#shared/log/index.ts";
import { createFakeTelegram, type Method, type Update, type User } from "#shared/telegram/index.ts";
import { createFakeClock } from "#shared/time/index.ts";
import { createRunCallback, createRunCommand } from "../commands.ts";
import { MIGRATIONS } from "../migrations/index.ts";
import { createHandleUpdate } from "../updates.ts";

export const ADMIN = 362695653;

// The bot as the container wires it, on a migrated database and a fake Telegram. `fail` makes a method throw.
export const openBot = async (fail: Partial<Record<Method, () => never>> = {}) => {
  const db = await openTestDatabase("sqlite://:memory:");
  await migrate(db, MIGRATIONS);
  const clock = createFakeClock(Date.parse("2026-12-07T12:00:00Z"));
  const { telegram, calls } = createFakeTelegram({
    getMe: () => ({ id: 1, is_bot: true, first_name: "Coinbeat", username: "CoinbeatBot" }),
    getChatMember: () => ({ status: "member" }),
    answerCallbackQuery: () => true,
    editMessageText: () => true,
    ...fail,
  });
  const users = createUsers(createUserDal(db), clock);
  const chatDal = createChatDal(db);
  const events = createEvents(createEventDal(db), clock);
  const refuseBanned = createRefuseBannedAction(users, telegram);
  const runCommand = createRunCommand(
    createGreetAction(telegram),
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
    createChooseLanguageAction(users, chatDal, events, telegram),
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
    runCommand,
    runCallback,
    createTrackMembershipAction(users, chatDal, events, clock),
    users,
    chatDal,
    events,
    telegram,
    log,
  );
  return { db, handle, calls, users, events, answered, lines };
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

export const tap = (from: User, data: string): Update => ({
  update_id: nextId++,
  callback_query: {
    id: `cb${nextId}`,
    from,
    chat_instance: "c",
    data,
    message: { message_id: 50, date: 0, chat: { id: from.id, type: "private" } },
  },
});
