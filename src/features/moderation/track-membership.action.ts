import type { ChatDal } from "#entities/chat/index.ts";
import type { Events } from "#entities/event/index.ts";
import type { Users } from "#entities/user/index.ts";
import type { ChatMemberStatus, ChatMemberUpdated } from "#shared/telegram/index.ts";
import type { Clock } from "#shared/time/index.ts";

const PRESENT: ReadonlySet<ChatMemberStatus> = new Set(["creator", "administrator", "member", "restricted"]);

// my_chat_member: the bot's own place in a chat changed. In a private chat `kicked` means the user blocked the bot
// and `member` that they unblocked it. In a group the bot joined or left.
export const createTrackMembershipAction =
  (users: Users, chatDal: ChatDal, events: Events, clock: Clock) =>
  async ({ chat, from, new_chat_member }: ChatMemberUpdated): Promise<void> => {
    const present = PRESENT.has(new_chat_member.status);
    if (chat.type === "private") {
      await users.setBlocked(chat.id, new_chat_member.status === "kicked");
      events.record({ kind: present ? "unblocked" : "blocked", userId: chat.id, chatId: chat.id });
      return;
    }
    await chatDal.saveMembership(chat.id, chat.type, present, clock.now());
    events.record({ kind: present ? "joined" : "left", subject: chat.type, userId: from.id, chatId: chat.id });
  };
createTrackMembershipAction.inject = ["users", "chatDal", "events", "clock"] as const;
export type TrackMembership = ReturnType<typeof createTrackMembershipAction>;
