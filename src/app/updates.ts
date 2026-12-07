import type { ChatDal } from "#entities/chat/index.ts";
import type { Events } from "#entities/event/index.ts";
import type { Users } from "#entities/user/index.ts";
import type { TrackMembership } from "#features/moderation/index.ts";
import type { AnswerInlineQuery, RecordInlineSend } from "#features/new-widget/index.ts";
import type { AnswerWidgetQuery } from "#features/widget-query/index.ts";
import { LANGS } from "#shared/i18n/index.ts";
import { describeError, type Log } from "#shared/log/index.ts";
import {
  type Chat,
  isBlockedByUser,
  type Me,
  parseCommand,
  type Update,
  type User,
  updateType,
} from "#shared/telegram/index.ts";
import type { RunCallback, RunMessage } from "./commands.ts";

// The user behind an update, when it has one.
const userOf = (update: Update): User | undefined =>
  (update.message ?? update.edited_message)?.from ??
  update.callback_query?.from ??
  update.my_chat_member?.from ??
  update.inline_query?.from ??
  update.chosen_inline_result?.from;

// Hands an update to its feature. Every message, tap, and inline query marks its user as seen. Widget and inline
// queries don't hold the updates after them: an answer may wait for the market or for the user to stop typing,
// while the next update shouldn't.
export const createHandleUpdate = (
  answerWidgetQuery: AnswerWidgetQuery,
  answerInlineQuery: AnswerInlineQuery,
  recordInlineSend: RecordInlineSend,
  runMessage: RunMessage,
  runCallback: RunCallback,
  trackMembership: TrackMembership,
  users: Users,
  chatDal: ChatDal,
  events: Events,
  me: Me,
  log: Log,
) => {
  // The bot's username tells `/help@CoinbeatBot` from a command for another bot in a group.
  const botName = async () => (await me()).username ?? "";
  // A group speaks the language its admins chose, else the sender's.
  const langOf = async (from: User, chat: Chat) => {
    const chosen = chat.type === "private" ? undefined : (await chatDal.find(chat.id))?.lang;
    return chosen && LANGS.includes(chosen) ? chosen : users.langOf(from);
  };

  const dispatch = async (update: Update) => {
    const query = update.widget_query ?? update.shared_widget_query;
    if (query) {
      log.debug("widget_query", { widget: query.widget_id, id: update.update_id });
      answerWidgetQuery(query).catch((error: unknown) => {
        log.warn("widget_query.unanswered", { widget: query.widget_id, error: describeError(error) });
      });
      return;
    }
    log.debug("update", { type: updateType(update), id: update.update_id });
    if (update.my_chat_member) return trackMembership(update.my_chat_member);
    const { inline_query: inline, chosen_inline_result: chosen } = update;
    if (inline) {
      users.seen(inline.from);
      answerInlineQuery(inline).catch((error: unknown) => {
        log.warn("inline_query.unanswered", { error: describeError(error) });
      });
      return;
    }
    if (chosen) return recordInlineSend(chosen);
    const { message, callback_query: callback } = update;
    if (message?.from && !message.from.is_bot) {
      users.seen(message.from);
      const { from, chat, text } = message;
      const command = parseCommand(text, await botName());
      await runMessage({ command, text, from, chat, lang: await langOf(from, chat) });
    } else if (callback) {
      users.seen(callback.from);
      // A tap on an inline message has no chat: the user is the one to answer.
      const chat = callback.message?.chat ?? { id: callback.from.id, type: "private" as const };
      await runCallback({ callback, chat, lang: await langOf(callback.from, chat) });
    }
  };

  return async (update: Update): Promise<void> => {
    try {
      await dispatch(update);
    } catch (error) {
      const user = userOf(update);
      // The user blocked the bot after asking: nobody to answer, and nothing to send them from now on.
      if (user && isBlockedByUser(error)) {
        await users.setBlocked(user.id, true);
        events.record({ kind: "blocked", userId: user.id });
        return;
      }
      events.record({ kind: "error", subject: updateType(update) });
      log.error("update.failed", { type: updateType(update), id: update.update_id, error: describeError(error) });
    }
  };
};
createHandleUpdate.inject = [
  "answerWidgetQueryAction",
  "answerInlineQueryAction",
  "recordInlineSendAction",
  "runMessage",
  "runCallback",
  "trackMembershipAction",
  "users",
  "chatDal",
  "events",
  "me",
  "log",
] as const;
