import type { WidgetDal } from "#entities/widget/index.ts";
import { toLanguage } from "#shared/i18n/index.ts";
import type { Telegram } from "#shared/telegram/index.ts";
import type { DeliverWidget } from "./deliver-widget.action.ts";

export type ResendTap = {
  readonly callbackId: string;
  readonly userId: number;
  readonly chatId: number;
  readonly lang: string;
};

// “Send the widget again” after /language: a sent widget keeps its language forever, so the chat's last widget
// comes once more, in the language the bot speaks now.
export const createResendWidgetAction =
  (widgetDal: WidgetDal, deliverWidget: DeliverWidget, telegram: Telegram) =>
  async ({ callbackId, userId, chatId, lang }: ResendTap): Promise<void> => {
    await telegram.call("answerCallbackQuery", { callback_query_id: callbackId });
    const last = await widgetDal.lastInChat(chatId);
    if (!last) return;
    await deliverWidget({ chatId, userId, coins: last.coins, quote: last.quote, lang: toLanguage(lang) }, "resend");
  };
createResendWidgetAction.inject = ["widgetDal", "deliverWidgetAction", "telegram"] as const;
export type ResendWidget = ReturnType<typeof createResendWidgetAction>;
