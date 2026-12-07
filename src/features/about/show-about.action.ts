import { createTranslator } from "#shared/i18n/index.ts";
import type { Telegram } from "#shared/telegram/index.ts";

export type AboutRequest = { readonly chatId: number; readonly lang: string };

// /about: the version, the author, the data sources, and the source code.
export const createShowAboutAction =
  (telegram: Telegram, version: string) =>
  async ({ chatId, lang }: AboutRequest): Promise<void> => {
    await telegram.call("sendMessage", {
      chat_id: chatId,
      text: createTranslator(lang)("about.text", { version }),
      parse_mode: "HTML",
      link_preview_options: { is_disabled: true },
    });
  };
createShowAboutAction.inject = ["telegram", "version"] as const;
export type ShowAbout = ReturnType<typeof createShowAboutAction>;
