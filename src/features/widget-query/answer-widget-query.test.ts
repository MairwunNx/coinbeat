import { expect, test } from "bun:test";
import type { Coin, Market } from "#entities/market/index.ts";
import type { Users } from "#entities/user/index.ts";
import type { SharedWidget, WidgetDal } from "#entities/widget/index.ts";
import { decodePeriodAnswer, type Period } from "#shared/codec/index.ts";
import { createLog } from "#shared/log/index.ts";
import type { Telegram } from "#shared/telegram/index.ts";
import { type AnyWidgetQuery, createAnswerWidgetQueryAction } from "./answer-widget-query.action.ts";

const WIDGET: SharedWidget = { id: "w1", coins: ["BTC", "ETH"], quote: "RUB", lang: "ru" };

const setup = (series: (coin: Coin, quote: string, period: Period) => Promise<number[]>) => {
  const lookups: string[] = [];
  const widgetDal = {
    byId: async (id: string) => {
      lookups.push(id);
      return id === WIDGET.id ? WIDGET : undefined;
    },
  } as unknown as WidgetDal;
  const market = {
    find: async (symbol: string) => (symbol === "ETH" ? undefined : { symbol }),
    series,
  } as unknown as Market;
  const answers: { widget_query_id: string; data?: string }[] = [];
  const telegram = {
    call: async (_: string, params: (typeof answers)[number]) => {
      answers.push(params);
      return true;
    },
  } as unknown as Telegram;
  const lines: string[] = [];
  const log = createLog("warn", (line) => lines.push(line));
  const users = { state: async (id: number) => ({ lang: null, banned: id === BANNED }) } as Users;
  return { answer: createAnswerWidgetQueryAction(widgetDal, market, users, telegram, log), answers, lookups, lines };
};

const BANNED = 666;
const query = (data: string, widget_id: string | null = "w1", type = "data", viewer = 7): AnyWidgetQuery =>
  ({
    id: "q1",
    from: { id: viewer, is_bot: false, first_name: "A" },
    type: { type },
    data,
    ...(widget_id && { widget_id }),
  }) as AnyWidgetQuery;

const asked: string[] = [];
const series = async (coin: Coin, quote: string, period: Period) => {
  asked.push(`${coin.symbol} ${quote} ${period}`);
  return [1, 3];
};

test("answers a period in the widget's quote currency and remembers the widget", async () => {
  const { answer, answers, lookups } = setup(series);
  await answer(query("BTCw"));
  await answer(query("BTCy"));
  expect(asked.slice(-2)).toEqual(["BTC RUB w", "BTC RUB y"]);
  expect(answers.map((a) => a.widget_query_id)).toEqual(["q1", "q1"]);
  expect(decodePeriodAnswer(answers[0]?.data ?? "")).toEqual([1, 3]);
  expect(lookups).toEqual(["w1"]);
});

test.each([
  ["a coin the widget doesn't show", query("SOLw")],
  ["a coin nobody trades any more", query("ETHw")],
  ["a malformed request", query("btc week")],
  ["an unknown widget", query("BTCw", "w9")],
  ["a widget that isn't shared", query("BTCw", null)],
  ["a wallet query", query("BTCw", "w1", "sign_data")],
  ["a banned viewer", query("BTCw", "w1", "data", BANNED)],
])("answers %s with nothing", async (_, q) => {
  const { answer, answers } = setup(series);
  await answer(q);
  expect(answers).toEqual([{ widget_query_id: "q1" }]);
});

test("answers with nothing when the market fails, and logs it", async () => {
  const { answer, answers, lines } = setup(async () => {
    throw new Error("No market data for BTC");
  });
  await answer(query("BTCm"));
  expect(answers).toEqual([{ widget_query_id: "q1" }]);
  expect(JSON.parse(lines[0] ?? "{}")).toMatchObject({ event: "widget_query.failed", widget: "w1" });
});
