import type { Market } from "#entities/market/index.ts";
import { toPublicData, type WidgetConfig, type WidgetDal } from "#entities/widget/index.ts";
import type { Message, SendWidget, Telegram } from "#shared/telegram/index.ts";
import type { Clock } from "#shared/time/index.ts";

// Work on one config goes one after another, so two first sends at once don't make two shared widgets.
export const createWidgetTurns = () => {
  const queues = new Map<string, Promise<unknown>>();
  return <T>(key: string, work: () => Promise<T>): Promise<T> => {
    const turn = (queues.get(key) ?? Promise.resolve()).catch(() => {}).then(work);
    queues.set(key, turn);
    const forget = () => {
      if (queues.get(key) === turn) queues.delete(key);
    };
    turn.then(forget, forget);
    return turn;
  };
};
export type WidgetTurns = ReturnType<typeof createWidgetTurns>;

type Delivery = Omit<SendWidget, "html" | "public_data" | "allow_queries" | "is_shared">;

// Creates the shared widget of a config with sendWidget and registers it under its hash.
export const createSharedWidget =
  (widgetDal: WidgetDal, market: Market, telegram: Telegram, clock: Clock) =>
  async (config: WidgetConfig, html: string, hash: string, createdBy: number | undefined, delivery: Delivery) => {
    const publicData = toPublicData(await market.widgetInput(config.coins, config.quote), config.lang);
    const message: Message = await telegram.call("sendWidget", {
      ...delivery,
      html,
      public_data: publicData,
      allow_queries: true,
      is_shared: true,
    });
    const id = message.widget?.id;
    if (!id) throw new Error("sendWidget: the message carries no shared widget id");
    const { coins, quote, lang } = config;
    await widgetDal.create({ id, coins, quote, lang }, hash, createdBy, clock.now());
    return { id, message };
  };
