import { createInjector } from "typed-inject";
import type { Config } from "#shared/config/index.ts";
import type { Database } from "#shared/db/index.ts";
import type { Log } from "#shared/log/index.ts";
import { createRateLimiter } from "#shared/rate-limit/index.ts";
import { createTelegram, TELEGRAM_RATE } from "#shared/telegram/index.ts";
import { systemClock } from "#shared/time/index.ts";
import { createPolling } from "./polling.ts";

// Shared first, then entities, then features: the order the layers depend on each other.
export const createContainer = (config: Config, log: Log, db: Database) =>
  createInjector()
    .provideValue("config", config)
    .provideValue("log", log)
    .provideValue("db", db)
    .provideValue("clock", systemClock)
    .provideValue("fetch", fetch)
    .provideValue("telegramOptions", config.telegram)
    .provideValue("rate", TELEGRAM_RATE)
    .provideFactory("limiter", createRateLimiter)
    .provideFactory("telegram", createTelegram)
    .provideFactory("polling", createPolling);
export type Container = ReturnType<typeof createContainer>;
