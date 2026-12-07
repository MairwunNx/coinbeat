import type { Market } from "#entities/market/index.ts";
import { configHash, toPublicData, type WidgetConfig, type WidgetDal } from "#entities/widget/index.ts";
import type { Language } from "#shared/i18n/index.ts";
import type { Message, Telegram } from "#shared/telegram/index.ts";
import type { Clock } from "#shared/time/index.ts";

// The widget's HTML per language, built once on start.
export type WidgetBuilds = ReadonlyMap<Language, string>;
export type SendWidgetInput = WidgetConfig & { readonly chatId: number; readonly userId?: number };
export type SentWidget = { readonly widgetId: string; readonly messageId: number };

// Sends a widget into a chat. The first send of a config creates a shared widget, every later one sends the same
// widget again: one widget_id and one edit for everybody who watches BTC and ETH in rubles in Russian.
export const createSendWidgetAction = (
  widgetDal: WidgetDal,
  market: Market,
  telegram: Telegram,
  widgetBuilds: WidgetBuilds,
  clock: Clock,
) => {
  // Sends of one config go one after another, so two first sends at once don't make two shared widgets.
  const queues = new Map<string, Promise<unknown>>();
  const inTurn = <T>(key: string, work: () => Promise<T>): Promise<T> => {
    const turn = (queues.get(key) ?? Promise.resolve()).catch(() => {}).then(work);
    queues.set(key, turn);
    const forget = () => {
      if (queues.get(key) === turn) queues.delete(key);
    };
    turn.then(forget, forget);
    return turn;
  };

  const record = async (widgetId: string, input: SendWidgetInput, message: Message): Promise<SentWidget> => {
    const at = clock.now();
    await widgetDal.recordSend({
      widgetId,
      chatId: input.chatId,
      messageId: message.message_id,
      sentBy: input.userId,
      at,
    });
    return { widgetId, messageId: message.message_id };
  };

  const send = async (input: SendWidgetInput, html: string, hash: string): Promise<SentWidget> => {
    const known = await widgetDal.byHash(hash);
    if (known) {
      const message = await telegram.call("sendSharedWidget", { chat_id: input.chatId, widget_id: known.id });
      return record(known.id, input, message);
    }
    const publicData = toPublicData(await market.widgetInput(input.coins, input.quote), input.lang);
    const message = await telegram.call("sendWidget", {
      chat_id: input.chatId,
      html,
      public_data: publicData,
      allow_queries: true,
      is_shared: true,
    });
    const id = message.widget?.id;
    if (!id) throw new Error("sendWidget: the message carries no shared widget id");
    const { coins, quote, lang } = input;
    await widgetDal.create({ id, coins, quote, lang }, hash, input.userId, clock.now());
    return record(id, input, message);
  };

  return (input: SendWidgetInput): Promise<SentWidget> => {
    const html = widgetBuilds.get(input.lang);
    if (!html) throw new Error(`No widget build for ${input.lang}`);
    const hash = configHash(input, html);
    return inTurn(hash, () => send(input, html, hash));
  };
};
createSendWidgetAction.inject = ["widgetDal", "market", "telegram", "widgetBuilds", "clock"] as const;
