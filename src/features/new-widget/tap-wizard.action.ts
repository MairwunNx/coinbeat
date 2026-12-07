import { FIAT } from "#entities/fx/index.ts";
import { isCryptoQuote } from "#entities/market/index.ts";
import { MAX_COINS } from "#shared/codec/index.ts";
import { createTranslator, toLanguage } from "#shared/i18n/index.ts";
import type { Me, Telegram } from "#shared/telegram/index.ts";
import type { DeliverWidget } from "./deliver-widget.action.ts";
import { COIN_TAP, QUOTE_TAP, type Screen, screenOf, WIZARD_CALLBACK } from "./keyboard.ts";
import type { Wizard, Wizards } from "./wizards.ts";

export type WizardTap = {
  readonly callbackId: string;
  readonly data: string; // `nw:c:BTC`
  readonly userId: number;
  readonly chatId: number;
  readonly messageId: number | undefined;
  readonly lang: string;
};

const isQuote = (code: string) => (FIAT as readonly string[]).includes(code) || isCryptoQuote(code);

// What a tap does to the wizard: a new state, or an alert that leaves it as it was.
const step = (wizard: Wizard, tap: string): Wizard | "full" | "empty" => {
  if (tap.startsWith(COIN_TAP)) {
    const symbol = tap.slice(COIN_TAP.length);
    if (wizard.coins.includes(symbol)) return { ...wizard, coins: wizard.coins.filter((coin) => coin !== symbol) };
    return wizard.coins.length >= MAX_COINS ? "full" : { ...wizard, coins: [...wizard.coins, symbol] };
  }
  if (tap.startsWith(QUOTE_TAP)) {
    const quote = tap.slice(QUOTE_TAP.length);
    return isQuote(quote) ? { ...wizard, quote } : wizard;
  }
  if (tap === "next") return wizard.coins.length > 0 ? { ...wizard, step: "quote" } : "empty";
  if (tap === "back") return { ...wizard, step: "coins" };
  return wizard;
};

// A tap on a wizard button: toggle a coin, move between the screens, pick the currency, send. Send closes the
// wizard with what it sent, unless a coin has no market: then the wizard stays for another try.
export const createTapWizardAction =
  (wizards: Wizards, deliverWidget: DeliverWidget, telegram: Telegram, me: Me) =>
  async ({ callbackId, data, userId, chatId, messageId, lang }: WizardTap): Promise<void> => {
    const t = createTranslator(lang);
    const answer = (text?: string) =>
      telegram.call("answerCallbackQuery", { callback_query_id: callbackId, ...(text && { text, show_alert: true }) });
    const wizard = messageId === undefined ? undefined : wizards.get(chatId, messageId);
    if (!wizard || messageId === undefined) return void (await answer(t("wizard.expired")));
    const show = (screen: Screen) =>
      telegram.call("editMessageText", { chat_id: chatId, message_id: messageId, ...screen });
    const tap = data.slice(WIZARD_CALLBACK.length);

    if (tap === "send") {
      const coins = wizard.coins.filter((coin) => coin !== wizard.quote);
      if (coins.length === 0) return void (await answer(t("wizard.empty")));
      await answer();
      const { quote } = wizard;
      if (!(await deliverWidget({ chatId, userId, coins, quote, lang: toLanguage(lang) }, "wizard"))) return;
      wizards.close(chatId, messageId);
      await show({
        text: t("wizard.sent", { coins, quote }),
        parse_mode: "HTML",
        reply_markup: { inline_keyboard: [] },
      });
      return;
    }
    const next = step(wizard, tap);
    if (next === "full" || next === "empty")
      return void (await answer(t(next === "full" ? "new.tooMany" : "wizard.empty")));
    await answer();
    if (next === wizard) return;
    wizards.open(chatId, messageId, next);
    await show(screenOf(next, t, Boolean((await me()).supports_inline_queries)));
  };
createTapWizardAction.inject = ["newWidgetWizards", "deliverWidgetAction", "telegram", "me"] as const;
export type TapWizard = ReturnType<typeof createTapWizardAction>;
