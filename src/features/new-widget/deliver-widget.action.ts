import type { Events } from "#entities/event/index.ts";
import { NoMarketData } from "#entities/market/index.ts";
import { createTranslator } from "#shared/i18n/index.ts";
import { isWidgetNotAllowed, type Telegram } from "#shared/telegram/index.ts";
import type { createSendWidgetAction, SendWidgetInput } from "./send-widget.action.ts";

// How the user asked: the wizard, a quick form, a /start link, or the button after /language.
export type Via = "wizard" | "command" | "link" | "resend";

// Sends a widget the user asked for. A coin no exchange trades gets a reply in the user's language instead of an
// empty widget, and so does a Telegram that hasn't opened widgets to bots here yet. Every widget sent counts in the statistics by the way it was asked for. True when it went out.
export const createDeliverWidgetAction =
  (sendWidget: ReturnType<typeof createSendWidgetAction>, events: Events, telegram: Telegram) =>
  async (input: SendWidgetInput & { readonly userId: number }, via: Via): Promise<boolean> => {
    try {
      await sendWidget(input);
    } catch (error) {
      const t = createTranslator(input.lang);
      let text: string;
      if (error instanceof NoMarketData) text = t("new.noData", { symbol: error.symbol });
      else if (isWidgetNotAllowed(error)) text = t("new.notAllowed");
      else throw error;
      await telegram.call("sendMessage", { chat_id: input.chatId, text });
      return false;
    }
    const { chatId, userId, coins, quote, lang } = input;
    events.record({ kind: "widget", subject: via, userId, chatId, data: { coins: coins.join(","), quote, lang } });
    return true;
  };
createDeliverWidgetAction.inject = ["sendWidgetAction", "events", "telegram"] as const;
export type DeliverWidget = ReturnType<typeof createDeliverWidgetAction>;
