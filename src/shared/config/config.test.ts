import { describe, expect, test } from "bun:test";
import { ConfigError, type Env, parseConfig } from "./config.ts";

const TOKEN = "123456:test-token_value";
const parse = (env: Env) => parseConfig(env, "0.0.0-dev");
const problemsOf = (env: Env) => {
  try {
    parse(env);
    return [];
  } catch (error) {
    if (error instanceof ConfigError) return error.problems;
    throw error;
  }
};

describe("parseConfig", () => {
  test("fills defaults when only the token is set", () => {
    expect(parse({ TELEGRAM_BOT_TOKEN: TOKEN })).toEqual({
      telegram: { token: TOKEN, apiUrl: "https://api.telegram.org", testServer: false },
      webhook: undefined,
      adminIds: [],
      databaseUrl: "sqlite:///data/coinbeat.db",
      port: 8080,
      logLevel: "info",
      version: "0.0.0-dev",
    });
  });

  test("reads every variable", () => {
    const config = parse({
      TELEGRAM_BOT_TOKEN: TOKEN,
      TELEGRAM_API_URL: "https://api.telegram.org/",
      TELEGRAM_TEST_SERVER: "true",
      TELEGRAM_ADMIN_IDS: "362695653, 42",
      TELEGRAM_WEBHOOK_URL: "https://coinbeat.example/telegram",
      TELEGRAM_WEBHOOK_SECRET: "s3cret_value-1",
      DATABASE_URL: "postgres://coinbeat@db:5432/coinbeat",
      PORT: "3000",
      LOG_LEVEL: "DEBUG",
      APP_VERSION: "1.2.3",
    });
    expect(config.telegram).toMatchObject({ apiUrl: "https://api.telegram.org", testServer: true });
    expect(config.adminIds).toEqual([362695653, 42]);
    expect(config.webhook).toEqual({ url: "https://coinbeat.example/telegram", secret: "s3cret_value-1" });
    expect(config.databaseUrl).toBe("postgres://coinbeat@db:5432/coinbeat");
    expect(config.port).toBe(3000);
    expect(config.logLevel).toBe("debug");
    expect(config.version).toBe("1.2.3");
  });

  test.each<[string, Env, string]>([
    ["a missing token", { TELEGRAM_BOT_TOKEN: " " }, "TELEGRAM_BOT_TOKEN is required"],
    ["a malformed token", { TELEGRAM_BOT_TOKEN: "nope" }, "doesn't look like a bot token"],
    ["a non-http API URL", { TELEGRAM_API_URL: "ftp://x" }, "TELEGRAM_API_URL"],
    ["a test server flag that isn't one", { TELEGRAM_TEST_SERVER: "yes" }, "TELEGRAM_TEST_SERVER"],
    ["a plain http webhook", { TELEGRAM_WEBHOOK_URL: "http://x/hook", TELEGRAM_WEBHOOK_SECRET: "s" }, "https URL"],
    ["a webhook without a secret", { TELEGRAM_WEBHOOK_URL: "https://x/hook" }, "TELEGRAM_WEBHOOK_SECRET is required"],
    ["a secret Telegram won't send", { TELEGRAM_WEBHOOK_SECRET: "a b" }, "1-256 characters"],
    ["a name among admin ids", { TELEGRAM_ADMIN_IDS: "1,bob" }, "TELEGRAM_ADMIN_IDS"],
    ["an unknown database", { DATABASE_URL: "mongodb://x" }, "DATABASE_URL"],
    ["a port out of range", { PORT: "70000" }, "PORT"],
    ["an unknown log level", { LOG_LEVEL: "loud" }, "LOG_LEVEL"],
  ])("rejects %s", (_, env, problem) => {
    const problems = problemsOf({ TELEGRAM_BOT_TOKEN: TOKEN, ...env });
    expect(problems.some((text) => text.includes(problem))).toBe(true);
  });

  test("reports every problem at once and never echoes the token", () => {
    const problems = problemsOf({ TELEGRAM_BOT_TOKEN: "secret-value", PORT: "0" });
    expect(problems).toHaveLength(2);
    expect(problems.join(" ")).not.toContain("secret-value");
  });
});
