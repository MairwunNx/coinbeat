import { describeError, type Log } from "#shared/log/index.ts";
import { type Telegram, UPDATE_TYPES, type Update } from "#shared/telegram/index.ts";
import type { Clock } from "#shared/time/index.ts";

export type HandleUpdate = (update: Update) => Promise<void> | void;
export type Polling = { start: (handle: HandleUpdate) => Promise<void>; stop: () => void };

const WAIT_SECONDS = 30;
const MAX_BACKOFF_MS = 30_000;

// Long polling: one getUpdates waits up to 30 s on Telegram's side. A failed request backs off up to 30 s.
// `start` resolves after `stop`, once the request in flight is cancelled.
export const createPolling = (telegram: Telegram, log: Log, clock: Clock): Polling => {
  const stopper = new AbortController();

  const start = async (handle: HandleUpdate) => {
    let webhookCleared = false;
    let offset = 0;
    let backoff = 1000;
    while (!stopper.signal.aborted) {
      try {
        // getUpdates fails while a webhook is set. The first call clears it, retried like any other failure.
        if (!webhookCleared) await telegram.call("deleteWebhook", { drop_pending_updates: false });
        webhookCleared = true;
        const updates = await telegram.call(
          "getUpdates",
          { offset, timeout: WAIT_SECONDS, allowed_updates: UPDATE_TYPES },
          { timeoutMs: (WAIT_SECONDS + 10) * 1000, signal: stopper.signal },
        );
        backoff = 1000;
        for (const update of updates) {
          offset = update.update_id + 1;
          try {
            await handle(update);
          } catch (error) {
            log.error("update.failed", { update: update.update_id, error: describeError(error) });
          }
        }
      } catch (error) {
        if (stopper.signal.aborted) break;
        log.warn("polling.failed", { error: describeError(error), retry_ms: backoff });
        await clock.sleep(backoff);
        backoff = Math.min(backoff * 2, MAX_BACKOFF_MS);
      }
    }
  };

  return { start, stop: () => stopper.abort() };
};
createPolling.inject = ["telegram", "log", "clock"] as const;
