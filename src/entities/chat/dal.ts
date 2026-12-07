import { type Database, replace, upsert } from "#shared/db/index.ts";
import type { ChatType } from "#shared/telegram/index.ts";

export type ChatDal = ReturnType<typeof createChatDal>;
export type ChatRecord = { readonly id: number; readonly type: ChatType; readonly lang: string | null };

// Groups and channels the bot was added to. A private chat is its user: see entities/user.
export const createChatDal = (db: Database) => {
  const { sql } = db;
  return {
    find: async (id: number): Promise<ChatRecord | undefined> => {
      const [row]: { id: number | string; type: ChatType; lang: string | null }[] =
        await sql`SELECT id, type, lang FROM chats WHERE id = ${id}`;
      return row && { ...row, id: Number(row.id) };
    },
    // The bot joined the chat (`member`) or left it. Joining again clears the leaving.
    saveMembership: (id: number, type: ChatType, member: boolean, at: number) =>
      member
        ? upsert(db, "chats", ["id"], [{ id, type, joined_at: at, left_at: null }], {
            type: replace,
            joined_at: replace,
            left_at: replace,
          })
        : upsert(db, "chats", ["id"], [{ id, type, left_at: at }], { type: replace, left_at: replace }),
    setLang: (id: number, type: ChatType, lang: string) =>
      upsert(db, "chats", ["id"], [{ id, type, lang }], { lang: replace }),
  };
};
createChatDal.inject = ["db"] as const;
