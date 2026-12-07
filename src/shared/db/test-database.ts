import { type Database, openDatabase } from "./connect.ts";

// Unit tests run on SQLite in memory. Set TEST_POSTGRES_URL to run them on Postgres too:
// TEST_POSTGRES_URL=postgres://postgres:postgres@localhost:5432/postgres bun test
export const TEST_DATABASES = [
  ["sqlite", "sqlite://:memory:"],
  ...(Bun.env["TEST_POSTGRES_URL"] ? [["postgres", Bun.env["TEST_POSTGRES_URL"]] as const] : []),
] as const;

// Every Postgres test gets a schema of its own on one connection, dropped by `close`.
export const openTestDatabase = async (url: string): Promise<Database & { close: () => Promise<void> }> => {
  const db = await openDatabase(url, { max: 1 });
  if (db.dialect !== "postgres") return { ...db, close: () => db.sql.close() };
  const schema = `test_${crypto.randomUUID().replaceAll("-", "")}`;
  await db.sql.unsafe(`CREATE SCHEMA ${schema}`);
  await db.sql.unsafe(`SET search_path TO ${schema}`);
  return {
    ...db,
    close: async () => {
      await db.sql.unsafe(`DROP SCHEMA ${schema} CASCADE`);
      await db.sql.close();
    },
  };
};
