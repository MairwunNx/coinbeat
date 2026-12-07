export type LogLevel = "debug" | "info" | "warn" | "error";

export type TelegramOptions = {
  token: string;
  apiUrl: string;
};

export type Config = {
  telegram: TelegramOptions;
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
    telegram: { token: token as string, apiUrl: apiUrl.replace(/\/+$/, "") },
    adminIds,
    databaseUrl,
    port,
    logLevel,
    version: value("APP_VERSION") ?? fallbackVersion,
  };
};
