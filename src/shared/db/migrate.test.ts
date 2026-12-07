import { describe, expect, test } from "bun:test";
import { AUTO_ID, type Dialect, dialectOf, sqliteFile } from "./dialect.ts";
import { type Migration, migrate } from "./migrate.ts";
import { openTestDatabase, TEST_DATABASES } from "./test-database.ts";

const MIGRATIONS: Migration[] = [
  { version: 2, name: "notes", up: () => ["ALTER TABLE items ADD COLUMN note VARCHAR(64)"] },
  { version: 1, name: "items", up: (d) => [`CREATE TABLE items (id ${AUTO_ID[d]}, name VARCHAR(32) NOT NULL)`] },
];

describe.each(TEST_DATABASES)("migrate on %s", (_, url) => {
  test("applies pending migrations in order, once", async () => {
    const db = await openTestDatabase(url);
    try {
      expect(await migrate(db, MIGRATIONS, () => 1000)).toEqual([1, 2]);
      expect(await migrate(db, MIGRATIONS)).toEqual([]);
      await db.sql`INSERT INTO items (name, note) VALUES (${"btc"}, ${"first"})`;
      const rows = await db.sql`SELECT id, name, note FROM items`;
      expect(rows.map((row: { id: unknown }) => ({ ...row, id: Number(row.id) }))).toEqual([
        { id: 1, name: "btc", note: "first" },
      ]);
      const ledger = await db.sql`SELECT version, applied_at FROM schema_migrations ORDER BY version`;
      expect(ledger.map((row: { version: unknown; applied_at: unknown }) => Number(row.version))).toEqual([1, 2]);
    } finally {
      await db.close();
    }
  });

  test("rolls back a failing migration and keeps the ledger clean", async () => {
    const db = await openTestDatabase(url);
    try {
      const broken: Migration = { version: 3, name: "broken", up: () => ["CREATE TABLE ok (a INTEGER)", "NOT SQL"] };
      await migrate(db, MIGRATIONS);
      await expect(migrate(db, [...MIGRATIONS, broken])).rejects.toThrow();
      const ledger = await db.sql`SELECT version FROM schema_migrations`;
      expect(ledger).toHaveLength(2);
    } finally {
      await db.close();
    }
  });
});

test("refuses two migrations with one version", async () => {
  const db = await openTestDatabase("sqlite://:memory:");
  const twin = { ...MIGRATIONS[0], version: 1 } as Migration;
  await expect(migrate(db, [...MIGRATIONS, twin])).rejects.toThrow("share a version");
  await db.close();
});

test.each<[string, Dialect, string | undefined]>([
  ["sqlite:///data/coinbeat.db", "sqlite", "/data/coinbeat.db"],
  ["sqlite://data/coinbeat.db", "sqlite", "data/coinbeat.db"],
  ["sqlite://:memory:", "sqlite", undefined],
  ["postgres://u@db/coinbeat", "postgres", undefined],
  ["postgresql://u@db/coinbeat", "postgres", undefined],
  ["mysql://u@db/coinbeat", "mysql", undefined],
])("%s is %s", (url, dialect, file) => {
  expect(dialectOf(url)).toBe(dialect);
  if (dialect === "sqlite") expect(sqliteFile(url)).toBe(file);
});
