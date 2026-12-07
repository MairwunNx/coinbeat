import { describe, expect, test } from "bun:test";
import { insertNew } from "./insert.ts";
import { openTestDatabase, TEST_DATABASES } from "./test-database.ts";

describe.each(TEST_DATABASES)("insertNew on %s", (_, url) => {
  test("adds new rows and keeps the ones already there", async () => {
    const db = await openTestDatabase(url);
    try {
      await db.sql.unsafe(
        "CREATE TABLE points (name VARCHAR(8) NOT NULL, at BIGINT NOT NULL, value DOUBLE PRECISION NOT NULL, PRIMARY KEY (name, at))",
      );
      await insertNew(db, "points", [
        { name: "a", at: 1, value: 10 },
        { name: "a", at: 2, value: 20 },
      ]);
      await insertNew(db, "points", [
        { name: "a", at: 2, value: 99 },
        { name: "a", at: 3, value: 30 },
      ]);
      const rows = await db.sql`SELECT at, value FROM points ORDER BY at`;
      expect(rows.map((row: { at: unknown; value: unknown }) => [Number(row.at), Number(row.value)])).toEqual([
        [1, 10],
        [2, 20],
        [3, 30],
      ]);
    } finally {
      await db.close();
    }
  });

  test("splits a long list into several statements", async () => {
    const db = await openTestDatabase(url);
    try {
      await db.sql.unsafe("CREATE TABLE points (at BIGINT PRIMARY KEY)");
      await insertNew(
        db,
        "points",
        Array.from({ length: 450 }, (_, at) => ({ at })),
      );
      const [row] = await db.sql`SELECT COUNT(*) AS n FROM points`;
      expect(Number(row.n)).toBe(450);
    } finally {
      await db.close();
    }
  });
});
