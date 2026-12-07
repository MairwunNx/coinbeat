import { TelegramError } from "./client.ts";

export type Command = { readonly name: string; readonly args: string };

// A command at the start of a message: `/start`, `/start@CoinbeatBot new_btc_rub`. In a group a command may name
// its bot, and a command for another bot isn't ours.
export const parseCommand = (text: string | undefined, botUsername: string): Command | undefined => {
  const match = text?.match(/^\/([a-z0-9_]{1,32})(?:@(\w+))?(?:\s+([\s\S]*))?$/i);
  if (!match) return undefined;
  const [, name = "", bot, args = ""] = match;
  if (bot && bot.toLowerCase() !== botUsername.toLowerCase()) return undefined;
  return { name: name.toLowerCase(), args: args.trim() };
};

// The user blocked the bot: every message to them fails until they unblock it.
export const isBlockedByUser = (error: unknown): boolean =>
  error instanceof TelegramError && error.code === 403 && error.description.includes("bot was blocked by the user");

// Telegram hasn't opened widgets to this bot's environment: production answers so while only the test server has them.
export const isWidgetNotAllowed = (error: unknown): boolean =>
  error instanceof TelegramError && error.description.includes("INPUT_MEDIA_WIDGET_NOT_ALLOWED");

// The group doesn't let the bot send widgets: it needs the right to send other messages (stickers, GIFs, games).
export const isMissingRights = (error: unknown): boolean =>
  error instanceof TelegramError && error.code === 400 && error.description.includes("not enough rights");

// Text for parse_mode HTML: user-given parts go through this.
export const escapeHtml = (text: string): string =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
