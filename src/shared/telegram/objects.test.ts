import { expect, test } from "bun:test";
import { type Update, type UpdateType, updateType } from "./objects.ts";

const user = { id: 1, is_bot: false, first_name: "A" };
const chat = { id: 1, type: "private" } as const;

test.each<[Update, UpdateType | "unknown"]>([
  [{ update_id: 1, message: { message_id: 1, date: 0, chat } }, "message"],
  [{ update_id: 2, callback_query: { id: "c", from: user, chat_instance: "i" } }, "callback_query"],
  [
    { update_id: 3, widget_query: { id: "q", from: user, chat_instance: "i", type: { type: "data" }, data: "BTCd" } },
    "widget_query",
  ],
  [
    {
      update_id: 4,
      shared_widget_query: { id: "q", from: user, type: { type: "data" }, data: "BTCd", widget_id: "77" },
    },
    "shared_widget_query",
  ],
  [{ update_id: 5, chosen_inline_result: { result_id: "77", from: user, query: "btc" } }, "chosen_inline_result"],
  [{ update_id: 6 }, "unknown"],
])("update %# is %s", (update, type) => {
  expect(updateType(update)).toBe(type);
});
