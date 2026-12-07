import { openTestDatabase } from "#shared/db/index.ts";

// The chats table as migration 0001 creates it: an entity doesn't reach into app/.
export const CHAT_TABLES = [
  `CREATE TABLE chats (
    id BIGINT PRIMARY KEY,
    type VARCHAR(16) NOT NULL,
    lang VARCHAR(8),
    joined_at BIGINT,
    left_at BIGINT
  )`,
];

export const openChatDatabase = async (url: string) => {
  const db = await openTestDatabase(url);
  for (const table of CHAT_TABLES) await db.sql.unsafe(table);
  return db;
};
