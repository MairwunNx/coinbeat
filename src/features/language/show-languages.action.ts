import { createTranslator } from "#shared/i18n/index.ts";
import type { Telegram } from "#shared/telegram/index.ts";
import { languageKeyboard } from "./keyboard.ts";

export type LanguagesRequest = { readonly chatId: number; readonly lang: string };

// /language: a button per language.
export const createShowLanguagesAction =
  (telegram: Telegram) =>
  async ({ chatId, lang }: LanguagesRequest): Promise<void> => {
    await telegram.call("sendMessage", {
      chat_id: chatId,
      text: createTranslator(lang)("language.choose"),
      reply_markup: languageKeyboard(lang),
    });
  };
createShowLanguagesAction.inject = ["telegram"] as const;
export type ShowLanguages = ReturnType<typeof createShowLanguagesAction>;
