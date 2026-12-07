import type { TelegramOptions } from "#shared/config/index.ts";
import type { KeyedLimiter, RateLimiter } from "#shared/rate-limit/index.ts";
import type { Method, Params, Result } from "./methods.ts";

export type Fetch = (input: string, init: RequestInit) => Promise<Response>;
export type CallOptions = { timeoutMs?: number; signal?: AbortSignal };
export type Telegram = {
  call: <M extends Method>(method: M, params: Params<M>, options?: CallOptions) => Promise<Result<M>>;
};

// Telegram answered `ok: false`. The description is Telegram's own, it never holds the token.
export class TelegramError extends Error {
  readonly method: string;
  readonly code: number;
  readonly description: string;
  readonly retryAfter: number | undefined;

  constructor(method: string, code: number, description: string, retryAfter?: number) {
    super(`${method}: ${code} ${description}`);
    this.name = "TelegramError";
    this.method = method;
    this.code = code;
    this.description = description;
    this.retryAfter = retryAfter;
  }
}

type Reply<T> =
  | { ok: true; result: T }
  | { ok: false; error_code: number; description: string; parameters?: { retry_after?: number } };

export const TELEGRAM_RATE = { perSecond: 30, burst: 30 };
// Telegram takes at most 20 messages a minute into one group.
export const GROUP_RATE = { perSecond: 20 / 60, burst: 20 };
const TIMEOUT_MS = 10_000;
const ATTEMPTS = 3;
// getUpdates waits on Telegram's side and sends nothing, so it skips the limiter.
const UNLIMITED: ReadonlySet<Method> = new Set(["getUpdates"]);
// Methods that post a new message: into a group they also wait for the group's own limit.
const POSTS: ReadonlySet<Method> = new Set(["sendMessage", "sendWidget", "sendSharedWidget"]);
// Groups, supergroups, and channels have negative ids, users positive ones.
const groupOf = (method: Method, params: object): number | undefined => {
  const chatId = POSTS.has(method) && "chat_id" in params ? params.chat_id : undefined;
  return typeof chatId === "number" && chatId < 0 ? chatId : undefined;
};
// An edit that changes nothing is done: Telegram answers “message is not modified” and the data is already there.
const EDITS: ReadonlySet<Method> = new Set(["editMessageText", "editMessageWidgetData", "editSharedWidgetData"]);
const isNotModified = (method: Method, description: string) =>
  EDITS.has(method) && description.includes("message is not modified");

// Params go as JSON. A file anywhere in them turns the request into a form: the file goes as a part of its own,
// and the params name it `attach://<part>`.
const encode = (params: object): RequestInit => {
  const files: Blob[] = [];
  const json = JSON.stringify(params, (_, value) =>
    value instanceof Blob ? `attach://f${files.push(value) - 1}` : value,
  );
  if (files.length === 0) return { headers: { "content-type": "application/json" }, body: json };
  const form = new FormData();
  for (const [key, value] of Object.entries(JSON.parse(json) as Record<string, unknown>)) {
    form.append(key, typeof value === "string" ? value : JSON.stringify(value));
  }
  files.forEach((file, i) => {
    form.append(`f${i}`, file);
  });
  return { body: form };
};

export const createTelegram = (
  options: TelegramOptions,
  limiter: RateLimiter,
  groupLimiter: KeyedLimiter,
  fetch: Fetch,
): Telegram => {
  // The test environment takes the same methods under /test: https://api.telegram.org/bot<token>/test/sendWidget
  const base = `${options.apiUrl}/bot${options.token}${options.testServer ? "/test" : ""}`;

  const send = async <M extends Method>(
    method: M,
    params: Params<M>,
    { timeoutMs = TIMEOUT_MS, signal }: CallOptions,
  ) => {
    const timeout = AbortSignal.timeout(timeoutMs);
    try {
      const response = await fetch(`${base}/${method}`, {
        method: "POST",
        ...encode(params),
        signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
      });
      return (await response.json()) as Reply<Result<M>>;
    } catch (error) {
      // The request URL holds the token: mask it wherever the error repeats the URL.
      const reason = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
      throw new Error(`${method}: request failed (${reason.replaceAll(options.token, "<token>")})`);
    }
  };

  const call = async <M extends Method>(method: M, params: Params<M>, callOptions: CallOptions = {}) => {
    const group = groupOf(method, params);
    for (let attempt = 1; ; attempt++) {
      if (group !== undefined) await groupLimiter.acquire(group);
      if (!UNLIMITED.has(method)) await limiter.acquire();
      const reply = await send(method, params, callOptions);
      if (reply.ok) return reply.result;
      if (isNotModified(method, reply.description)) return true as Result<M>;
      const retryAfter = reply.parameters?.retry_after;
      const error = new TelegramError(method, reply.error_code, reply.description, retryAfter);
      if (retryAfter === undefined || attempt >= ATTEMPTS) throw error;
      // A flood wait holds every call, not only this one: the next ones would hit the same wall.
      limiter.pause(retryAfter * 1000);
    }
  };

  return { call };
};
createTelegram.inject = ["telegramOptions", "limiter", "groupLimiter", "fetch"] as const;
