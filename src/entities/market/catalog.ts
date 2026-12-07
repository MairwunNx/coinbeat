// Coins the bot knows by name, color, and glyph: the widget draws the glyph in a circle of the color. A coin outside
// the catalog still works: the widget gives it a grey circle and its ticker. Adding one changes no widget code.
export type CoinInfo = {
  readonly symbol: string;
  readonly name: string;
  readonly color: string;
  readonly glyph: string;
  // the ticker the coin traded under before a rename: its candles fill the history before the new pair's first one
  readonly formerly?: string;
};

export const CATALOG: readonly CoinInfo[] = [
  { symbol: "BTC", name: "Bitcoin", color: "#f7931a", glyph: "₿" },
  { symbol: "ETH", name: "Ethereum", color: "#627eea", glyph: "Ξ" },
  { symbol: "SOL", name: "Solana", color: "#9945ff", glyph: "◎" },
  { symbol: "XRP", name: "XRP", color: "#0085c0", glyph: "✕" },
  { symbol: "DOGE", name: "Dogecoin", color: "#c2a633", glyph: "Ð" },
  { symbol: "LTC", name: "Litecoin", color: "#345d9d", glyph: "Ł" },
  { symbol: "ADA", name: "Cardano", color: "#0033ad", glyph: "₳" },
  { symbol: "USDT", name: "Tether", color: "#26a17b", glyph: "₮" },
  // Toncoin became Gram in July 2026 at one to one.
  { symbol: "GRAM", name: "Gram", color: "#0098ea", glyph: "◆", formerly: "TON" },
  { symbol: "BNB", name: "BNB", color: "#f0b90b", glyph: "◈" },
  { symbol: "TRX", name: "TRON", color: "#ff060a", glyph: "▽" },
  { symbol: "DOT", name: "Polkadot", color: "#e6007a", glyph: "●" },
];

// Old tickers people still type.
const ALIASES: Readonly<Record<string, string>> = { TON: "GRAM" };

// Cryptocurrencies a widget quotes in. USDT stands for the dollar.
export const CRYPTO_QUOTES = ["BTC", "ETH", "USDT"] as const;

export const isCryptoQuote = (code: string): boolean => (CRYPTO_QUOTES as readonly string[]).includes(code);

// A ticker as the user typed it, `ton` or ` btc `, in the form Coinbeat keeps: GRAM, BTC. Anything but letters and
// digits is no ticker.
export const normalizeSymbol = (input: string): string | undefined => {
  const symbol = input.trim().toUpperCase();
  if (!/^[A-Z0-9]{1,20}$/.test(symbol)) return undefined;
  return ALIASES[symbol] ?? symbol;
};

export const catalogCoin = (symbol: string): CoinInfo | undefined => CATALOG.find((coin) => coin.symbol === symbol);
