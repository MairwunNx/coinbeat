import type { Market } from "#entities/market/index.ts";
import { type SharedWidget, toPublicData, type WidgetDal } from "#entities/widget/index.ts";
import type { WidgetInput } from "#shared/codec/index.ts";
import { describeError, type Log } from "#shared/log/index.ts";
import { type Telegram, TelegramError } from "#shared/telegram/index.ts";
import type { Clock } from "#shared/time/index.ts";
import { eachLimited } from "./each-limited.ts";

// A widget sent within 30 days gets fresh data. Older ones keep their last data until somebody sends them again.
const ACTIVE_MS = 30 * 86_400_000;
// Telegram takes an edit of a shared widget at most once a second. Coinbeat edits it at most every 5 seconds, and
// the apps that show it ask for new data as often: cache_time.
export const EDIT_INTERVAL_MS = 5000;
const CACHE_TIME = 5;
// Rounds start every 5 seconds, but an edit lands anywhere in its round: a slow round, a cold cache, must not make
// the next one skip the widget. 4 seconds between two edits is still four times what Telegram allows.
export const MIN_EDIT_GAP_MS = 4000;
// Edits go out a few at a time, so a user's call never queues behind a thousand of them in the rate limiter.
const CONCURRENCY = 4;
// A widget Telegram refused rests for 10 minutes instead of failing every round.
const REFUSED_PAUSE_MS = 600_000;

type Data = { readonly data: string; readonly content: string };
export type RefreshRound = { readonly widgets: number; readonly edited: number };

// One round: every recent shared widget whose data changed gets one editSharedWidgetData.
export const createRefreshWidgetsAction = (
  widgetDal: WidgetDal,
  market: Market,
  telegram: Telegram,
  log: Log,
  clock: Clock,
) => {
  const edited = new Map<string, { content: string; at: number }>();
  const refused = new Map<string, number>();

  // Widgets in other languages share the market's data for the same coins and quote: one snapshot per round.
  const inputOf = (round: Map<string, Promise<WidgetInput | undefined>>, { coins, quote }: SharedWidget) => {
    const key = `${coins.join(",")} ${quote}`;
    let input = round.get(key);
    if (!input) {
      input = market.widgetInput(coins, quote).catch((error: unknown) => {
        log.warn("widget.data_failed", { coins: coins.join(","), quote, error: describeError(error) });
        return undefined;
      });
      round.set(key, input);
    }
    return input;
  };

  // The content leaves out the time, which moves every round: unchanged prices mean no edit.
  const dataOf = async (round: Map<string, Promise<WidgetInput | undefined>>, widget: SharedWidget) => {
    const input = await inputOf(round, widget);
    return (
      input && { data: toPublicData(input, widget.lang), content: toPublicData({ ...input, time: 0 }, widget.lang) }
    );
  };

  const refresh = async (widget: SharedWidget, data: Data): Promise<boolean> => {
    try {
      await telegram.call("editSharedWidgetData", {
        widget_id: widget.id,
        public_data: data.data,
        cache_time: CACHE_TIME,
      });
      edited.set(widget.id, { content: data.content, at: clock.now() });
      return true;
    } catch (error) {
      // A flood wait or a network failure passes. A refusal would come again: the widget rests.
      if (error instanceof TelegramError && error.code === 400) refused.set(widget.id, clock.now() + REFUSED_PAUSE_MS);
      log.warn("widget.edit_failed", { widget: widget.id, error: describeError(error) });
      return false;
    }
  };

  return async (): Promise<RefreshRound> => {
    const widgets = await widgetDal.sentSince(clock.now() - ACTIVE_MS);
    const live = new Set(widgets.map((widget) => widget.id));
    for (const id of edited.keys()) if (!live.has(id)) edited.delete(id);
    for (const [id, until] of refused) if (until <= clock.now()) refused.delete(id);

    const round = new Map<string, Promise<WidgetInput | undefined>>();
    const done: string[] = [];
    await eachLimited(widgets, CONCURRENCY, async (widget) => {
      if (refused.has(widget.id)) return;
      const last = edited.get(widget.id);
      if (last && clock.now() - last.at < MIN_EDIT_GAP_MS) return;
      const data = await dataOf(round, widget);
      if (!data || data.content === last?.content) return;
      if (await refresh(widget, data)) done.push(widget.id);
    });
    await widgetDal.markEdited(done, clock.now());
    return { widgets: widgets.length, edited: done.length };
  };
};
createRefreshWidgetsAction.inject = ["widgetDal", "market", "telegram", "log", "clock"] as const;
