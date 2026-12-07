import { expect, test } from "bun:test";
import type { SharedWidget } from "#entities/widget/index.ts";
import { createLog } from "#shared/log/index.ts";
import { type Telegram, TelegramError } from "#shared/telegram/index.ts";
import { createFakeClock } from "#shared/time/index.ts";
import { fakeMarket, fakeWidgetDal } from "./fixtures/fakes.ts";
import { createRefreshWidgetsAction } from "./refresh-widgets.action.ts";

const widget = (id: string, coins: string[], lang: "en" | "ru" = "en"): SharedWidget => ({
  id,
  coins,
  quote: "USD",
  lang,
});

const setup = (widgets: SharedWidget[], fail?: (id: string) => Error | undefined) => {
  const clock = createFakeClock(1_000_000);
  const prices = new Map<string, number>();
  const { market, asked } = fakeMarket(clock, (symbol) => prices.get(symbol) ?? 100);
  const { dal, marked } = fakeWidgetDal(widgets);
  const edits: { widget_id: string; public_data: string; cache_time?: number }[] = [];
  const telegram = {
    call: async (_: string, params: (typeof edits)[number]) => {
      const error = fail?.(params.widget_id);
      if (error) throw error;
      edits.push(params);
      return true;
    },
  } as unknown as Telegram;
  const refresh = createRefreshWidgetsAction(
    dal,
    market,
    telegram,
    createLog("error", () => {}),
    clock,
  );
  return { refresh, clock, prices, asked, edits, marked };
};

test("edits every widget once with a cache time of 5 seconds, then only those whose prices moved", async () => {
  const { refresh, clock, prices, edits, marked } = setup([widget("a", ["BTC"]), widget("b", ["ETH"])]);
  expect(await refresh()).toEqual({ widgets: 2, edited: 2 });
  expect(edits.map((edit) => [edit.widget_id, edit.cache_time])).toEqual([
    ["a", 5],
    ["b", 5],
  ]);
  expect(edits[0]?.public_data).toMatch(/^1000,USD,\$,,[^|]*\|BTC,100,/);

  await clock.sleep(5000);
  prices.set("ETH", 101);
  expect(await refresh()).toEqual({ widgets: 2, edited: 1 });
  expect(edits.at(-1)?.public_data).toMatch(/^1005,USD,\$,,[^|]*\|ETH,101,/);
  expect(marked.map((mark) => mark.ids)).toEqual([["a", "b"], ["b"]]);
});

test("waits 4 seconds between two edits of one widget", async () => {
  const { refresh, clock, prices, edits } = setup([widget("a", ["BTC"])]);
  await refresh();
  prices.set("BTC", 101);
  await clock.sleep(3999);
  await refresh();
  expect(edits).toHaveLength(1);
  await clock.sleep(1);
  await refresh();
  expect(edits).toHaveLength(2);
});

test("asks the market once per coins and quote, and writes each widget in its language", async () => {
  const { refresh, asked, edits } = setup([widget("a", ["BTC", "ETH"]), widget("b", ["BTC", "ETH"], "ru")]);
  await refresh();
  expect(asked).toEqual(["BTC,ETH USD"]);
  expect(edits[0]?.public_data).toContain(",12T;");
  expect(edits[1]?.public_data).toContain(`,12${String.fromCharCode(160)}трлн;`);
});

test("a coin without data skips its widgets and no other", async () => {
  const { refresh, edits } = setup([widget("a", ["NOPE"]), widget("b", ["BTC"])]);
  expect(await refresh()).toEqual({ widgets: 2, edited: 1 });
  expect(edits.map((edit) => edit.widget_id)).toEqual(["b"]);
});

test.each([
  ["a refusal rests the widget for 10 minutes", new TelegramError("editSharedWidgetData", 400, "Bad Request"), 2],
  ["a flood wait passes", new TelegramError("editSharedWidgetData", 429, "Too Many Requests", 3), 3],
  ["a network failure passes", new Error("request failed"), 3],
])("%s", async (_, error, attempts) => {
  let calls = 0;
  const { refresh, clock, prices } = setup([widget("a", ["BTC"])], () => {
    calls++;
    return calls <= 2 ? error : undefined;
  });
  for (const step of [1, 2, 3]) {
    prices.set("BTC", 100 + step);
    await refresh();
    await clock.sleep(300_000);
  }
  expect(calls).toBe(attempts);
});
