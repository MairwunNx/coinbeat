import { expect, test } from "bun:test";
import type { AnyWidgetQuery } from "#features/widget-query/index.ts";
import { createLog } from "#shared/log/index.ts";
import type { Update } from "#shared/telegram/index.ts";
import { createHandleUpdate } from "./updates.ts";

const from = { id: 7, is_bot: false, first_name: "A" };
const type = { type: "data" } as const;

test("widget queries of both kinds go to their answer, other updates to the log", async () => {
  const answered: string[] = [];
  const lines: string[] = [];
  const handle = createHandleUpdate(
    async (query: AnyWidgetQuery) => {
      answered.push(query.id);
      if (query.id === "q2") throw new Error("answerWidgetQuery: 400 query is too old");
    },
    createLog("info", (line) => lines.push(line)),
  );
  const updates: Update[] = [
    { update_id: 1, widget_query: { id: "q1", from, chat_instance: "c", type, data: "BTCw", widget_id: "w1" } },
    { update_id: 2, shared_widget_query: { id: "q2", from, type, data: "BTCy", widget_id: "w1" } },
    { update_id: 3, message: { message_id: 1, date: 0, chat: { id: 7, type: "private" } } },
  ];
  for (const update of updates) handle(update);
  await Bun.sleep(0);
  expect(answered).toEqual(["q1", "q2"]);
  expect(lines.map((line) => JSON.parse(line))).toEqual([
    expect.objectContaining({ event: "update", type: "message", id: 3 }),
    expect.objectContaining({ event: "widget_query.unanswered", widget: "w1" }),
  ]);
});
