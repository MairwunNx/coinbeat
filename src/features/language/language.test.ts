import { expect, test } from "bun:test";
import type { ChatDal } from "#entities/chat/index.ts";
import type { Events } from "#entities/event/index.ts";
import type { Users } from "#entities/user/index.ts";
import type { ChatMemberStatus } from "#shared/telegram/index.ts";
import { createFakeTelegram } from "#shared/telegram/index.ts";
import { createChooseLanguageAction } from "./choose-language.action.ts";
import { createShowLanguagesAction } from "./show-languages.action.ts";

const setup = (status: ChatMemberStatus = "member") => {
  const saved: string[] = [];
  const users = { setLang: async (id: number, lang: string) => void saved.push(`user ${id} ${lang}`) } as Users;
  const chatDal = { setLang: async (id: number, _: string, lang: string) => void saved.push(`chat ${id} ${lang}`) };
  const events = { record: () => {} } as unknown as Events;
  const { telegram, calls } = createFakeTelegram({ getChatMember: () => ({ status }) });
  const choose = createChooseLanguageAction(users, chatDal as unknown as ChatDal, events, telegram);
  return { choose, calls, saved };
};

const tap = { callbackId: "q", userId: 7, chatId: 7, chatType: "private", messageId: 5, lang: "en" } as const;

test("/language shows a button per language, the current one checked", async () => {
  const { telegram, calls } = createFakeTelegram();
  await createShowLanguagesAction(telegram)({ chatId: 7, lang: "ru" });
  expect(calls[0]?.params).toMatchObject({
    text: "Выберите язык бота и новых виджетов. Уже отправленные виджеты сохранят свой.",
    reply_markup: {
      inline_keyboard: [
        [
          { text: "🇬🇧 English", callback_data: "lang:en" },
          { text: "✓ 🇷🇺 Русский", callback_data: "lang:ru" },
        ],
      ],
    },
  });
});

test("a tap in a private chat sets the user's language and answers in it", async () => {
  const { choose, calls, saved } = setup();
  await choose({ ...tap, data: "lang:ru" });
  expect(saved).toEqual(["user 7 ru"]);
  expect(calls.map((call) => call.method)).toEqual(["answerCallbackQuery", "editMessageText"]);
  expect(calls[1]?.params["text"]).toStartWith("Теперь Coinbeat говорит по-русски");
});

test.each([
  ["an admin", "administrator", ["chat -100 ru"]],
  ["the creator", "creator", ["chat -100 ru"]],
  ["a member", "member", []],
] as const)("in a group %s changes the chat's language: %p", async (_, status, expected) => {
  const { choose, calls, saved } = setup(status);
  await choose({ ...tap, chatId: -100, chatType: "supergroup", data: "lang:ru" });
  expect(saved).toEqual([...expected]);
  if (expected.length === 0) {
    expect(calls.at(-1)?.params).toMatchObject({ text: "Only the chat's admins can change its language" });
  }
});

test("a language Coinbeat doesn't speak changes nothing", async () => {
  const { choose, calls, saved } = setup();
  await choose({ ...tap, data: "lang:xx" });
  expect(saved).toEqual([]);
  expect(calls.map((call) => call.method)).toEqual(["answerCallbackQuery"]);
});
