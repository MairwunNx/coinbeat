import { expect, test } from "bun:test";
import type { Telegram } from "./client.ts";
import { createMe } from "./me.ts";

test("asks getMe once, and again after a failure", async () => {
  let calls = 0;
  const telegram = {
    call: async () => {
      calls++;
      if (calls === 1) throw new Error("offline");
      return { id: 1, is_bot: true, first_name: "Coinbeat", supports_inline_queries: true };
    },
  } as unknown as Telegram;
  const me = createMe(telegram);
  await expect(me()).rejects.toThrow("offline");
  expect((await me()).supports_inline_queries).toBe(true);
  await me();
  expect(calls).toBe(2);
});
