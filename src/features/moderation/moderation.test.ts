import { afterEach, beforeEach, expect, test } from "bun:test";
import { CHAT_TABLES, createChatDal } from "#entities/chat/index.ts";
import type { Events } from "#entities/event/index.ts";
import { createUserDal, createUsers, openUserDatabase } from "#entities/user/index.ts";
import { createFakeTelegram, type User } from "#shared/telegram/index.ts";
import { createFakeClock } from "#shared/time/index.ts";
import { createBanUserAction, createUnbanUserAction } from "./ban-user.action.ts";
import { createRefuseBannedAction } from "./refuse-banned.action.ts";
import { parseTarget } from "./target.ts";
import { createTrackMembershipAction } from "./track-membership.action.ts";

const ADMIN = 362695653;

let db: Awaited<ReturnType<typeof openUserDatabase>>;
beforeEach(async () => {
  db = await openUserDatabase("sqlite://:memory:");
  for (const table of CHAT_TABLES) await db.sql.unsafe(table);
});
afterEach(() => db.close());

const setup = () => {
  const clock = createFakeClock(1000);
  const userDal = createUserDal(db);
  const users = createUsers(userDal, clock);
  const recorded: string[] = [];
  const events = { record: ({ kind }: { kind: string }) => void recorded.push(kind) } as unknown as Events;
  const { telegram, calls } = createFakeTelegram();
  return {
    userDal,
    calls,
    recorded,
    ban: createBanUserAction(users, events, telegram, [ADMIN]),
    unban: createUnbanUserAction(users, events, telegram, [ADMIN]),
    refuse: createRefuseBannedAction(users, telegram),
    track: createTrackMembershipAction(users, createChatDal(db), events, clock),
  };
};

const texts = (calls: { params: Record<string, unknown> }[]) => calls.map((call) => call.params["text"]);

test.each([
  ["42", { id: 42, reason: null }],
  ["42 spam and flood ", { id: 42, reason: "spam and flood" }],
  ["42\nreason", { id: 42, reason: "reason" }],
  ["", undefined],
  ["bob", undefined],
  ["0", undefined],
  ["-5", undefined],
  ["99999999999999999", undefined],
])("%p names the target %p", (args, target) => {
  expect(parseTarget(args)).toEqual(target);
});

test("for anybody but an admin /ban and /unban don't exist", async () => {
  const { ban, unban, calls } = setup();
  expect(await ban({ adminId: 7, chatId: 7, lang: "en", args: "8" })).toBe(false);
  expect(await unban({ adminId: 7, chatId: 7, lang: "en", args: "8" })).toBe(false);
  expect(calls).toEqual([]);
});

test("a banned user hears “restricted” to every command and tap until the unban", async () => {
  const { ban, unban, refuse, calls, userDal, recorded } = setup();
  expect(await refuse({ userId: 8, chatId: 8, lang: "ru" })).toBe(false);

  await ban({ adminId: ADMIN, chatId: ADMIN, lang: "ru", args: "8 spam" });
  expect(await userDal.find(8)).toMatchObject({ bannedAt: 1000, banReason: "spam" });
  expect(await refuse({ userId: 8, chatId: 8, lang: "ru" })).toBe(true);
  expect(await refuse({ userId: 8, chatId: 8, lang: "en", callbackId: "q" })).toBe(true);
  expect(calls.slice(1).map((call) => [call.method, call.params["text"]])).toEqual([
    ["sendMessage", "Доступ к Coinbeat для вас ограничен"],
    ["answerCallbackQuery", "Access to Coinbeat is restricted for you"],
  ]);

  await unban({ adminId: ADMIN, chatId: ADMIN, lang: "en", args: "8" });
  expect(await refuse({ userId: 8, chatId: 8, lang: "ru" })).toBe(false);
  expect(texts(calls)).toContain("User <code>8</code> is unbanned");
  expect(recorded).toEqual(["ban", "unban"]);
});

test.each([
  ["/ban", "", "Send <code>/ban user_id reason</code>, the reason is optional"],
  ["/ban", "bob", "Send <code>/ban user_id reason</code>, the reason is optional"],
  ["/unban", "8 why", "Send <code>/unban user_id</code>"],
])("%s %p shows the usage", async (command, args, usage) => {
  const { ban, unban, calls } = setup();
  await (command === "/ban" ? ban : unban)({ adminId: ADMIN, chatId: ADMIN, lang: "en", args });
  expect(texts(calls)).toEqual([usage]);
});

const user: User = { id: 8, is_bot: false, first_name: "A" };
const bot: User = { id: 1, is_bot: true, first_name: "Coinbeat" };
const change = (chat: { id: number; type: "private" | "group" }, status: "kicked" | "member" | "left") => ({
  chat,
  from: user,
  date: 0,
  old_chat_member: { status: "member" as const, user: bot },
  new_chat_member: { status, user: bot },
});

test("blocking the bot in a private chat marks the user, unblocking clears it", async () => {
  const { track, userDal, recorded } = setup();
  await track(change({ id: 8, type: "private" }, "kicked"));
  expect(await userDal.find(8)).toMatchObject({ blockedAt: 1000 });
  await track(change({ id: 8, type: "private" }, "member"));
  expect(await userDal.find(8)).toMatchObject({ blockedAt: null });
  expect(recorded).toEqual(["blocked", "unblocked"]);
});

test("joining and leaving a group goes to the chat", async () => {
  const { track, recorded } = setup();
  await track(change({ id: -100, type: "group" }, "member"));
  await track(change({ id: -100, type: "group" }, "left"));
  const [row] = await db.sql`SELECT type, joined_at, left_at FROM chats`;
  expect({ ...row, joined_at: Number(row.joined_at), left_at: Number(row.left_at) }).toEqual({
    type: "group",
    joined_at: 1000,
    left_at: 1000,
  });
  expect(recorded).toEqual(["joined", "left"]);
});
