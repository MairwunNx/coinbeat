import { FIAT } from "#entities/fx/index.ts";
import { CATALOG, CRYPTO_QUOTES, catalogCoin } from "#entities/market/index.ts";
import { MAX_COINS } from "#shared/codec/index.ts";
import type { Translate } from "#shared/i18n/index.ts";
import type { InlineKeyboardButton, InlineKeyboardMarkup } from "#shared/telegram/index.ts";
import { shareButton } from "./share.ts";
import type { Wizard } from "./wizards.ts";

// Every wizard button: `nw:c:BTC` toggles a coin, `nw:q:RUB` picks the currency, then next, back, and send.
export const WIZARD_CALLBACK = "nw:";
export const COIN_TAP = "c:";
export const QUOTE_TAP = "q:";

export type Screen = { text: string; parse_mode: "HTML"; reply_markup: InlineKeyboardMarkup };

const rows = (buttons: InlineKeyboardButton[], perRow: number) =>
  Array.from({ length: Math.ceil(buttons.length / perRow) }, (_, row) =>
    buttons.slice(row * perRow, (row + 1) * perRow),
  );
const button = (text: string, tap: string): InlineKeyboardButton => ({ text, callback_data: WIZARD_CALLBACK + tap });
const checked = (on: boolean, text: string) => (on ? `✓ ${text}` : text);

// The first screen: the catalog's coins and the ones the user typed, the picked ones checked.
export const coinsScreen = (wizard: Wizard, t: Translate): Screen => {
  const typed = wizard.coins.filter((symbol) => !catalogCoin(symbol));
  const coin = (symbol: string) => {
    const glyph = catalogCoin(symbol)?.glyph;
    return button(checked(wizard.coins.includes(symbol), glyph ? `${glyph} ${symbol}` : symbol), COIN_TAP + symbol);
  };
  const chosen = wizard.coins.length > 0 ? wizard.coins.join(" · ") : t("wizard.none");
  return {
    text: t("wizard.coins", { chosen }),
    parse_mode: "HTML",
    reply_markup: {
      inline_keyboard: [
        ...rows([...CATALOG.map((info) => info.symbol), ...typed].map(coin), 3),
        [button(t("wizard.next", { count: wizard.coins.length, max: MAX_COINS }), "next")],
      ],
    },
  };
};

// The second screen: fiat, then crypto, the chosen currency checked. With inline mode on, the widget can also go
// straight into another chat.
export const quoteScreen = (wizard: Wizard, t: Translate, share = false): Screen => {
  const coins = wizard.coins.filter((coin) => coin !== wizard.quote);
  const quote = (code: string) => button(checked(wizard.quote === code, code), QUOTE_TAP + code);
  return {
    text: t("wizard.quote", { coins: wizard.coins.join(" · ") }),
    parse_mode: "HTML",
    reply_markup: {
      inline_keyboard: [
        ...rows(FIAT.map(quote), 4),
        CRYPTO_QUOTES.map(quote),
        [button(t("wizard.back"), "back"), button(t("wizard.send"), "send")],
        ...(share && coins.length > 0 ? [[shareButton(t, coins, wizard.quote)]] : []),
      ],
    },
  };
};

export const screenOf = (wizard: Wizard, t: Translate, share = false): Screen =>
  wizard.step === "coins" ? coinsScreen(wizard, t) : quoteScreen(wizard, t, share);
