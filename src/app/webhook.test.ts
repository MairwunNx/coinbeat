import { expect, test } from "bun:test";
import { createLog } from "#shared/log/index.ts";
import { createFakeTelegram, type Update } from "#shared/telegram/index.ts";
import { createMetrics } from "./metrics.ts";
import { createWebhook } from "./webhook.ts";

const OPTIONS = { url: "https://coinbeat.example/telegram/hook", secret: "s3cret" };
const post = (secret: string | undefined, update: object = { update_id: 1 }) =>
  new Request(OPTIONS.url, {
    method: "POST",
    headers: secret === undefined ? {} : { "x-telegram-bot-api-secret-token": secret },
    body: JSON.stringify(update),
  });

test("sets the webhook, takes updates with the secret only, and stops", async () => {
  const { telegram, calls } = createFakeTelegram({ setWebhook: () => true });
  const webhook = createWebhook(
    telegram,
    OPTIONS,
    createLog("error", () => {}),
  );
  expect(webhook.path).toBe("/telegram/hook");
  expect((await webhook.receive(post("s3cret"))).status).toBe(503);

  const handled: number[] = [];
  const running = webhook.updates.start((update: Update) => void handled.push(update.update_id));
  await Bun.sleep(0);
  expect(calls[0]).toEqual({
    method: "setWebhook",
    params: { url: OPTIONS.url, secret_token: "s3cret", allowed_updates: expect.arrayContaining(["widget_query"]) },
  });
  expect((await webhook.receive(post(undefined))).status).toBe(403);
  expect((await webhook.receive(post("s3creT"))).status).toBe(403);
  expect((await webhook.receive(post("s3cret", { update_id: 42 }))).status).toBe(200);
  expect(handled).toEqual([42]);
  webhook.updates.stop();
  await running;
});

test("metrics count by labels and add uptime and memory", () => {
  let now = 0;
  const metrics = createMetrics(() => now);
  metrics.count("coinbeat_updates_total", { type: "message" });
  metrics.count("coinbeat_updates_total", { type: "message" });
  metrics.count("coinbeat_widget_edits_total", {}, 5);
  now = 61_000;
  const text = metrics.render();
  expect(text).toContain('coinbeat_updates_total{type="message"} 2\n');
  expect(text).toContain("coinbeat_widget_edits_total 5\n");
  expect(text).toContain("coinbeat_uptime_seconds 61\n");
  expect(text).toMatch(/coinbeat_memory_rss_bytes \d+\n$/);
});
