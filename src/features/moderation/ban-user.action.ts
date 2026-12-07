import type { Events } from "#entities/event/index.ts";
import type { Users } from "#entities/user/index.ts";
import { createTranslator } from "#shared/i18n/index.ts";
import type { Telegram } from "#shared/telegram/index.ts";
import { parseTarget } from "./target.ts";

export type ModerationRequest = {
  readonly adminId: number;
  readonly chatId: number;
  readonly lang: string;
  readonly args: string;
};

// /ban <id> [reason] and /unban <id>, for the admins in TELEGRAM_ADMIN_IDS. To everybody else the commands don't
// exist: the action returns false and says nothing.
const moderate =
  (banning: boolean, users: Users, events: Events, telegram: Telegram, adminIds: readonly number[]) =>
  async ({ adminId, chatId, lang, args }: ModerationRequest): Promise<boolean> => {
    if (!adminIds.includes(adminId)) return false;
    const t = createTranslator(lang);
    const target = parseTarget(args);
    const reply = (text: string) => telegram.call("sendMessage", { chat_id: chatId, text, parse_mode: "HTML" });
    if (!target || (!banning && target.reason)) {
      await reply(t(banning ? "moderation.banUsage" : "moderation.unbanUsage"));
      return true;
    }
    if (banning) await users.ban(target.id, target.reason);
    else await users.unban(target.id);
    events.record({ kind: banning ? "ban" : "unban", userId: target.id, chatId });
    await reply(t(banning ? "moderation.banned" : "moderation.unbanned", { id: String(target.id) }));
    return true;
  };

export const createBanUserAction = (users: Users, events: Events, telegram: Telegram, adminIds: readonly number[]) =>
  moderate(true, users, events, telegram, adminIds);
createBanUserAction.inject = ["users", "events", "telegram", "adminIds"] as const;
export const createUnbanUserAction = (users: Users, events: Events, telegram: Telegram, adminIds: readonly number[]) =>
  moderate(false, users, events, telegram, adminIds);
createUnbanUserAction.inject = ["users", "events", "telegram", "adminIds"] as const;
export type Moderate = ReturnType<typeof createBanUserAction>;
