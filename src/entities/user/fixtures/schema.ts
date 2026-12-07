import { openTestDatabase } from "#shared/db/index.ts";

// The users table as migration 0001 creates it: an entity doesn't reach into app/.
export const USER_TABLES = [
  `CREATE TABLE users (
    id BIGINT PRIMARY KEY,
    lang VARCHAR(8),
    lang_source VARCHAR(8) NOT NULL DEFAULT 'auto',
    is_premium SMALLINT NOT NULL DEFAULT 0,
    first_seen_at BIGINT NOT NULL,
    last_seen_at BIGINT NOT NULL,
    blocked_at BIGINT,
    banned_at BIGINT,
    ban_reason VARCHAR(512)
  )`,
];

export const openUserDatabase = async (url: string) => {
  const db = await openTestDatabase(url);
  for (const table of USER_TABLES) await db.sql.unsafe(table);
  return db;
};
