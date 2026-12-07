import type { Database } from "./connect.ts";
import type { Dialect } from "./dialect.ts";

export type Migration = {
  version: number;
  name: string;
  // Portable SQL, one statement per item. The dialect only fills in what the databases spell differently.
  up: (dialect: Dialect) => readonly string[];
};

const LEDGER = `CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY,
  applied_at BIGINT NOT NULL
)`;

// Applies the migrations the ledger lacks, in version order, each in its own transaction.
// Returns the versions it applied.
export const migrate = async (
  { sql, dialect }: Database,
  migrations: readonly Migration[],
  now: () => number = Date.now,
): Promise<number[]> => {
  const versions = migrations.map((migration) => migration.version);
  if (new Set(versions).size !== versions.length) throw new Error("Two migrations share a version");

  await sql.unsafe(LEDGER);
  const rows: { version: number | string }[] = await sql`SELECT version FROM schema_migrations`;
  const applied = new Set(rows.map((row) => Number(row.version)));
  const pending = migrations
    .filter((migration) => !applied.has(migration.version))
    .sort((a, b) => a.version - b.version);

  for (const migration of pending) {
    await sql.begin(async (tx) => {
      for (const statement of migration.up(dialect)) await tx.unsafe(statement);
      await tx`INSERT INTO schema_migrations (version, applied_at) VALUES (${migration.version}, ${now()})`;
    });
  }
  return pending.map((migration) => migration.version);
};
