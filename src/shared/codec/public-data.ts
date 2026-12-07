import { affixesOf, unitsOf } from "./money.ts";
import { packSeries, round, unpackSeries } from "./series.ts";

// What the bot puts into a widget's public_data, one coin per `|` section:
// `<t>,<quote>,<prefix>,<suffix>,<units>|<SYM>,<price>,<chg24%>,<low>,<high>,<mcap>,<vol24>,<points>,<name>,<color>,<glyph>|…`
// t is the unix time of the last point, the points are the day: 96 of 15 minutes. The prefix and the suffix go around
// every price, the units shorten big numbers (see unitsOf), both in the widget's language.
// Widgets already sent keep their code: a new field goes at the end of its record, never in between.
export const PUBLIC_DATA_LIMIT = 1024;
export const MAX_COINS = 4;

export type CoinInput = {
  readonly symbol: string;
  readonly price: number;
  readonly change: number;
  readonly marketCap: number;
  readonly volume: number;
  readonly series: readonly number[];
  readonly name?: string;
  readonly color?: string;
  readonly glyph?: string;
};

export type WidgetInput = {
  readonly time: number;
  readonly quote: string;
  readonly crypto: boolean;
  readonly coins: readonly CoinInput[];
};

// The decoded data, as the widget's script reads it. The script carries every property name, and each byte counts
// against Telegram's 4096, so the names are short.
export type WidgetCoin = {
  sym: string;
  // the live price and its change over 24 hours, in percent
  p: number;
  ch: number;
  // the day's lowest and highest points, and the points themselves: the last one is the live price
  lo: number;
  hi: number;
  v: number[];
  cap: number;
  vol: number;
  // the name, the circle's colour, and the glyph in it
  nm: string;
  bg: string;
  gl: string;
};

// q is the quote. pre and suf go around every price: “$” and “”, “” and “ ₽”. u holds the units of big numbers, each
// a power of ten and its word, the largest first: “12 трлн”, “9 млрд”, …
export type WidgetData = {
  t: number;
  q: string;
  pre: string;
  suf: string;
  u: string[];
  cs: WidgetCoin[];
};

// A comma or a bar inside a name would split the record.
const clean = (text = "") => text.replace(/[,|]/g, "");

const encodeCoin = (coin: CoinInput): string => {
  const { points, low, high } = packSeries(coin.series);
  return [
    coin.symbol,
    round(coin.price),
    coin.change.toFixed(2),
    low,
    high,
    round(coin.marketCap, 3),
    round(coin.volume, 3),
    points,
    clean(coin.name),
    clean(coin.color).replace("#", ""),
    clean(coin.glyph),
  ].join(",");
};

// The prices are written the way `lang` writes them.
export const encodePublicData = (data: WidgetInput, lang: string): string => {
  const [prefix, suffix] = affixesOf(lang, data.quote, data.crypto);
  const head = [data.time, data.quote, clean(prefix), clean(suffix), unitsOf(lang)].join(",");
  return [head, ...data.coins.map(encodeCoin)].join("|");
};

// A coin the bot has no catalog entry for gets a grey circle with its first letter and its ticker for a name.
// The last point of the day is the live price.
// The fields of a coin's record. The last three are empty or missing for a coin outside the catalog.
type Fields = [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string?,
  string?,
  string?,
];

const decodeCoin = (record: string): WidgetCoin => {
  const [sym, price, change, low, high, cap, vol, points, name, color, glyph] = record.split(",") as Fields;
  const v = unpackSeries(points, +low, +high);
  v[v.length - 1] = +price;
  return {
    sym,
    p: +price,
    ch: +change,
    lo: +low,
    hi: +high,
    v,
    cap: +cap,
    vol: +vol,
    nm: name || sym,
    bg: `#${color || "888"}`,
    gl: glyph || sym.charAt(0),
  };
};

export const decodePublicData = (text: string | null | undefined): WidgetData | undefined => {
  if (!text) return undefined;
  const [head = "", ...records] = text.split("|");
  const [time, quote, pre = "", suf = "", units = ""] = head.split(",") as [string, string, string?, string?, string?];
  return { t: +time, q: quote, pre, suf, u: units.split(";"), cs: records.map(decodeCoin) };
};
