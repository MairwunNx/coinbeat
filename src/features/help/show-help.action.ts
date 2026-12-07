import { createTranslator } from "#shared/i18n/index.ts";
import type { Telegram } from "#shared/telegram/index.ts";

export type HelpRequest = { readonly chatId: number; readonly lang: string };

// /help: the wizard, the quick forms of /new, and what the widget does under a finger.
export const createShowHelpAction =
  (telegram: Telegram) =>
  async ({ chatId, lang }: HelpRequest): Promise<void> => {
    await telegram.call("sendMessage", {
      chat_id: chatId,
      text: createTranslator(lang)("help.text"),
      parse_mode: "HTML",
      link_preview_options: { is_disabled: true },
    });
  };
createShowHelpAction.inject = ["telegram"] as const;
export type ShowHelp = ReturnType<typeof createShowHelpAction>;
