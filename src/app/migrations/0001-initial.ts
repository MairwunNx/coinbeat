import { AUTO_ID, type Migration } from "#shared/db/index.ts";

// Times are unix milliseconds in BIGINT, days are `YYYY-MM-DD`. Keys are VARCHAR, because MySQL indexes no TEXT.
export const initial: Migration = {
  version: 1,
  name: "initial",
  up: (dialect) => [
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
    `CREATE TABLE chats (
      id BIGINT PRIMARY KEY,
      type VARCHAR(16) NOT NULL,
      lang VARCHAR(8),
      joined_at BIGINT,
      left_at BIGINT
    )`,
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
    "CREATE INDEX widget_messages_widget ON widget_messages (widget_id)",
    `CREATE TABLE events (
      id ${AUTO_ID[dialect]},
      at BIGINT NOT NULL,
      kind VARCHAR(32) NOT NULL,
      user_id BIGINT,
      chat_id BIGINT,
      data TEXT
    )`,
    "CREATE INDEX events_at ON events (at)",
    // `subject` stands for §8's `key`, a reserved word in MySQL.
    `CREATE TABLE daily_stats (
      day VARCHAR(10) NOT NULL,
      kind VARCHAR(32) NOT NULL,
      subject VARCHAR(64) NOT NULL,
      count BIGINT NOT NULL DEFAULT 0,
      PRIMARY KEY (day, kind, subject)
    )`,
    // `resolution` stands for §8's `interval`, a reserved word in MySQL.
    `CREATE TABLE candles (
      symbol VARCHAR(32) NOT NULL,
      resolution VARCHAR(8) NOT NULL,
      open_time BIGINT NOT NULL,
      close DOUBLE PRECISION NOT NULL,
      PRIMARY KEY (symbol, resolution, open_time)
    )`,
    `CREATE TABLE fx_rates (
      base VARCHAR(16) NOT NULL,
      quote VARCHAR(16) NOT NULL,
      day VARCHAR(10) NOT NULL,
      rate DOUBLE PRECISION NOT NULL,
      PRIMARY KEY (base, quote, day)
    )`,
  ],
};
