import type { Period, WidgetData } from "#shared/codec/index.ts";
import { LANG } from "./labels.ts";

// Numbers and dates follow the widget's language. Telegram's Intl writes its separators and digits right but ignores
// maximumSignificantDigits, so below 1 the widget counts four significant digits itself. The currency symbol and the
// units of big numbers come from the bot: «3 959 810,00 ₽», “$62.27”, “78,9 трлн ₽”, “0.03119 BTC”.
const number = (value: number, most: number, least: number) =>
  new Intl.NumberFormat(LANG, { minimumFractionDigits: least, maximumFractionDigits: most }).format(value);

// From four zeros after the separator on, the zeros collapse into a small grey count: 0.0₅367 $. It's a <small>
// with its own style: system fonts draw Unicode subscripts at full size.
const collapseZeros = (text: string) =>
  text.replace(/([.,])(0{4,})/, (_, separator: string, zeros: string) => `${separator}0<small>${zeros.length}</small>`);

// HTML: the result may hold a <small>. Short, from a million on, a number takes the largest unit under it:
// “3,87 млн ₽”, “79,85 трлн ₽”, “345,6亿”. The live price is never short.
export const money = (value: number, data: WidgetData, short?: boolean): string => {
  const unit = short && value >= 1e6 && data.u.find((u) => value >= 10 ** Number.parseInt(u));
  return (
    data.pre +
    (unit
      ? number(value / 10 ** Number.parseInt(unit), 2, 0) + unit.replace(/^\d+/, "")
      : collapseZeros(
          value >= 1 || !value ? number(value, 2, 2) : number(value, 3 - Math.floor(Math.log10(value)), 0),
        )) +
    data.suf
  );
};

// A point's moment: the time within a day, the day and the hour within a month, the month within a year.
export const moment = (seconds: number, period: Period): string =>
  new Date(seconds * 1000).toLocaleString(
    LANG,
    period === "y"
      ? { month: "short", year: "numeric" }
      : period === "w" || period === "m"
        ? { day: "numeric", month: "short", hour: "numeric" }
        : { timeStyle: "short" },
  );
