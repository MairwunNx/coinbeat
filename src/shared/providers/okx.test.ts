import { describe, expect, test } from "bun:test";
import { createLog } from "#shared/log/index.ts";
import { fakeSockets } from "./fixtures/fake-socket.ts";
import { type Route, serveFixtures } from "./fixtures/serve.ts";
import { createOkx } from "./okx.ts";

const log = createLog("error", () => {});

const setup = (routes: readonly Route[] = []) => {
  const served = serveFixtures(routes);
  const sockets = fakeSockets();
  return { okx: createOkx(served.fetch, log, sockets.open), ...served, ...sockets };
};

describe("createOkx", () => {
  test("reads candles oldest first and asks for 4-hour bars for 8 hours", async () => {
    const { okx, urls } = setup([["/market/candles", "okx-candles.json"]]);
    const candles = await okx.candles("GRAM-USDT", "8h", 0);
    expect(urls).toEqual(["https://www.okx.com/api/v5/market/candles?instId=GRAM-USDT&bar=4H&limit=300"]);
    expect(candles).toHaveLength(3);
    const [first, , last] = candles;
    expect(last?.time).toBe((first?.time ?? 0) + 2 * 14_400_000);
  });

  test("drops candles before the start", async () => {
    const { okx } = setup([["/market/candles", "okx-candles.json"]]);
    const all = await okx.candles("GRAM-USDT", "8h", 0);
    const last = all.at(-1)?.time ?? 0;
    expect(await okx.candles("GRAM-USDT", "8h", last)).toEqual(all.slice(-1));
  });

  test.each([
    ["a live instrument", "okx-instruments.json", true],
    ["an unknown one", "okx-unknown.json", false],
  ])("%s trades: %p", async (_, file, trades) => {
    expect(await setup([["/public/instruments", file]]).okx.trades("GRAM-USDT")).toBe(trades);
  });

  test("streams tickers and keeps the connection alive", async () => {
    const { okx, sockets } = setup();
    okx.watch("GRAM-USDT");
    const [socket] = sockets;
    if (!socket) throw new Error("no socket");
    socket.onopen?.();
    socket.onmessage?.({ data: "pong" });
    socket.onmessage?.({
      data: '{"arg":{"channel":"tickers","instId":"GRAM-USDT"},"data":[{"instType":"SPOT","instId":"GRAM-USDT","last":"0.7847","open24h":"0.8095","volCcy24h":"3492519.62"}]}',
    });
    expect(JSON.parse(socket.sent[0] ?? "")).toEqual({
      op: "subscribe",
      args: [{ channel: "tickers", instId: "GRAM-USDT" }],
    });
    expect(okx.tick("GRAM-USDT")).toMatchObject({ price: 0.7847, open: 0.8095, volume: 3492519.62 });
    okx.close();
  });
});
