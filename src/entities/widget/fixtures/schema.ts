import { openTestDatabase } from "#shared/db/index.ts";

// The widget tables as migration 0001 creates them: an entity doesn't reach into app/.
const TABLES = [
  `CREATE TABLE widgets (
    id VARCHAR(64) PRIMARY KEY,
    config_hash VARCHAR(64) NOT NULL UNIQUE,
    coins VARCHAR(128) NOT NULL,
    quote VARCHAR(16) NOT NULL,
    lang VARCHAR(8) NOT NULL,
    created_by BIGINT,
    created_at BIGINT NOT NULL,
    last_sent_at BIGINT,
    sends INTEGER NOT NULL DEFAULT 0,
    last_edit_at BIGINT
  )`,
  `CREATE TABLE widget_messages (
    chat_id BIGINT NOT NULL,
    message_id BIGINT NOT NULL,
    widget_id VARCHAR(64) NOT NULL,
    sent_by BIGINT,
    sent_at BIGINT NOT NULL,
    PRIMARY KEY (chat_id, message_id)
  )`,
];

export const openWidgetDatabase = async (url: string) => {
  const db = await openTestDatabase(url);
  for (const table of TABLES) await db.sql.unsafe(table);
  return db;
};
