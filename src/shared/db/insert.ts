import type { Database } from "./connect.ts";

export type Row = Readonly<Record<string, string | number | null>>;

// A few hundred rows per statement keep every database under its limit on bound values.
const CHUNK = 200;

// Inserts the rows whose key isn't there yet and leaves the others as they were: closed candles and past exchange
// rates never change. MySQL spells it differently from SQLite and Postgres.
export const insertNew = async (db: Database, table: string, rows: readonly Row[]): Promise<void> => {
  const { sql } = db;
  for (let start = 0; start < rows.length; start += CHUNK) {
    const chunk = rows.slice(start, start + CHUNK);
    if (db.dialect === "mysql") await sql`INSERT IGNORE INTO ${sql(table)} ${sql(chunk)}`;
    else await sql`INSERT INTO ${sql(table)} ${sql(chunk)} ON CONFLICT DO NOTHING`;
  }
};
