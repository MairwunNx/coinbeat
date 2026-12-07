import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { TEST_DATABASES } from "#shared/db/index.ts";
import type { User } from "#shared/telegram/index.ts";
import { createFakeClock } from "#shared/time/index.ts";
import { createUserDal } from "./dal.ts";
import { openUserDatabase } from "./fixtures/schema.ts";
import { createUsers } from "./users.ts";

const user = (id: number, language_code?: string): User => ({
  id,
  is_bot: false,
  first_name: "A",
  ...(language_code && { language_code }),
});

describe.each(TEST_DATABASES)("users on %s", (_, url) => {
  let db: Awaited<ReturnType<typeof openUserDatabase>>;
  beforeEach(async () => {
    db = await openUserDatabase(url);
  });
  afterEach(() => db.close());

  const setup = () => {
    const clock = createFakeClock(1000);
    const dal = createUserDal(db);
    return { clock, dal, users: createUsers(dal, clock) };
  };

  test("marks of one user collapse into one row per flush, and the first flush stays the first sight", async () => {
    const { clock, dal, users } = setup();
    users.seen(user(7, "ru-RU"));
    await clock.sleep(500);
    users.seen({ ...user(7, "ru-RU"), is_premium: true });
    users.seen(user(8));
    expect(await users.flush()).toBe(2);
    await clock.sleep(500);
    users.seen(user(7, "de"));
    expect(await users.flush()).toBe(1);
    const rows = await db.sql`SELECT id, lang, is_premium, first_seen_at, last_seen_at FROM users ORDER BY id`;
    expect(
      rows.map((row: Record<string, unknown>) => Object.values(row).map((v) => (v === null ? null : String(v)))),
    ).toEqual([
      ["7", "de", "0", "1500", "2000"],
      ["8", null, "0", "1500", "1500"],
    ]);
    expect(await dal.find(7)).toMatchObject({ lang: "de", langSource: "auto" });
    expect(await users.flush()).toBe(0);
  });

  test("a chosen language beats the app's, now and after the next marks", async () => {
    const { users } = setup();
    expect(await users.langOf(user(7, "ru"))).toBe("ru");
    expect(await users.langOf(user(7, "ja"))).toBe("en");
    await users.setLang(7, "en");
    users.seen(user(7, "ru"));
    await users.flush();
    expect(await users.langOf(user(7, "ru"))).toBe("en");
  });

  test("a ban holds until the unban, for users the database didn't know yet too", async () => {
    const { dal, users } = setup();
    expect(await users.state(9)).toEqual({ lang: null, banned: false });
    await users.ban(9, "spam");
    expect(await users.state(9)).toEqual({ lang: null, banned: true });
    expect(await dal.find(9)).toMatchObject({ bannedAt: 1000, banReason: "spam" });
    await users.unban(9);
    expect(await users.state(9)).toMatchObject({ banned: false });
    expect(await dal.find(9)).toMatchObject({ bannedAt: null, banReason: null });
  });

  test("blocking the bot and unblocking it", async () => {
    const { dal, users } = setup();
    await users.setBlocked(7, true);
    expect(await dal.find(7)).toMatchObject({ blockedAt: 1000 });
    await users.setBlocked(7, false);
    expect(await dal.find(7)).toMatchObject({ blockedAt: null });
  });
});
