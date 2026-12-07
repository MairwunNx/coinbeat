import { type Database, replace, upsert } from "#shared/db/index.ts";
import type { Seen, UserRecord } from "./types.ts";

export type UserDal = ReturnType<typeof createUserDal>;

type UserRow = {
  id: number | string;
  lang: string | null;
  lang_source: string;
  blocked_at: number | string | null;
  banned_at: number | string | null;
  ban_reason: string | null;
};

const time = (value: number | string | null) => (value === null ? null : Number(value));
const toUser = (row: UserRow): UserRecord => ({
  id: Number(row.id),
  lang: row.lang,
  langSource: row.lang_source === "manual" ? "manual" : "auto",
  blockedAt: time(row.blocked_at),
  bannedAt: time(row.banned_at),
  banReason: row.ban_reason,
});

// Every change of a user writes their row, the first one creates it.
export const createUserDal = (db: Database) => {
  const { sql } = db;
  const save = (id: number, at: number, fields: Record<string, string | number | null>) =>
    upsert(db, "users", ["id"], [{ id, first_seen_at: at, last_seen_at: at, ...fields }], {
      ...Object.fromEntries(Object.keys(fields).map((column) => [column, replace])),
    });

  return {
    find: async (id: number): Promise<UserRecord | undefined> => {
      const [row]: UserRow[] = await sql`
        SELECT id, lang, lang_source, blocked_at, banned_at, ban_reason FROM users WHERE id = ${id}`;
      return row && toUser(row);
    },
    // A language the user chose stays: the app's language only fills in for an automatic one.
    saveSeen: (seen: readonly Seen[]) =>
      upsert(
        db,
        "users",
        ["id"],
        seen.map(({ id, lang, isPremium, at }) => ({
          id,
          lang,
          is_premium: isPremium ? 1 : 0,
          first_seen_at: at,
          last_seen_at: at,
        })),
        {
          last_seen_at: replace,
          is_premium: replace,
          lang: (incoming) => `CASE WHEN users.lang_source = 'manual' THEN users.lang ELSE ${incoming} END`,
        },
      ),
    setLang: (id: number, lang: string, at: number) => save(id, at, { lang, lang_source: "manual" }),
    setBlocked: (id: number, blockedAt: number | null, at: number) => save(id, at, { blocked_at: blockedAt }),
    setBanned: (id: number, bannedAt: number | null, reason: string | null, at: number) =>
      save(id, at, { banned_at: bannedAt, ban_reason: reason }),
  };
};
createUserDal.inject = ["db"] as const;
