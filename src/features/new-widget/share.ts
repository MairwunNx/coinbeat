import { isFiat } from "#entities/fx/index.ts";
import type { Translate } from "#shared/i18n/index.ts";
import type { InlineKeyboardButton, InlineKeyboardMarkup } from "#shared/telegram/index.ts";

// The inline query that brings a widget back, in the words /new reads: `btc eth rub`, or pairs for a crypto quote,
// `eth/btc sol/btc`, since a bare BTC is a coin.
export const shareQuery = (coins: readonly string[], quote: string): string =>
  (isFiat(quote) ? [...coins, quote] : coins.map((coin) => `${coin}/${quote}`)).join(" ").toLowerCase();

// “Send to a chat…”: Telegram lets the user pick a person, a group, or a bot, then opens inline mode there with the
// widget's words typed in. Channels refuse widgets.
export const shareButton = (t: Translate, coins: readonly string[], quote: string): InlineKeyboardButton => ({
  text: t("share.button"),
  switch_inline_query_chosen_chat: {
    query: shareQuery(coins, quote),
    allow_user_chats: true,
    allow_bot_chats: true,
    allow_group_chats: true,
  },
});

export const shareKeyboard = (t: Translate, coins: readonly string[], quote: string): InlineKeyboardMarkup => ({
  inline_keyboard: [[shareButton(t, coins, quote)]],
});
