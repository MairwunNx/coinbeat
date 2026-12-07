import { timingSafeEqual } from "node:crypto";
import type { WebhookOptions } from "#shared/config/index.ts";
import { describeError, type Log } from "#shared/log/index.ts";
import { type Telegram, UPDATE_TYPES, type Update } from "#shared/telegram/index.ts";
import type { HandleUpdate, Polling } from "./polling.ts";

const SECRET_HEADER = "x-telegram-bot-api-secret-token";

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

// Updates by webhook: Telegram posts each one to `url` with the secret in a header. The answer goes back at once and
// the update is handled after it, so a slow feature never makes Telegram send the update again.
export const createWebhook = (telegram: Telegram, options: WebhookOptions, log: Log) => {
  let handle: HandleUpdate | undefined;
  const stopped = Promise.withResolvers<void>();

  const receive = async (request: Request): Promise<Response> => {
    if (!same(request.headers.get(SECRET_HEADER) ?? "", options.secret))
      return new Response("Forbidden", { status: 403 });
    if (!handle) return new Response("Starting", { status: 503 });
    const update = (await request.json()) as Update;
    Promise.resolve(handle(update)).catch((error: unknown) => {
      log.error("update.failed", { id: update.update_id, error: describeError(error) });
    });
    return new Response("ok");
  };

  const updates: Polling = {
    start: async (next) => {
      handle = next;
      await telegram.call("setWebhook", {
        url: options.url,
        secret_token: options.secret,
        allowed_updates: UPDATE_TYPES,
      });
      log.info("webhook.set", { path: new URL(options.url).pathname });
      await stopped.promise;
    },
    stop: () => stopped.resolve(),
  };
  return { path: new URL(options.url).pathname, receive, updates };
};
export type Webhook = ReturnType<typeof createWebhook>;
