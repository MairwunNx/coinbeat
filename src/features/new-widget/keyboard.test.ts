import { expect, test } from "bun:test";
import { createTranslator } from "#shared/i18n/index.ts";
import { quoteScreen } from "./keyboard.ts";

const t = createTranslator("en");
const wizard = { coins: ["BTC", "ETH", "USDT"], quote: "USDT", step: "quote" } as const;
const shared = (share: boolean) =>
  quoteScreen(wizard, t, share)
    .reply_markup.inline_keyboard.flat()
    .flatMap((button) =>
      button.switch_inline_query_chosen_chat ? [button.switch_inline_query_chosen_chat.query] : [],
    );

test("with inline mode on, the currency screen sends the coins on to another chat, without the currency coin", () => {
  expect(shared(true)).toEqual(["btc/usdt eth/usdt"]);
  expect(shared(false)).toEqual([]);
});
