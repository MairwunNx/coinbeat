import { isFiat } from "#entities/fx/index.ts";
import { CATALOG } from "#entities/market/index.ts";
import type { WidgetConfig } from "#entities/widget/index.ts";
import type { Language } from "#shared/i18n/index.ts";
import { parseRequest } from "./parse-request.ts";
import { presetCoins } from "./wizards.ts";

const SINGLES = 3;

// The widgets an inline query offers, the one its words ask for first: the preset when there are no words, nothing
// first when the words make no widget. Then the preset and the catalog's first coins alone, in the same currency.
export const inlineConfigs = (text: string, fallbackQuote: string, lang: Language): WidgetConfig[] => {
  const request = text.trim() ? parseRequest(text) : { coins: undefined, quote: undefined };
  if ("error" in request) return [];
  const quote = request.quote ?? fallbackQuote;
  const offers = [
    request.coins ?? presetCoins(quote),
    presetCoins(quote),
    ...CATALOG.slice(0, SINGLES).map((coin) => [coin.symbol]),
  ].map((coins) => coins.filter((coin) => coin !== quote));
  const seen = new Set<string>();
  return offers.flatMap((coins) => {
    const key = coins.join(",");
    if (coins.length === 0 || seen.has(key)) return [];
    seen.add(key);
    return [{ coins, quote, lang }];
  });
};

// `/start new_btc_eth_rub`: the button above the results opens the bot with the same widget. A crypto quote needs
// a pair, and a start parameter can't hold `/`, so that one opens the wizard.
export const startParameter = ({ coins, quote }: WidgetConfig): string =>
  isFiat(quote)
    ? ["new", ...coins, quote]
        .join("_")
        .toLowerCase()
        .replaceAll(/[^a-z0-9_]/g, "")
    : "new";
