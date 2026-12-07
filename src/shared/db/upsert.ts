import type { Database } from "./connect.ts";
import type { Row } from "./insert.ts";

// The new value of a column whose row is there already, as SQL. `incoming` names the value the insert brought in
// this dialect: `excluded.count` or `VALUES(count)`.
export type Assignments = Readonly<Record<string, (incoming: string) => string>>;

// The incoming value replaces the stored one.
export const replace = (incoming: string): string => incoming;

const CHUNK = 200;

// Inserts the rows and updates the ones whose key is there already. Table, column names, and assignments are
// Coinbeat's code, never input. One statement never holds a key twice: Postgres refuses that.
export const upsert = async (
  db: Database,
  table: string,
  keys: readonly string[],
  rows: readonly Row[],
  set: Assignments,
): Promise<void> => {
  const { sql } = db;
  const mysql = db.dialect === "mysql";
  const incoming = (column: string) => (mysql ? `VALUES(${column})` : `excluded.${column}`);
  const assignments = Object.entries(set)
    .map(([column, value]) => `${column} = ${value(incoming(column))}`)
    .join(", ");
  const conflict = mysql
    ? `ON DUPLICATE KEY UPDATE ${assignments}`
    : `ON CONFLICT (${keys.join(", ")}) DO UPDATE SET ${assignments}`;
  for (let start = 0; start < rows.length; start += CHUNK) {
    const chunk = rows.slice(start, start + CHUNK);
    await sql`INSERT INTO ${sql(table)} ${sql(chunk)} ${sql.unsafe(conflict)}`;
  }
};
