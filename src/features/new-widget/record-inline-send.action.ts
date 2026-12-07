import type { Events } from "#entities/event/index.ts";
import type { WidgetDal } from "#entities/widget/index.ts";
import type { ChosenInlineResult } from "#shared/telegram/index.ts";
import type { Clock } from "#shared/time/index.ts";

// A widget the user sent through inline mode: the result's id is the shared widget's. The send counts in the
// statistics and keeps the widget in the refresh rounds for another 30 days, like a send from the bot.
export const createRecordInlineSendAction =
  (widgetDal: WidgetDal, events: Events, clock: Clock) =>
  async ({ result_id: widgetId, inline_message_id: inlineMessageId, from }: ChosenInlineResult): Promise<void> => {
    const widget = await widgetDal.byId(widgetId);
    if (!widget) return;
    await widgetDal.recordInlineSend({ widgetId, inlineMessageId, sentBy: from.id, at: clock.now() });
    const { coins, quote, lang } = widget;
    events.record({
      kind: "widget",
      subject: "inline",
      userId: from.id,
      data: { coins: coins.join(","), quote, lang },
    });
  };
createRecordInlineSendAction.inject = ["widgetDal", "events", "clock"] as const;
export type RecordInlineSend = ReturnType<typeof createRecordInlineSendAction>;
