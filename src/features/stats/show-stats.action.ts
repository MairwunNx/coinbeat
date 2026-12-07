import { createTranslator } from "#shared/i18n/index.ts";
import { escapeHtml, type Telegram } from "#shared/telegram/index.ts";
import { type Clock, dayOf } from "#shared/time/index.ts";
import type { StatsData, StatsQueries } from "./db/queries.ts";

export type StatsRequest = { readonly userId: number; readonly chatId: number; readonly lang: string };

const sum = (daily: StatsData["daily"], kind: string, since: string) =>
  daily.filter((row) => row.kind === kind && row.day >= since).reduce((total, row) => total + row.count, 0);

// /stats, for the admins in TELEGRAM_ADMIN_IDS. To everybody else it doesn't exist: the action returns false.
export const createShowStatsAction =
  (statsQueries: StatsQueries, telegram: Telegram, clock: Clock, adminIds: readonly number[], version: string) =>
  async ({ userId, chatId, lang }: StatsRequest): Promise<boolean> => {
    if (!adminIds.includes(userId)) return false;
    const t = createTranslator(lang);
    const numbers = new Intl.NumberFormat(lang);
    const stats = await statsQueries(clock.now());
    const list = (pairs: readonly (readonly [string, number])[]) =>
      pairs.length === 0
        ? t("stats.none")
        : pairs.map(([name, n]) => `${escapeHtml(name)} ${numbers.format(n)}`).join(", ");
    const commands = new Map<string, number>();
    for (const row of stats.daily) {
      if (row.kind === "command") commands.set(`/${row.subject}`, (commands.get(`/${row.subject}`) ?? 0) + row.count);
    }
    const today = dayOf(clock.now());
    const { users, sends } = stats;
    const text = t("stats.text", {
      version,
      users: users["total"] ?? 0,
      usersDay: users["day"] ?? 0,
      usersWeek: users["week"] ?? 0,
      usersNew: users["fresh"] ?? 0,
      blocked: users["blocked"] ?? 0,
      banned: users["banned"] ?? 0,
      widgets: stats.widgets["active"] ?? 0,
      widgetsTotal: stats.widgets["total"] ?? 0,
      sends: sends["total"] ?? 0,
      sendsDay: sends["day"] ?? 0,
      sendsWeek: sends["week"] ?? 0,
      sendsInline: sends["inline"] ?? 0,
      errorsDay: sum(stats.daily, "error", today),
      errorsWeek: sum(stats.daily, "error", ""),
      errors: stats.errors,
      coins: list(stats.coins),
      quotes: list(stats.quotes),
      commands: list([...commands].sort((a, b) => b[1] - a[1])),
    });
    await telegram.call("sendMessage", { chat_id: chatId, text, parse_mode: "HTML" });
    return true;
  };
createShowStatsAction.inject = ["statsQueries", "telegram", "clock", "adminIds", "version"] as const;
export type ShowStats = ReturnType<typeof createShowStatsAction>;
