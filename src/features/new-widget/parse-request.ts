import { isFiat } from "#entities/fx/index.ts";
import { isCryptoQuote, normalizeSymbol } from "#entities/market/index.ts";
import { MAX_COINS } from "#shared/codec/index.ts";

// The coins of a widget in their order, and its currency when the user named one.
export type WidgetRequest = { readonly coins: readonly string[]; readonly quote: string | undefined };
export type RequestError =
  | { readonly error: "badToken" | "notCurrency"; readonly token: string }
  | { readonly error: "mixedQuotes"; readonly quotes: readonly string[] }
  | { readonly error: "tooMany" | "noCoins" };

// The quick forms of /new: `btc eth rub` (a fiat currency among the coins), `eth/btc` and `btc:rub eth:rub`
// (pairs, any currency). A bare BTC, ETH, or USDT is a coin: only a pair quotes in crypto. Every coin of a widget
// takes one currency, and a coin that is the currency itself drops out. `_` separates like a space, so a /start
// link carries the same words: `new_btc_eth_rub`.
export const parseRequest = (text: string): WidgetRequest | RequestError => {
  const coins: string[] = [];
  const quotes = new Set<string>();
  for (const token of text.split(/[\s,_]+/).filter(Boolean)) {
    const [base = "", quote, ...rest] = token.split(/[/:]/);
    const coin = normalizeSymbol(base);
    if (!coin || rest.length > 0) return { error: "badToken", token };
    if (quote === undefined) {
      if (isFiat(coin)) quotes.add(coin);
      else coins.push(coin);
      continue;
    }
    const code = quote.toUpperCase();
    if (!isFiat(code) && !isCryptoQuote(code)) return { error: "notCurrency", token };
    coins.push(coin);
    quotes.add(code);
  }
  if (quotes.size > 1) return { error: "mixedQuotes", quotes: [...quotes] };
  const [quote] = quotes;
  const unique = [...new Set(coins)].filter((coin) => coin !== quote);
  if (unique.length === 0) return { error: "noCoins" };
  if (unique.length > MAX_COINS) return { error: "tooMany" };
  return { coins: unique, quote };
};
