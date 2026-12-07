import type { Period } from "#shared/codec/index.ts";

// Numbers and dates follow the viewer's language, the symbol follows the widget's currency:
// «3 959 810,00 ₽», “$62.27”, „43.895,90 €“, “0.03119 BTC”.
export const lang = navigator.language || "en";

// From four zeros after the separator on, the zeros collapse into a small grey count: 0.0₅367 $. It's a <small>
// with its own style: system fonts draw Unicode subscripts at full size.
const collapseZeros = (text: string) =>
  text.replace(/([.,])(0{4,})/, (_, separator: string, zeros: string) => `${separator}0<small>${zeros.length}</small>`);

// HTML: the result may hold a <small>.
export const money = (value: number, quote: string, crypto: boolean, compact = false): string => {
  const options: Intl.NumberFormatOptions = compact
    ? { notation: "compact", maximumFractionDigits: 2 }
    : value >= 1
      ? { minimumFractionDigits: 2 }
      : { maximumSignificantDigits: 4 };
  if (!crypto) {
    options.style = "currency";
    options.currency = quote;
    options.currencyDisplay = "narrowSymbol";
  }
  const text = collapseZeros(new Intl.NumberFormat(lang, options).format(value));
  return crypto ? `${text} ${quote}` : text;
};

// A point's moment: the time within a day, the day and the hour within a month, the month within a year.
export const moment = (seconds: number, period: Period): string =>
  new Date(seconds * 1000).toLocaleString(
    lang,
    period === "y"
      ? { month: "short", year: "numeric" }
      : period === "w" || period === "m"
        ? { day: "numeric", month: "short", hour: "numeric" }
        : { timeStyle: "short" },
  );
