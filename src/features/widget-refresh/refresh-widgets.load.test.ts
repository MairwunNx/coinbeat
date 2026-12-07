import { expect, test } from "bun:test";
import type { SharedWidget } from "#entities/widget/index.ts";
import { PUBLIC_DATA_LIMIT } from "#shared/codec/index.ts";
import { createLog } from "#shared/log/index.ts";
import { createKeyedLimiter, createRateLimiter } from "#shared/rate-limit/index.ts";
import { createTelegram, type Fetch, GROUP_RATE, TELEGRAM_RATE } from "#shared/telegram/index.ts";
import { createFakeClock } from "#shared/time/index.ts";
import { fakeMarket, fakeWidgetDal } from "./fixtures/fakes.ts";
import { createRefreshWidgetsAction, EDIT_INTERVAL_MS, MIN_EDIT_GAP_MS } from "./refresh-widgets.action.ts";

// A thousand shared widgets of four coins each, prices moving every moment, three rounds as the scheduler runs
// them, a flood wait in the middle, and a user's query in the thick of it. Telegram here is a mock behind the real
// client and rate limiter, on a clock that moves only when somebody waits.
const WIDGETS = 1000;
const ROUNDS = 3;
const FLOOD_AT = 1500;
const FLOOD_SECONDS = 5;
const QUERY_AT = 500;

test(`${WIDGETS} widgets stay within Telegram's limits`, async () => {
  const clock = createFakeClock(1_000_000);
  const widgets: SharedWidget[] = Array.from({ length: WIDGETS }, (_, i) => ({
    id: `w${i}`,
    coins: ["BTC", "ETH", "SOL", `C${i}`],
    quote: "USD",
    lang: "en",
  }));
  const { market } = fakeMarket(clock, () => clock.now() / 1000);
  const { dal } = fakeWidgetDal(widgets);

  type Call = { at: number; method: string; params: { widget_id?: string; public_data?: string; cache_time?: number } };
  const calls: Call[] = [];
  let query: { asked: number; sent?: number } | undefined;
  const fetch: Fetch = async (url, init) => {
    const method = url.slice(url.lastIndexOf("/") + 1);
    calls.push({ at: clock.now(), method, params: JSON.parse(String(init.body)) });
    if (method === "answerWidgetQuery" && query) query.sent = clock.now();
    if (calls.length === QUERY_AT) {
      query = { asked: clock.now() };
      void telegram.call("answerWidgetQuery", { widget_query_id: "q", data: "x" });
    }
    if (calls.length === FLOOD_AT) {
      return Response.json({
        ok: false,
        error_code: 429,
        description: "Too Many Requests",
        parameters: { retry_after: FLOOD_SECONDS },
      });
    }
    return Response.json({ ok: true, result: true });
  };
  const limiter = createRateLimiter(TELEGRAM_RATE, clock);
  const options = { token: "1:load", apiUrl: "https://api.test", testServer: false };
  const telegram = createTelegram(options, limiter, createKeyedLimiter(GROUP_RATE, clock), fetch);
  const refresh = createRefreshWidgetsAction(
    dal,
    market,
    telegram,
    createLog("error", () => {}),
    clock,
  );

  const started = clock.now();
  for (let round = 0; round < ROUNDS; round++) {
    const start = clock.now();
    expect(await refresh()).toEqual({ widgets: WIDGETS, edited: WIDGETS });
    await clock.sleep(Math.max(0, start + EDIT_INTERVAL_MS - clock.now()));
  }

  const edits = calls.filter((call) => call.method === "editSharedWidgetData");
  // every widget edited once per round, the flooded edit sent again
  expect(edits).toHaveLength(WIDGETS * ROUNDS + 1);

  // each widget at most once per 4 seconds: Telegram allows once a second
  const lastEdit = new Map<string, number>();
  for (const { at, params } of edits) {
    const id = params.widget_id ?? "";
    const previous = lastEdit.get(id);
    if (previous !== undefined) expect(at - previous).toBeGreaterThanOrEqual(MIN_EDIT_GAP_MS);
    lastEdit.set(id, at);
  }

  // the data fits, and the apps ask for it every 5 seconds
  for (const { params } of edits) {
    expect(new TextEncoder().encode(params.public_data).length).toBeLessThanOrEqual(PUBLIC_DATA_LIMIT);
    expect(params.cache_time).toBe(5);
  }

  // 30 calls a second on average, never more than the bucket holds in any second. During the flood wait only the
  // edits already in flight go out: 4 at a time, the flooded one among them.
  const elapsed = (clock.now() - started) / 1000;
  expect(calls.length / elapsed).toBeLessThanOrEqual(TELEGRAM_RATE.perSecond);
  for (const { at } of calls) {
    const inSecond = calls.filter((call) => call.at >= at && call.at < at + 1000).length;
    expect(inSecond).toBeLessThanOrEqual(TELEGRAM_RATE.burst + TELEGRAM_RATE.perSecond);
  }
  const flood = calls[FLOOD_AT - 1]?.at ?? 0;
  const inFlood = calls.filter((call) => call.at > flood && call.at < flood + FLOOD_SECONDS * 1000);
  expect(inFlood.length).toBeLessThanOrEqual(3);

  // a user's query waits behind a few edits, not behind the round
  expect(query?.sent).toBeDefined();
  expect((query?.sent ?? 0) - (query?.asked ?? 0)).toBeLessThanOrEqual(250);
});
