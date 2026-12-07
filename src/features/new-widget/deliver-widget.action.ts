import type { Events } from "#entities/event/index.ts";
import { NoMarketData } from "#entities/market/index.ts";
import { createTranslator } from "#shared/i18n/index.ts";
import { isMissingRights, isWidgetNotAllowed, type Me, type Telegram } from "#shared/telegram/index.ts";
import type { createSendWidgetAction, SendWidgetInput } from "./send-widget.action.ts";
import { shareKeyboard } from "./share.ts";

// How the user asked: the wizard, a quick form, a /start link, the button after /language, or inline mode.
export type Via = "wizard" | "command" | "link" | "resend" | "inline";

// Sends a widget the user asked for, with a button to send it on to another chat when inline mode is on. A coin no
// exchange trades gets a reply in the user's language instead of an empty widget, and so do a Telegram that hasn't
// opened widgets to bots here yet and a group that doesn't let the bot send them. Every widget sent counts in the
// statistics by the way it was asked for. True when it went out.
export const createDeliverWidgetAction =
  (sendWidget: ReturnType<typeof createSendWidgetAction>, events: Events, telegram: Telegram, me: Me) =>
  async (input: SendWidgetInput & { readonly userId: number }, via: Via): Promise<boolean> => {
    const t = createTranslator(input.lang);
    const { chatId, userId, coins, quote, lang } = input;
    try {
      const share = (await me()).supports_inline_queries ? shareKeyboard(t, coins, quote) : undefined;
      await sendWidget({ ...input, ...(share && { replyMarkup: share }) });
    } catch (error) {
      let text: string;
      if (error instanceof NoMarketData) text = t("new.noData", { symbol: error.symbol });
      else if (isWidgetNotAllowed(error)) text = t("new.notAllowed");
      else if (isMissingRights(error)) text = t("new.noRights");
      else throw error;
      await telegram.call("sendMessage", { chat_id: chatId, text });
      return false;
    }
    events.record({ kind: "widget", subject: via, userId, chatId, data: { coins: coins.join(","), quote, lang } });
    return true;
  };
createDeliverWidgetAction.inject = ["sendWidgetAction", "events", "telegram", "me"] as const;
export type DeliverWidget = ReturnType<typeof createDeliverWidgetAction>;
