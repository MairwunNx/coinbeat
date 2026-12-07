// The bot writes numbers the way a language does with Bun's full Intl and hands the widget what Telegram's Intl gets
// wrong: the currency symbol and its place, and the short form of big numbers. Telegram's Intl knows the separators
// and digits of every language, but writes “RUB” for “₽” outside Russian and has no compact notation.

const NUMBER_PARTS = new Set(["integer", "group", "decimal", "fraction"]);

const around = (parts: Intl.NumberFormatPart[]): [string, string] => {
  const first = parts.findIndex((part) => NUMBER_PARTS.has(part.type));
  const last = parts.findLastIndex((part) => NUMBER_PARTS.has(part.type));
  const text = (from: number, to?: number) =>
    parts
      .slice(from, to)
      .map((part) => part.value)
      .join("");
  return [text(0, first), text(last + 1)];
};

// What goes before and after a price: “$” and “”, “” and “ ₽”, “” and “ BTC” for a crypto quote.
export const affixesOf = (lang: string, quote: string, crypto: boolean): [string, string] => {
  if (crypto) return ["", ` ${quote}`];
  const format = new Intl.NumberFormat(lang, { style: "currency", currency: quote, currencyDisplay: "narrowSymbol" });
  return around(format.formatToParts(1));
};

// The units a language shortens big numbers with, the largest first: `12 трлн;9 млрд;6 млн;3 тыс.`,
// `12万亿;8亿;4万`, `13 नील;11 ख॰;…`. Each is a power of ten and the word after the number. The widget picks
// the largest one under a number and writes the number with its own separators and digits.
export const unitsOf = (lang: string): string => {
  const format = new Intl.NumberFormat(lang, { notation: "compact", numberingSystem: "latn" });
  const units = new Map<number, string>();
  for (let power = 3; power <= 15; power++) {
    const parts = format.formatToParts(10 ** power);
    const number = Number(
      parts
        .filter((part) => part.type === "integer")
        .map((part) => part.value)
        .join(""),
    );
    const [before, after] = around(parts);
    const base = power - Math.round(Math.log10(number));
    if (before + after && !units.has(base)) units.set(base, before + after);
  }
  return [...units]
    .reverse()
    .map(([base, unit]) => `${base}${unit.replace(/[,|;]/g, "")}`)
    .join(";");
};
