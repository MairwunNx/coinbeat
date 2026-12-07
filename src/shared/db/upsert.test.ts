import { describe, expect, test } from "bun:test";
import { openTestDatabase, TEST_DATABASES } from "./test-database.ts";
import { replace, upsert } from "./upsert.ts";

describe.each(TEST_DATABASES)("upsert on %s", (_, url) => {
  test("inserts new rows and updates the stored ones by their assignments", async () => {
    const db = await openTestDatabase(url);
    try {
      await db.sql`CREATE TABLE tally (day VARCHAR(10), name VARCHAR(8), count BIGINT, label VARCHAR(8), PRIMARY KEY (day, name))`;
      const set = { count: (incoming: string) => `tally.count + ${incoming}`, label: replace };
      await upsert(db, "tally", ["day", "name"], [{ day: "d1", name: "a", count: 2, label: "x" }], set);
      await upsert(
        db,
        "tally",
        ["day", "name"],
        [
          { day: "d1", name: "a", count: 3, label: "y" },
          { day: "d1", name: "b", count: 1, label: null },
        ],
        set,
      );
      const rows = await db.sql`SELECT name, count, label FROM tally ORDER BY name`;
      expect(rows.map((row: { count: unknown }) => ({ ...row, count: Number(row.count) }))).toEqual([
        { name: "a", count: 5, label: "y" },
        { name: "b", count: 1, label: null },
      ]);
    } finally {
      await db.close();
    }
  });

  test("writes nothing for no rows", async () => {
    const db = await openTestDatabase(url);
    try {
      await upsert(db, "missing", ["id"], [], { id: replace });
    } finally {
      await db.close();
    }
  });
});
