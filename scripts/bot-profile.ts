// Publishes the bot's profile from the i18n catalogs: its name, short description, description, and menu commands
// in every language, with --avatar its photo, and with --inline inline mode with every chosen result reported back
// (the bot counts widgets sent through inline mode by them). --dry-run only lists what differs from the bot now.
//
//   TELEGRAM_BOT_TOKEN=… bun scripts/bot-profile.ts --dry-run
//   TELEGRAM_BOT_TOKEN=… bun scripts/bot-profile.ts [--avatar] [--inline]
//
// Telegram re-encodes a photo, so the avatar can't be compared: --avatar uploads docs/images/avatar.jpg as it is.
import { join } from "node:path";
import { parseConfig } from "#shared/config/index.ts";
import { createKeyedLimiter, createRateLimiter } from "#shared/rate-limit/index.ts";
import { createTelegram, GROUP_RATE, TELEGRAM_RATE } from "#shared/telegram/index.ts";
import { systemClock } from "#shared/time/index.ts";
import { desiredProfiles, diffProfile, type Profile } from "./lib/bot-profile.ts";

const AVATAR = join(import.meta.dir, "..", "docs", "images", "avatar.jpg");
const flags = new Set(Bun.argv.slice(2));
const dryRun = flags.has("--dry-run");

const config = parseConfig(Bun.env, "dev");
const limiter = createRateLimiter(TELEGRAM_RATE, systemClock);
const telegram = createTelegram(config.telegram, limiter, createKeyedLimiter(GROUP_RATE, systemClock), fetch);

// An omitted language_code is the default, the one for languages without their own profile.
const scope = (lang: string) => (lang ? { language_code: lang } : {});

const read = async (lang: string): Promise<Profile> => {
  const [name, short, description, commands] = await Promise.all([
    telegram.call("getMyName", scope(lang)),
    telegram.call("getMyShortDescription", scope(lang)),
    telegram.call("getMyDescription", scope(lang)),
    telegram.call("getMyCommands", scope(lang)),
  ]);
  return { name: name.name, short: short.short_description, description: description.description, commands };
};

const write = async (lang: string, field: keyof Profile, profile: Profile): Promise<void> => {
  const language = scope(lang);
  if (field === "name") await telegram.call("setMyName", { ...language, name: profile.name });
  if (field === "short")
    await telegram.call("setMyShortDescription", { ...language, short_description: profile.short });
  if (field === "description")
    await telegram.call("setMyDescription", { ...language, description: profile.description });
  if (field === "commands") await telegram.call("setMyCommands", { ...language, commands: profile.commands });
};

let differences = 0;
for (const [lang, desired] of desiredProfiles()) {
  const fields = diffProfile(await read(lang), desired);
  differences += fields.length;
  for (const field of fields) {
    console.log(`${lang || "default"}: ${field} differs${dryRun ? "" : ", updating"}`);
    if (!dryRun) await write(lang, field, desired);
  }
}
console.log(`${differences} differences${dryRun ? "" : " fixed"}`);

// Telegram reports whether inline mode is on, but not the share of chosen results: --inline sets both.
if (flags.has("--inline")) {
  const on = (await telegram.call("getMe", {})).supports_inline_queries === true;
  console.log(`inline mode is ${on ? "on" : "off"}${dryRun ? "" : ", turning it on with every chosen result"}`);
  if (!dryRun)
    await telegram.call("setMySettings", { supports_inline_queries: true, inline_feedback_share_denominator: 1 });
}

if (flags.has("--avatar")) {
  console.log(dryRun ? `would upload ${AVATAR}` : `uploading ${AVATAR}`);
  if (!dryRun) await telegram.call("setMyProfilePhoto", { photo: { type: "static", photo: Bun.file(AVATAR) } });
}
