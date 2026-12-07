import { AUTO_ID, openTestDatabase } from "#shared/db/index.ts";

// The event tables as migration 0001 creates them: an entity doesn't reach into app/.
export const eventTables = (dialect: keyof typeof AUTO_ID) => [
  `CREATE TABLE events (
    id ${AUTO_ID[dialect]},
    at BIGINT NOT NULL,
    kind VARCHAR(32) NOT NULL,
    user_id BIGINT,
    chat_id BIGINT,
    data TEXT
  )`,
  `CREATE TABLE daily_stats (
    day VARCHAR(10) NOT NULL,
    kind VARCHAR(32) NOT NULL,
    subject VARCHAR(64) NOT NULL,
    count BIGINT NOT NULL DEFAULT 0,
    PRIMARY KEY (day, kind, subject)
  )`,
];

export const openEventDatabase = async (url: string) => {
  const db = await openTestDatabase(url);
  for (const table of eventTables(db.dialect)) await db.sql.unsafe(table);
  return db;
};
