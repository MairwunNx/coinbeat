import { describe, expect, test } from "bun:test";
import { createKeyedLimiter, createRateLimiter } from "#shared/rate-limit/index.ts";
import { createFakeClock } from "#shared/time/index.ts";
import { createTelegram, type Fetch, GROUP_RATE, TelegramError } from "./client.ts";

const TOKEN = "123:secret";
const OPTIONS = { token: TOKEN, apiUrl: "https://api.test", testServer: false };

type Call = { url: string; body: unknown };
const mockFetch = (replies: (object | Error)[]) => {
  const calls: Call[] = [];
  const fetch: Fetch = async (url, init) => {
    calls.push({ url, body: JSON.parse(String(init.body)) });
    const reply = replies.shift() ?? { ok: true, result: true };
    if (reply instanceof Error) throw reply;
    return Response.json(reply);
  };
  return { fetch, calls };
};

const groups = (clock = createFakeClock()) => createKeyedLimiter(GROUP_RATE, clock);

const setup = (replies: (object | Error)[]) => {
  const clock = createFakeClock();
  const limiter = createRateLimiter({ perSecond: 30, burst: 30 }, clock);
  const { fetch, calls } = mockFetch(replies);
  return { telegram: createTelegram(OPTIONS, limiter, groups(clock), fetch), calls, clock };
};

describe("createTelegram", () => {
  test("posts JSON to the method URL and returns the result", async () => {
    const { telegram, calls } = setup([
      { ok: true, result: { message_id: 7, date: 1, chat: { id: 1, type: "private" } } },
    ]);
    const message = await telegram.call("sendWidget", { chat_id: 1, html: "<b>hi</b>", is_shared: true });
    expect(message.message_id).toBe(7);
    expect(calls).toEqual([
      { url: `https://api.test/bot${TOKEN}/sendWidget`, body: { chat_id: 1, html: "<b>hi</b>", is_shared: true } },
    ]);
  });

  test("calls the test environment under /test", async () => {
    const { fetch, calls } = mockFetch([]);
    const limiter = createRateLimiter({ perSecond: 30, burst: 30 }, createFakeClock());
    await createTelegram({ ...OPTIONS, testServer: true }, limiter, groups(), fetch).call("getMe", {});
    expect(calls[0]?.url).toBe(`https://api.test/bot${TOKEN}/test/getMe`);
  });

  test("throws Telegram's error with its code", async () => {
    const { telegram } = setup([{ ok: false, error_code: 403, description: "Forbidden: bot was blocked by the user" }]);
    const error = await telegram.call("sendMessage", { chat_id: 1, text: "x" }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(TelegramError);
    expect(error).toMatchObject({ code: 403, description: "Forbidden: bot was blocked by the user" });
  });

  test("waits out retry_after and tries again", async () => {
    const flood = { ok: false, error_code: 429, description: "Too Many Requests", parameters: { retry_after: 3 } };
    const { telegram, calls, clock } = setup([flood, { ok: true, result: true }]);
    await telegram.call("editSharedWidgetData", { widget_id: "77", public_data: "x", cache_time: 5 });
    expect(calls).toHaveLength(2);
    expect(clock.now()).toBe(3000);
  });

  test("gives up after three flood waits", async () => {
    const flood = { ok: false, error_code: 429, description: "Too Many Requests", parameters: { retry_after: 1 } };
    const { telegram, calls } = setup([flood, flood, flood, { ok: true, result: true }]);
    await expect(telegram.call("answerWidgetQuery", { widget_query_id: "1", data: "x" })).rejects.toThrow("429");
    expect(calls).toHaveLength(3);
  });

  test.each([
    ["editSharedWidgetData", { widget_id: "77", public_data: "x" }],
    ["editMessageWidgetData", { chat_id: 1, message_id: 2, public_data: "x" }],
  ] as const)("%s takes “message is not modified” as done", async (method, params) => {
    const { telegram } = setup([{ ok: false, error_code: 400, description: "Bad Request: message is not modified" }]);
    expect(await telegram.call(method, params)).toBe(true);
  });

  test("a send never takes “message is not modified” as done", async () => {
    const { telegram } = setup([{ ok: false, error_code: 400, description: "Bad Request: message is not modified" }]);
    await expect(telegram.call("sendMessage", { chat_id: 1, text: "x" })).rejects.toThrow("400");
  });

  test("hides the URL with the token when the network fails", async () => {
    const { telegram } = setup([new TypeError(`fetch failed: https://api.test/bot${TOKEN}/getMe`)]);
    const error = await telegram.call("getMe", {}).then(
      () => new Error("resolved"),
      (e: unknown) => e as Error,
    );
    expect(error.message).toBe("getMe: request failed (TypeError: fetch failed: https://api.test/bot<token>/getMe)");
    expect(error.message).not.toContain("secret");
  });

  test("aborts a request that takes too long", async () => {
    const hang: Fetch = (_, init) =>
      new Promise((_, reject) => init.signal?.addEventListener("abort", () => reject(init.signal?.reason)));
    const limiter = createRateLimiter({ perSecond: 30, burst: 30 }, createFakeClock());
    const telegram = createTelegram(OPTIONS, limiter, groups(), hang);
    await expect(telegram.call("getMe", {}, { timeoutMs: 20 })).rejects.toThrow("getMe: request failed (TimeoutError");
  });

  test("sends a file as a part of a form and names it in the params", async () => {
    const bodies: unknown[] = [];
    const fetch: Fetch = async (_, init) => {
      bodies.push(init.body);
      return Response.json({ ok: true, result: true });
    };
    const limiter = createRateLimiter({ perSecond: 30, burst: 30 }, createFakeClock());
    const photo = new Blob(["jpeg"], { type: "image/jpeg" });
    await createTelegram(OPTIONS, limiter, groups(), fetch).call("setMyProfilePhoto", {
      photo: { type: "static", photo },
    });
    const form = bodies[0] as FormData;
    expect(form).toBeInstanceOf(FormData);
    expect(JSON.parse(String(form.get("photo")))).toEqual({ type: "static", photo: "attach://f0" });
    expect(await (form.get("f0") as Blob).text()).toBe("jpeg");
  });

  test("getUpdates skips the limiter", async () => {
    const clock = createFakeClock();
    const limiter = createRateLimiter({ perSecond: 1, burst: 1 }, clock);
    const telegram = createTelegram(OPTIONS, limiter, groups(), mockFetch([]).fetch);
    await Promise.all([1, 2, 3].map(() => telegram.call("getUpdates", { timeout: 30 })));
    expect(clock.now()).toBe(0);
  });

  test("a group takes 20 messages a minute, a private chat and an edit don't wait for it", async () => {
    const { telegram, clock } = setup([]);
    const send = (chatId: number) => telegram.call("sendMessage", { chat_id: chatId, text: "x" });
    await Promise.all(Array.from({ length: 20 }, () => send(-100)));
    await Promise.all([send(7), telegram.call("editMessageText", { chat_id: -100, message_id: 1, text: "y" })]);
    expect(clock.now()).toBe(0);
    await send(-100);
    expect(clock.now()).toBe(3000);
  });
});
