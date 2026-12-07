import { decodePeriodAnswer, PERIOD_SECONDS, type Period, type WidgetCoin } from "#shared/codec/index.ts";
import type { Series } from "./chart.ts";
import type { TelegramWidget } from "./telegram.ts";

type Answer = { readonly t: number; readonly s: string };

// The message's localStorage can be missing or full: the widget then simply asks again.
export const read = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const store = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {}
};

// Answers live in memory and in localStorage under `<quote><SYM><period>`, fresh for a hundredth of the period.
const answers: Record<string, Answer> = {};

// The day comes with the widget's data, any other period needs the bot's answer. The last point is the live price.
export const seriesOf = (coin: WidgetCoin, quote: string, period: Period): Series | undefined => {
  if (period === "d") return coin;
  const answer = answers[quote + coin.sym + period];
  const v = answer && decodePeriodAnswer(answer.s);
  if (!v) return undefined;
  v[v.length - 1] = coin.p;
  return { p: coin.p, ch: (coin.p / (v[0] ?? coin.p) - 1) * 100, lo: Math.min(...v), hi: Math.max(...v), v };
};

// Asks the bot for a period unless an answer is at hand. Resolves once the answer is in, or isn't coming.
export const fetchPeriod = (
  widget: TelegramWidget,
  quote: string,
  symbol: string,
  period: Period,
): Promise<void> | undefined => {
  const key = quote + symbol + period;
  if (period === "d" || answers[key]) return undefined;
  try {
    const saved = JSON.parse(read(key) ?? "0") as Answer | null;
    if (saved && Date.now() - saved.t < PERIOD_SECONDS[period] * 10) {
      answers[key] = saved;
      return undefined;
    }
  } catch {}
  return widget.request(symbol + period).then(
    ({ result }) => {
      if (!result) return;
      answers[key] = { t: Date.now(), s: result };
      store(key, JSON.stringify(answers[key]));
    },
    () => {},
  );
};
