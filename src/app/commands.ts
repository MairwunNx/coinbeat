import type { Events } from "#entities/event/index.ts";
import type { ShowAbout } from "#features/about/index.ts";
import type { ShowHelp } from "#features/help/index.ts";
import { type ChooseLanguage, LANGUAGE_CALLBACK, type ShowLanguages } from "#features/language/index.ts";
import type { Moderate, RefuseBanned } from "#features/moderation/index.ts";
import type { Greet } from "#features/start/index.ts";
import type { ShowStats } from "#features/stats/index.ts";
import type { CallbackQuery, Chat, Command, Telegram, User } from "#shared/telegram/index.ts";

export type CommandCall = {
  readonly command: Command;
  readonly from: User;
  readonly chat: Chat;
  readonly lang: string;
};
export type CallbackCall = { readonly callback: CallbackQuery; readonly chat: Chat; readonly lang: string };

// A command goes to its feature. A banned user hears “restricted” instead, an unknown command goes unanswered.
// A command counts in the statistics once its feature took it: /stats from a stranger doesn't exist.
export const createRunCommand = (
  greet: Greet,
  showHelp: ShowHelp,
  showAbout: ShowAbout,
  showLanguages: ShowLanguages,
  showStats: ShowStats,
  banUser: Moderate,
  unbanUser: Moderate,
  refuseBanned: RefuseBanned,
  events: Events,
) => {
  const reply = (run: (to: { chatId: number; lang: string }) => Promise<void>) => async (call: CommandCall) => {
    await run({ chatId: call.chat.id, lang: call.lang });
    return true;
  };
  const moderate = (run: Moderate) => (call: CommandCall) =>
    run({ adminId: call.from.id, chatId: call.chat.id, lang: call.lang, args: call.command.args });
  const commands: Readonly<Record<string, (call: CommandCall) => Promise<boolean>>> = {
    start: reply(greet),
    help: reply(showHelp),
    about: reply(showAbout),
    language: reply(showLanguages),
    stats: (call) => showStats({ userId: call.from.id, chatId: call.chat.id, lang: call.lang }),
    ban: moderate(banUser),
    unban: moderate(unbanUser),
  };

  return async (call: CommandCall): Promise<void> => {
    const { name } = call.command;
    const run = Object.hasOwn(commands, name) ? commands[name] : undefined;
    if (!run) return;
    if (await refuseBanned({ userId: call.from.id, chatId: call.chat.id, lang: call.lang })) return;
    if (await run(call)) events.record({ kind: "command", subject: name, userId: call.from.id, chatId: call.chat.id });
  };
};
createRunCommand.inject = [
  "greetAction",
  "showHelpAction",
  "showAboutAction",
  "showLanguagesAction",
  "showStatsAction",
  "banUserAction",
  "unbanUserAction",
  "refuseBannedAction",
  "events",
] as const;
export type RunCommand = ReturnType<typeof createRunCommand>;

// A button tap goes to its feature. Every tap gets an answer, so the button stops spinning.
export const createRunCallback =
  (chooseLanguage: ChooseLanguage, refuseBanned: RefuseBanned, telegram: Telegram) =>
  async ({ callback, chat, lang }: CallbackCall): Promise<void> => {
    const { id: callbackId, from, data = "", message } = callback;
    if (await refuseBanned({ userId: from.id, chatId: chat.id, lang, callbackId })) return;
    if (data.startsWith(LANGUAGE_CALLBACK)) {
      const messageId = message?.message_id;
      await chooseLanguage({
        callbackId,
        data,
        userId: from.id,
        chatId: chat.id,
        chatType: chat.type,
        messageId,
        lang,
      });
      return;
    }
    await telegram.call("answerCallbackQuery", { callback_query_id: callbackId });
  };
createRunCallback.inject = ["chooseLanguageAction", "refuseBannedAction", "telegram"] as const;
export type RunCallback = ReturnType<typeof createRunCallback>;
