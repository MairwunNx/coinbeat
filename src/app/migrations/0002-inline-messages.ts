import { AUTO_ID, type Migration } from "#shared/db/index.ts";

// A widget sent through inline mode has no chat and message id, only the inline message's own, and Telegram gives
// even that only when the message carries a keyboard.
export const inlineMessages: Migration = {
  version: 2,
  name: "inline-messages",
  up: (dialect) => [
    `CREATE TABLE widget_inline_messages (
      id ${AUTO_ID[dialect]},
      inline_message_id VARCHAR(255),
      widget_id VARCHAR(64) NOT NULL,
      sent_by BIGINT,
      sent_at BIGINT NOT NULL
    )`,
    "CREATE INDEX widget_inline_messages_widget ON widget_inline_messages (widget_id)",
    "CREATE INDEX widget_inline_messages_sent ON widget_inline_messages (sent_at)",
  ],
};
