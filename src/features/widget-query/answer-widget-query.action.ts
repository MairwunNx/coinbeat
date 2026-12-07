import type { Market } from "#entities/market/index.ts";
import type { Users } from "#entities/user/index.ts";
import type { SharedWidget, WidgetDal } from "#entities/widget/index.ts";
import { decodePeriodRequest, encodePeriodAnswer } from "#shared/codec/index.ts";
import { describeError, type Log } from "#shared/log/index.ts";
import type { SharedWidgetQuery, Telegram, WidgetQuery } from "#shared/telegram/index.ts";

// What both a widget_query and a shared_widget_query carry.
export type AnyWidgetQuery = Pick<WidgetQuery | SharedWidgetQuery, "id" | "from" | "type" | "data" | "widget_id">;

// Telegram waits 15 seconds for an answer. A chart that takes longer goes out empty: the widget says “No data”.
const ANSWER_WITHIN_MS = 10_000;

const within = <T>(ms: number, work: Promise<T>): Promise<T | undefined> => {
  let timer: Timer | undefined;
  const late = new Promise<undefined>((resolve) => {
    timer = setTimeout(resolve, ms);
  });
  return Promise.race([work, late]).finally(() => clearTimeout(timer));
};

// A widget asks for a period of one of its coins: `BTCw`. The answer is the chart in the widget's quote currency,
// from the market's cache. Every query gets an answer, an empty one when there is nothing to say or the viewer is
// banned.
export const createAnswerWidgetQueryAction = (
  widgetDal: WidgetDal,
  market: Market,
  users: Users,
  telegram: Telegram,
  log: Log,
) => {
  // A shared widget's config never changes: once found, it stays in memory.
  const widgets = new Map<string, SharedWidget>();
  const widgetOf = async (id: string) => {
    const known = widgets.get(id) ?? (await widgetDal.byId(id));
    if (known) widgets.set(id, known);
    return known;
  };

  const answerOf = async ({ from, type, data, widget_id }: AnyWidgetQuery): Promise<string | undefined> => {
    if ((await users.state(from.id)).banned) return undefined;
    const request = type.type === "data" ? decodePeriodRequest(data) : undefined;
    const widget = request && widget_id ? await widgetOf(widget_id) : undefined;
    // The data comes from the viewer's app: only the widget's own coins are asked about.
    if (!request || !widget?.coins.includes(request.symbol)) return undefined;
    const coin = await market.find(request.symbol);
    return coin && encodePeriodAnswer(await market.series(coin, widget.quote, request.period));
  };

  return async (query: AnyWidgetQuery): Promise<void> => {
    const answer = await within(ANSWER_WITHIN_MS, answerOf(query)).catch((error: unknown) => {
      log.warn("widget_query.failed", { widget: query.widget_id, error: describeError(error) });
      return undefined;
    });
    await telegram.call("answerWidgetQuery", { widget_query_id: query.id, ...(answer && { data: answer }) });
  };
};
createAnswerWidgetQueryAction.inject = ["widgetDal", "market", "users", "telegram", "log"] as const;
export type AnswerWidgetQuery = ReturnType<typeof createAnswerWidgetQueryAction>;
