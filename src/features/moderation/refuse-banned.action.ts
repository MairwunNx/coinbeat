import type { Users } from "#entities/user/index.ts";
import { createTranslator } from "#shared/i18n/index.ts";
import type { Telegram } from "#shared/telegram/index.ts";

// Who asks for something: a command in `chatId`, or a button tap answered by `callbackId`.
export type Asker = {
  readonly userId: number;
  readonly chatId: number;
  readonly lang: string;
  readonly callbackId?: string | undefined;
};

// A banned user gets one answer to everything, in their language: access is restricted. Returns true when it
// refused, and then the update goes no further.
export const createRefuseBannedAction =
  (users: Users, telegram: Telegram) =>
  async ({ userId, chatId, lang, callbackId }: Asker): Promise<boolean> => {
    if (!(await users.state(userId)).banned) return false;
    const text = createTranslator(lang)("access.banned");
    if (callbackId)
      await telegram.call("answerCallbackQuery", { callback_query_id: callbackId, text, show_alert: true });
    else await telegram.call("sendMessage", { chat_id: chatId, text });
    return true;
  };
createRefuseBannedAction.inject = ["users", "telegram"] as const;
export type RefuseBanned = ReturnType<typeof createRefuseBannedAction>;
