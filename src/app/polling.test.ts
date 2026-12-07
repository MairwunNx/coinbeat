import { expect, test } from "bun:test";
import { createLog } from "#shared/log/index.ts";
import type { Telegram, Update } from "#shared/telegram/index.ts";
import { createFakeClock } from "#shared/time/index.ts";
import { createPolling } from "./polling.ts";

const update = (id: number): Update => ({
  update_id: id,
  message: { message_id: id, date: 0, chat: { id: 1, type: "private" } },
});

test("hands every update over once, survives a failed request and a failing handler", async () => {
  const offsets: number[] = [];
  const batches: (Update[] | Error)[] = [[update(10), update(11)], new Error("network"), [update(12)]];
  let polling: ReturnType<typeof createPolling> | undefined;
  const telegram = {
    call: async (method: string, params: { offset?: number }) => {
      if (method !== "getUpdates") return true;
      offsets.push(params.offset ?? 0);
      const batch = batches.shift();
      if (!batch) polling?.stop();
      if (batch instanceof Error) throw batch;
      return batch ?? [];
    },
  } as unknown as Telegram;
  const lines: string[] = [];
  const clock = createFakeClock();
  polling = createPolling(
    telegram,
    createLog("debug", (line) => lines.push(line)),
    clock,
  );

  const seen: number[] = [];
  await polling.start((u) => {
    seen.push(u.update_id);
    if (u.update_id === 11) throw new Error("handler");
  });

  expect(seen).toEqual([10, 11, 12]);
  expect(offsets).toEqual([0, 12, 12, 13]);
  expect(clock.sleeps).toEqual([1000]);
  expect(lines.map((line) => JSON.parse(line).event)).toEqual(["update.failed", "polling.failed"]);
});
