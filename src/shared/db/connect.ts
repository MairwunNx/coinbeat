import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { SQL } from "bun";
import { type Dialect, dialectOf, sqliteFile } from "./dialect.ts";

export type Database = { sql: SQL; dialect: Dialect };

export const openDatabase = async (url: string, options: { max?: number } = {}): Promise<Database> => {
  const dialect = dialectOf(url);
  if (dialect !== "sqlite") return { sql: new SQL(url, options), dialect };

  const file = sqliteFile(url);
  if (file) mkdirSync(dirname(file), { recursive: true });
  const sql = new SQL(url);
  // WAL lets readers work while a batch writes. busy_timeout waits out a lock instead of failing.
  await sql.unsafe("PRAGMA journal_mode = WAL");
  await sql.unsafe("PRAGMA busy_timeout = 5000");
  await sql.unsafe("PRAGMA synchronous = NORMAL");
  return { sql, dialect };
};
