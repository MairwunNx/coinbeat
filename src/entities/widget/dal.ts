import type { Database } from "#shared/db/index.ts";
import type { Language } from "#shared/i18n/index.ts";
import type { InlineSend, SharedWidget, WidgetSend } from "./types.ts";

export type WidgetDal = ReturnType<typeof createWidgetDal>;

type WidgetRow = { id: string; coins: string; quote: string; lang: string };

const toWidget = (row: WidgetRow): SharedWidget => ({
  id: row.id,
  coins: row.coins.split(","),
  quote: row.quote,
  lang: row.lang as Language,
});

// A few hundred ids per statement keep every database under its limit on bound values.
const CHUNK = 200;

// Shared widgets by their config hash, and the messages that show them.
export const createWidgetDal = (db: Database) => {
  const { sql } = db;
  return {
    byHash: async (hash: string): Promise<SharedWidget | undefined> => {
      const [row]: WidgetRow[] = await sql`SELECT id, coins, quote, lang FROM widgets WHERE config_hash = ${hash}`;
      return row && toWidget(row);
    },
    byId: async (id: string): Promise<SharedWidget | undefined> => {
      const [row]: WidgetRow[] = await sql`SELECT id, coins, quote, lang FROM widgets WHERE id = ${id}`;
      return row && toWidget(row);
    },
    // the widgets sent at or after `since`, unix milliseconds
    sentSince: async (since: number): Promise<SharedWidget[]> => {
      const rows: WidgetRow[] = await sql`
        SELECT id, coins, quote, lang FROM widgets WHERE last_sent_at >= ${since} ORDER BY last_sent_at DESC`;
      return rows.map(toWidget);
    },
    // the widget the chat saw last
    lastInChat: async (chatId: number): Promise<SharedWidget | undefined> => {
      const [row]: WidgetRow[] = await sql`
        SELECT w.id, w.coins, w.quote, w.lang FROM widget_messages m JOIN widgets w ON w.id = m.widget_id
        WHERE m.chat_id = ${chatId} ORDER BY m.sent_at DESC, m.message_id DESC LIMIT 1`;
      return row && toWidget(row);
    },
    create: async (widget: SharedWidget, hash: string, createdBy: number | undefined, at: number) => {
      const { id, coins, quote, lang } = widget;
      const row = {
        id,
        config_hash: hash,
        coins: coins.join(","),
        quote,
        lang,
        created_by: createdBy ?? null,
        created_at: at,
      };
      await sql`INSERT INTO widgets ${sql(row)}`;
    },
    recordSend: ({ widgetId, chatId, messageId, sentBy, at }: WidgetSend) =>
      sql.begin(async (tx) => {
        const message = {
          chat_id: chatId,
          message_id: messageId,
          widget_id: widgetId,
          sent_by: sentBy ?? null,
          sent_at: at,
        };
        await tx`INSERT INTO widget_messages ${tx(message)}`;
        await tx`UPDATE widgets SET sends = sends + 1, last_sent_at = ${at} WHERE id = ${widgetId}`;
      }),
    // A send through inline mode: it counts and keeps the widget refreshed like any other.
    recordInlineSend: ({ widgetId, inlineMessageId, sentBy, at }: InlineSend) =>
      sql.begin(async (tx) => {
        const message = {
          inline_message_id: inlineMessageId ?? null,
          widget_id: widgetId,
          sent_by: sentBy,
          sent_at: at,
        };
        await tx`INSERT INTO widget_inline_messages ${tx(message)}`;
        await tx`UPDATE widgets SET sends = sends + 1, last_sent_at = ${at} WHERE id = ${widgetId}`;
      }),
    markEdited: async (ids: readonly string[], at: number) => {
      for (let start = 0; start < ids.length; start += CHUNK) {
        await sql`UPDATE widgets SET last_edit_at = ${at} WHERE id IN ${sql(ids.slice(start, start + CHUNK))}`;
      }
    },
  };
};
createWidgetDal.inject = ["db"] as const;
