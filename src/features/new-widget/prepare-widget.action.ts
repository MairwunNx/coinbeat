import type { Market } from "#entities/market/index.ts";
import { configHash, type WidgetConfig, type WidgetDal } from "#entities/widget/index.ts";
import type { Telegram } from "#shared/telegram/index.ts";
import type { Clock } from "#shared/time/index.ts";
import { buildOf, type WidgetBuilds } from "./send-widget.action.ts";
import { createSharedWidget, type WidgetTurns } from "./shared-widget.ts";

// The shared widget of a config, for an inline result: a result can only name a widget that exists, because the bot
// never sees the messages users send through it. With `createIn` a missing widget is made in that private chat,
// silently, and its message deleted at once: a shared widget outlives every message that shows it. Nothing counts
// as a send here: the send comes later, as a chosen inline result. Undefined when there is no such widget.
export const createPrepareWidgetAction = (
  widgetDal: WidgetDal,
  market: Market,
  telegram: Telegram,
  widgetBuilds: WidgetBuilds,
  clock: Clock,
  widgetTurns: WidgetTurns,
) => {
  const create = createSharedWidget(widgetDal, market, telegram, clock);

  return (config: WidgetConfig, createIn?: number): Promise<string | undefined> => {
    const html = buildOf(widgetBuilds, config.lang);
    const hash = configHash(config, html);
    return widgetTurns(hash, async () => {
      const known = await widgetDal.byHash(hash);
      if (known || createIn === undefined) return known?.id;
      const delivery = { chat_id: createIn, disable_notification: true };
      const { id, message } = await create(config, html, hash, createIn, delivery);
      await telegram
        .call("deleteMessage", { chat_id: createIn, message_id: message.message_id })
        .catch(() => undefined);
      return id;
    });
  };
};
createPrepareWidgetAction.inject = ["widgetDal", "market", "telegram", "widgetBuilds", "clock", "widgetTurns"] as const;
export type PrepareWidget = ReturnType<typeof createPrepareWidgetAction>;
