export type LogLevel = "debug" | "info" | "warn" | "error";

export type TelegramOptions = {
  token: string;
  apiUrl: string;
  // Telegram's test environment: a separate server with its own accounts and bots, where widgets work in groups,
  // inline mode, and forwards
  testServer: boolean;
};

// Telegram posts updates to `url` with `secret` in a header, instead of the bot asking with getUpdates.
export type WebhookOptions = { url: string; secret: string };

export type Config = {
  telegram: TelegramOptions;
  webhook: WebhookOptions | undefined;
  adminIds: readonly number[];
  databaseUrl: string;
  port: number;
  logLevel: LogLevel;
  version: string;
};

export type Env = Readonly<Record<string, string | undefined>>;

const LEVELS: readonly LogLevel[] = ["debug", "info", "warn", "error"];

// Every problem at once, so one restart fixes the whole environment.
export class ConfigError extends Error {
  readonly problems: readonly string[];

  constructor(problems: readonly string[]) {
    super(`Invalid environment:\n${problems.map((problem) => `  - ${problem}`).join("\n")}`);
    this.name = "ConfigError";
    this.problems = problems;
  }
}

const isUrl = (value: string, protocols: readonly string[]) => {
  const url = URL.parse(value);
  return url !== null && protocols.includes(url.protocol);
};

const DATABASE_PROTOCOLS = ["sqlite:", "postgres:", "postgresql:", "mysql:"];

export const parseConfig = (env: Env, fallbackVersion: string): Config => {
  const problems: string[] = [];
  const value = (name: string) => env[name]?.trim() || undefined;

  const token = value("TELEGRAM_BOT_TOKEN");
  if (!token) problems.push("TELEGRAM_BOT_TOKEN is required: the token BotFather gave the bot");
  else if (!/^\d+:[\w-]+$/.test(token))
    problems.push("TELEGRAM_BOT_TOKEN doesn't look like a bot token (<id>:<secret>)");

  const apiUrl = value("TELEGRAM_API_URL") ?? "https://api.telegram.org";
  if (!isUrl(apiUrl, ["http:", "https:"])) problems.push("TELEGRAM_API_URL must be an http(s) URL");

  const testServer = (value("TELEGRAM_TEST_SERVER") ?? "false").toLowerCase();
  if (!["true", "false", "1", "0"].includes(testServer)) problems.push("TELEGRAM_TEST_SERVER must be true or false");

  const webhookUrl = value("TELEGRAM_WEBHOOK_URL");
  const webhookSecret = value("TELEGRAM_WEBHOOK_SECRET");
  if (webhookUrl && !isUrl(webhookUrl, ["https:"])) problems.push("TELEGRAM_WEBHOOK_URL must be an https URL");
  if (webhookUrl && !webhookSecret)
    problems.push("TELEGRAM_WEBHOOK_SECRET is required with TELEGRAM_WEBHOOK_URL: Telegram sends it with every update");
  else if (webhookSecret && !/^[\w-]{1,256}$/.test(webhookSecret))
    problems.push("TELEGRAM_WEBHOOK_SECRET must be 1-256 characters: letters, digits, _ and -");

  const adminIds = (value("TELEGRAM_ADMIN_IDS") ?? "")
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(Number);
  if (adminIds.some((id) => !Number.isSafeInteger(id) || id <= 0))
    problems.push("TELEGRAM_ADMIN_IDS must be Telegram user ids separated by commas");

  const databaseUrl = value("DATABASE_URL") ?? "sqlite:///data/coinbeat.db";
  if (!isUrl(databaseUrl, DATABASE_PROTOCOLS))
    problems.push("DATABASE_URL must start with sqlite://, postgres://, or mysql://");

  const port = Number(value("PORT") ?? 8080);
  if (!Number.isInteger(port) || port < 1 || port > 65535) problems.push("PORT must be a number from 1 to 65535");

  const logLevel = (value("LOG_LEVEL") ?? "info").toLowerCase() as LogLevel;
  if (!LEVELS.includes(logLevel)) problems.push(`LOG_LEVEL must be one of ${LEVELS.join(", ")}`);

  if (problems.length > 0) throw new ConfigError(problems);
  return {
    telegram: {
      token: token as string,
      apiUrl: apiUrl.replace(/\/+$/, ""),
      testServer: testServer === "true" || testServer === "1",
    },
    webhook: webhookUrl ? { url: webhookUrl, secret: webhookSecret as string } : undefined,
    adminIds,
    databaseUrl,
    port,
    logLevel,
    version: value("APP_VERSION") ?? fallbackVersion,
  };
};
