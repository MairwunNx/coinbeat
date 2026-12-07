import type { ChatDal } from "#entities/chat/index.ts";
import type { Events } from "#entities/event/index.ts";
import type { Users } from "#entities/user/index.ts";
import type { WidgetDal } from "#entities/widget/index.ts";
import { createTranslator, LANGS } from "#shared/i18n/index.ts";
import type { ChatType, Telegram } from "#shared/telegram/index.ts";
import { LANGUAGE_CALLBACK, RESEND_WIDGET_CALLBACK } from "./keyboard.ts";

export type LanguageChoice = {
  readonly callbackId: string;
  readonly data: string; // `lang:ru`
  readonly userId: number;
  readonly chatId: number;
  readonly chatType: ChatType;
  readonly messageId: number | undefined;
  readonly lang: string; // the language the bot speaks in the chat now
};

const ADMINS = new Set(["creator", "administrator"]);

// A tap on a language button. In a private chat it is the user's language, in a group the chat's, which only its
// admins change. The message then says, in the new language, that it took. A sent widget keeps its language, so
// a chat that has one gets a button to send it again in the new language.
export const createChooseLanguageAction =
  (users: Users, chatDal: ChatDal, widgetDal: WidgetDal, events: Events, telegram: Telegram) =>
  async (choice: LanguageChoice): Promise<void> => {
    const { callbackId, userId, chatId, chatType, messageId } = choice;
    const chosen = choice.data.slice(LANGUAGE_CALLBACK.length);
    if (!LANGS.includes(chosen)) {
      await telegram.call("answerCallbackQuery", { callback_query_id: callbackId });
      return;
    }
    if (chatType === "private") await users.setLang(userId, chosen);
    else {
      const member = await telegram.call("getChatMember", { chat_id: chatId, user_id: userId });
      if (!ADMINS.has(member.status)) {
        const text = createTranslator(choice.lang)("language.adminsOnly");
        await telegram.call("answerCallbackQuery", { callback_query_id: callbackId, text, show_alert: true });
        return;
      }
      await chatDal.setLang(chatId, chatType, chosen);
    }
    events.record({ kind: "language", subject: chosen, userId, chatId });
    await telegram.call("answerCallbackQuery", { callback_query_id: callbackId });
    if (messageId === undefined) return;
    const t = createTranslator(chosen);
    const resend = (await widgetDal.lastInChat(chatId))
      ? [[{ text: t("language.resend"), callback_data: RESEND_WIDGET_CALLBACK }]]
      : [];
    await telegram.call("editMessageText", {
      chat_id: chatId,
      message_id: messageId,
      text: t("language.chosen"),
      reply_markup: { inline_keyboard: resend },
    });
  };
createChooseLanguageAction.inject = ["users", "chatDal", "widgetDal", "events", "telegram"] as const;
export type ChooseLanguage = ReturnType<typeof createChooseLanguageAction>;
