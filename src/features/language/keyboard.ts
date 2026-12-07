import { createTranslator, LANGS } from "#shared/i18n/index.ts";
import type { InlineKeyboardButton, InlineKeyboardMarkup } from "#shared/telegram/index.ts";

export const LANGUAGE_CALLBACK = "lang:";
// The button under “Coinbeat speaks English now”: the new-widget feature sends the chat's last widget again.
export const RESEND_WIDGET_CALLBACK = "resend";
const PER_ROW = 3;

// Every language Coinbeat speaks, named in itself, three in a row. The current one carries a check mark.
export const languageKeyboard = (current: string): InlineKeyboardMarkup => {
  const buttons: InlineKeyboardButton[] = LANGS.map((lang) => ({
    text: `${lang === current ? "✓ " : ""}${createTranslator(lang)("language.label")}`,
    callback_data: `${LANGUAGE_CALLBACK}${lang}`,
  }));
  const rows: InlineKeyboardButton[][] = [];
  for (let start = 0; start < buttons.length; start += PER_ROW) rows.push(buttons.slice(start, start + PER_ROW));
  return { inline_keyboard: rows };
};
