import { createTranslator } from "#shared/i18n/index.ts";
import type { Telegram } from "#shared/telegram/index.ts";

// The callback of the “Create a widget” button: the /new wizard answers it.
export const NEW_WIDGET_CALLBACK = "new";

export type Greeting = { readonly chatId: number; readonly lang: string };

// /start: what Coinbeat does and how to begin, with a button that starts the /new wizard.
export const createGreetAction =
  (telegram: Telegram) =>
  async ({ chatId, lang }: Greeting): Promise<void> => {
    const t = createTranslator(lang);
    await telegram.call("sendMessage", {
      chat_id: chatId,
      text: t("start.text"),
      parse_mode: "HTML",
      reply_markup: { inline_keyboard: [[{ text: t("start.button"), callback_data: NEW_WIDGET_CALLBACK }]] },
    });
  };
createGreetAction.inject = ["telegram"] as const;
export type Greet = ReturnType<typeof createGreetAction>;
