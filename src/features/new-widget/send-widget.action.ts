import type { Market } from "#entities/market/index.ts";
import { configHash, type WidgetConfig, type WidgetDal } from "#entities/widget/index.ts";
import type { Language } from "#shared/i18n/index.ts";
import type { InlineKeyboardMarkup, Telegram } from "#shared/telegram/index.ts";
import type { Clock } from "#shared/time/index.ts";
import { createSharedWidget, type WidgetTurns } from "./shared-widget.ts";

// The widget's HTML per language, built once on start.
export type WidgetBuilds = ReadonlyMap<Language, string>;
export type SendWidgetInput = WidgetConfig & {
  readonly chatId: number;
  readonly userId?: number;
  readonly replyMarkup?: InlineKeyboardMarkup;
};
export type SentWidget = { readonly widgetId: string; readonly messageId: number };

export const buildOf = (widgetBuilds: WidgetBuilds, lang: Language): string => {
  const html = widgetBuilds.get(lang);
  if (!html) throw new Error(`No widget build for ${lang}`);
  return html;
};

// Sends a widget into a chat. The first send of a config creates a shared widget, every later one sends the same
// widget again: one widget_id and one edit for everybody who watches BTC and ETH in rubles in Russian.
export const createSendWidgetAction = (
  widgetDal: WidgetDal,
  market: Market,
  telegram: Telegram,
  widgetBuilds: WidgetBuilds,
  clock: Clock,
  widgetTurns: WidgetTurns,
) => {
  const create = createSharedWidget(widgetDal, market, telegram, clock);

  const send = async (input: SendWidgetInput, html: string, hash: string): Promise<SentWidget> => {
    const delivery = { chat_id: input.chatId, ...(input.replyMarkup && { reply_markup: input.replyMarkup }) };
    const known = await widgetDal.byHash(hash);
    const { id, message } = known
      ? { id: known.id, message: await telegram.call("sendSharedWidget", { ...delivery, widget_id: known.id }) }
      : await create(input, html, hash, input.userId, delivery);
    const sent = { widgetId: id, chatId: input.chatId, messageId: message.message_id, sentBy: input.userId };
    await widgetDal.recordSend({ ...sent, at: clock.now() });
    return { widgetId: id, messageId: message.message_id };
  };

  return (input: SendWidgetInput): Promise<SentWidget> => {
    const html = buildOf(widgetBuilds, input.lang);
    const hash = configHash(input, html);
    return widgetTurns(hash, () => send(input, html, hash));
  };
};
createSendWidgetAction.inject = ["widgetDal", "market", "telegram", "widgetBuilds", "clock", "widgetTurns"] as const;
