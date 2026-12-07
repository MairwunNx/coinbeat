import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { TEST_DATABASES } from "#shared/db/index.ts";
import { createChatDal } from "./dal.ts";
import { openChatDatabase } from "./fixtures/schema.ts";

describe.each(TEST_DATABASES)("chats on %s", (_, url) => {
  let db: Awaited<ReturnType<typeof openChatDatabase>>;
  beforeEach(async () => {
    db = await openChatDatabase(url);
  });
  afterEach(() => db.close());

  const times = async () => {
    const [row] = await db.sql`SELECT joined_at, left_at FROM chats`;
    return [row.joined_at, row.left_at].map((value: unknown) => (value === null ? null : Number(value)));
  };

  test("joining, leaving, and joining again", async () => {
    const chats = createChatDal(db);
    await chats.saveMembership(-100, "group", true, 1);
    expect(await times()).toEqual([1, null]);
    await chats.saveMembership(-100, "supergroup", false, 2);
    expect(await times()).toEqual([1, 2]);
    await chats.saveMembership(-100, "supergroup", true, 3);
    expect(await times()).toEqual([3, null]);
    expect(await chats.find(-100)).toEqual({ id: -100, type: "supergroup", lang: null });
  });

  test("a chat keeps its language through its membership", async () => {
    const chats = createChatDal(db);
    expect(await chats.find(-100)).toBeUndefined();
    await chats.setLang(-100, "group", "ru");
    await chats.saveMembership(-100, "group", true, 1);
    expect(await chats.find(-100)).toEqual({ id: -100, type: "group", lang: "ru" });
  });
});
