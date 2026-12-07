import { defaultQuote } from "#entities/fx/index.ts";
import { NoMarketData } from "#entities/market/index.ts";
import type { Users } from "#entities/user/index.ts";
import type { WidgetConfig } from "#entities/widget/index.ts";
import { createTranslator, toLanguage } from "#shared/i18n/index.ts";
import {
  type InlineQuery,
  type InlineQueryResultArticle,
  type Telegram,
  TelegramError,
} from "#shared/telegram/index.ts";
import type { Clock } from "#shared/time/index.ts";
import { inlineConfigs, startParameter } from "./inline-configs.ts";
import type { PrepareWidget } from "./prepare-widget.action.ts";
import { shareKeyboard } from "./share.ts";

// Telegram asks again on every key the user types. A widget is made only for the words they stopped at.
export const SETTLE_MS = 700;
const CACHE_SECONDS = 10;

// `@CoinbeatBot btc eth rub` in any chat: the widget the words ask for, read the way /new reads them, then the preset
// and single coins in the same currency. A widget nobody made yet is made for the first result only, so the other
// results are the ones that exist. When the first can't be made – the user never opened the bot, Telegram keeps
// widgets out of inline mode here, no exchange trades the coin – a button opens the bot with the same words.
export const createAnswerInlineQueryAction = (
  prepareWidget: PrepareWidget,
  users: Users,
  telegram: Telegram,
  clock: Clock,
) => {
  const newest = new Map<number, string>();
  const answer = (
    query: InlineQuery,
    results: InlineQueryResultArticle[],
    button?: { text: string; start_parameter: string },
  ) =>
    telegram.call("answerInlineQuery", {
      inline_query_id: query.id,
      results,
      cache_time: CACHE_SECONDS,
      is_personal: true,
      ...(button && { button }),
    });

  // Waits for the user to stop typing. False when a newer query took over: it gets the answer instead.
  const settled = async (query: InlineQuery) => {
    newest.set(query.from.id, query.id);
    await clock.sleep(SETTLE_MS);
    if (newest.get(query.from.id) !== query.id) return false;
    newest.delete(query.from.id);
    return true;
  };

  const make = async (config: WidgetConfig, userId: number) => {
    try {
      return await prepareWidget(config, userId);
    } catch (error) {
      if (error instanceof TelegramError || error instanceof NoMarketData) return undefined;
      throw error;
    }
  };

  return async (query: InlineQuery): Promise<void> => {
    const { from } = query;
    // Channels refuse widgets, and a banned user gets nothing.
    if (query.chat_type === "channel" || (await users.state(from.id)).banned) return void (await answer(query, []));
    const lang = await users.langOf(from);
    const t = createTranslator(lang);
    const configs = inlineConfigs(query.query, defaultQuote(lang), toLanguage(lang));
    const ids = await Promise.all(configs.map((config) => prepareWidget(config)));
    const [first] = configs;
    if (first && !ids[0]) {
      if (!(await settled(query))) return;
      ids[0] = await make(first, from.id);
    }
    const results = configs.flatMap((config, i): InlineQueryResultArticle[] => {
      const id = ids[i];
      if (!id) return [];
      const { coins, quote } = config;
      return [
        {
          type: "article",
          id,
          title: coins.join(" · "),
          description: t("inline.description", { quote }),
          input_message_content: { widget_id: id },
          reply_markup: shareKeyboard(t, coins, quote),
        },
      ];
    });
    const button = first && !ids[0] ? { text: t("inline.create"), start_parameter: startParameter(first) } : undefined;
    await answer(query, results, button);
  };
};
createAnswerInlineQueryAction.inject = ["prepareWidgetAction", "users", "telegram", "clock"] as const;
export type AnswerInlineQuery = ReturnType<typeof createAnswerInlineQueryAction>;
