import type { Events } from "#entities/event/index.ts";
import type { ShowAbout } from "#features/about/index.ts";
import type { ShowHelp } from "#features/help/index.ts";
import {
  type ChooseLanguage,
  LANGUAGE_CALLBACK,
  RESEND_WIDGET_CALLBACK,
  type ShowLanguages,
} from "#features/language/index.ts";
import type { Moderate, RefuseBanned } from "#features/moderation/index.ts";
import {
  type NewWidget,
  type ResendWidget,
  type StartWizard,
  type TapWizard,
  type TypeTicker,
  WIZARD_CALLBACK,
} from "#features/new-widget/index.ts";
import { type Greet, NEW_WIDGET_CALLBACK } from "#features/start/index.ts";
import type { ShowStats } from "#features/stats/index.ts";
import type { CallbackQuery, Chat, Command, Telegram, User } from "#shared/telegram/index.ts";

export type CommandCall = {
  readonly command: Command;
  readonly from: User;
  readonly chat: Chat;
  readonly lang: string;
};
export type MessageCall = Omit<CommandCall, "command"> & {
  readonly command: Command | undefined;
  readonly text: string | undefined;
};
export type CallbackCall = { readonly callback: CallbackQuery; readonly chat: Chat; readonly lang: string };

// `/start new_btc_rub` comes from a link: it sends what `/new btc rub` would.
const START_NEW = /^new(?:_|$)/i;

// A command goes to its feature. A banned user hears “restricted” instead, an unknown command goes unanswered.
// A command counts in the statistics once its feature took it: /stats from a stranger doesn't exist.
export const createRunCommand = (
  greet: Greet,
  newWidget: NewWidget,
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
  const create = (call: CommandCall, args: string, via: "command" | "link") =>
    newWidget({ chatId: call.chat.id, userId: call.from.id, lang: call.lang, args, via }).then(() => true);
  const commands: Readonly<Record<string, (call: CommandCall) => Promise<boolean>>> = {
    start: (call) =>
      START_NEW.test(call.command.args) ? create(call, call.command.args.slice(3), "link") : reply(greet)(call),
    new: (call) => create(call, call.command.args, "command"),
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
  "newWidgetAction",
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

// A message: a command goes to its feature, plain text in a private chat may be a ticker for the /new wizard.
export const createRunMessage =
  (runCommand: RunCommand, typeTicker: TypeTicker) =>
  async ({ command, text, ...call }: MessageCall): Promise<void> => {
    if (command) await runCommand({ ...call, command });
    else if (text && call.chat.type === "private") await typeTicker({ chatId: call.chat.id, text, lang: call.lang });
  };
createRunMessage.inject = ["runCommand", "typeTickerAction"] as const;
export type RunMessage = ReturnType<typeof createRunMessage>;

// A button tap goes to its feature. Every tap gets an answer, so the button stops spinning.
export const createRunCallback =
  (
    chooseLanguage: ChooseLanguage,
    startWizard: StartWizard,
    tapWizard: TapWizard,
    resendWidget: ResendWidget,
    refuseBanned: RefuseBanned,
    telegram: Telegram,
  ) =>
  async ({ callback, chat, lang }: CallbackCall): Promise<void> => {
    const { id: callbackId, from, data = "", message } = callback;
    if (await refuseBanned({ userId: from.id, chatId: chat.id, lang, callbackId })) return;
    const messageId = message?.message_id;
    const tap = { callbackId, data, userId: from.id, chatId: chat.id, chatType: chat.type, messageId, lang };
    if (data.startsWith(LANGUAGE_CALLBACK)) return chooseLanguage(tap);
    if (data.startsWith(WIZARD_CALLBACK)) return tapWizard(tap);
    if (data === RESEND_WIDGET_CALLBACK) return resendWidget(tap);
    await telegram.call("answerCallbackQuery", { callback_query_id: callbackId });
    if (data === NEW_WIDGET_CALLBACK) await startWizard({ chatId: chat.id, lang });
  };
createRunCallback.inject = [
  "chooseLanguageAction",
  "startWizardAction",
  "tapWizardAction",
  "resendWidgetAction",
  "refuseBannedAction",
  "telegram",
] as const;
export type RunCallback = ReturnType<typeof createRunCallback>;
