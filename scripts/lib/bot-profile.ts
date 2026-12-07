import { createTranslator, DEFAULT_LANG, LANGS } from "#shared/i18n/index.ts";
import type { BotCommand } from "#shared/telegram/index.ts";

// The commands in the bot's menu, in order. /stats, /ban, and /unban are for admins and stay out of it.
export const COMMANDS = ["new", "language", "help", "about"] as const;

// Telegram's limits, in characters.
export const LIMITS = { name: 64, short: 120, description: 512, command: 256 } as const;

export type Profile = { name: string; short: string; description: string; commands: BotCommand[] };

export const profileOf = (lang: string): Profile => {
  const t = createTranslator(lang);
  return {
    name: t("profile.name"),
    short: t("profile.short"),
    description: t("profile.description"),
    commands: COMMANDS.map((command) => ({ command, description: t(`command.${command}`) })),
  };
};

// What Telegram should hold, by language code: "" is the default, in English, for languages Coinbeat doesn't speak.
// A language's own name stays empty while it reads like the default's: Telegram shows the default then.
export const desiredProfiles = (): ReadonlyMap<string, Profile> => {
  const fallback = profileOf(DEFAULT_LANG);
  const own = LANGS.map((lang): [string, Profile] => {
    const profile = profileOf(lang);
    return [lang, { ...profile, name: profile.name === fallback.name ? "" : profile.name }];
  });
  return new Map([["", fallback], ...own]);
};

// The fields of the profile that differ.
export const diffProfile = (current: Profile, desired: Profile): (keyof Profile)[] =>
  (Object.keys(desired) as (keyof Profile)[]).filter(
    (field) => JSON.stringify(current[field]) !== JSON.stringify(desired[field]),
  );
