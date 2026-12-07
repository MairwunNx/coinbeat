import type { Market } from "#entities/market/index.ts";
import { normalizeSymbol } from "#entities/market/index.ts";
import { MAX_COINS } from "#shared/codec/index.ts";
import { createTranslator } from "#shared/i18n/index.ts";
import type { Telegram } from "#shared/telegram/index.ts";
import { screenOf } from "./keyboard.ts";
import type { Wizards } from "./wizards.ts";

export type TypedText = { readonly chatId: number; readonly text: string; readonly lang: string };

// A ticker typed while a wizard is open, `pepe` or `pepe wif`: each coin an exchange trades joins the chat's newest
// wizard, the others get a reply. False when no wizard is open or the text holds anything but tickers: then the
// text isn't for the wizard.
export const createTypeTickerAction =
  (wizards: Wizards, market: Market, telegram: Telegram) =>
  async ({ chatId, text, lang }: TypedText): Promise<boolean> => {
    const open = wizards.newest(chatId);
    const symbols = text
      .split(/[\s,]+/)
      .filter(Boolean)
      .map(normalizeSymbol);
    if (!open || symbols.length === 0 || symbols.length > MAX_COINS) return false;
    const t = createTranslator(lang);
    const reply = (text: string) => telegram.call("sendMessage", { chat_id: chatId, text });
    let { coins } = open.wizard;
    for (const symbol of symbols) {
      if (!symbol) return false;
      if (coins.includes(symbol)) continue;
      if (coins.length >= MAX_COINS) {
        await reply(t("new.tooMany"));
        break;
      }
      if (await market.find(symbol)) coins = [...coins, symbol];
      else await reply(t("new.noData", { symbol }));
    }
    if (coins === open.wizard.coins) return true;
    const wizard = { ...open.wizard, coins };
    wizards.open(chatId, open.messageId, wizard);
    await telegram.call("editMessageText", { chat_id: chatId, message_id: open.messageId, ...screenOf(wizard, t) });
    return true;
  };
createTypeTickerAction.inject = ["newWidgetWizards", "market", "telegram"] as const;
export type TypeTicker = ReturnType<typeof createTypeTickerAction>;
