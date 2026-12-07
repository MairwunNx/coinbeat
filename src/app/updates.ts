import type { AnswerWidgetQuery } from "#features/widget-query/index.ts";
import { describeError, type Log } from "#shared/log/index.ts";
import { type Update, updateType } from "#shared/telegram/index.ts";

// Hands an update to its feature. A widget query doesn't hold the updates after it: its answer may wait for the
// market, while the next update shouldn't.
export const createHandleUpdate = (answerWidgetQuery: AnswerWidgetQuery, log: Log) => (update: Update) => {
  const query = update.widget_query ?? update.shared_widget_query;
  if (query) {
    log.debug("widget_query", { widget: query.widget_id, id: update.update_id });
    answerWidgetQuery(query).catch((error: unknown) => {
      log.warn("widget_query.unanswered", { widget: query.widget_id, error: describeError(error) });
    });
    return;
  }
  log.info("update", { type: updateType(update), id: update.update_id });
};
createHandleUpdate.inject = ["answerWidgetQueryAction", "log"] as const;
