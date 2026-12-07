import { defaultQuote, FIAT } from "#entities/fx/index.ts";
import { CRYPTO_QUOTES } from "#entities/market/index.ts";
import { createTranslator, type Translate, toLanguage } from "#shared/i18n/index.ts";
import { escapeHtml, type Telegram } from "#shared/telegram/index.ts";
import type { DeliverWidget } from "./deliver-widget.action.ts";
import { parseRequest, type RequestError } from "./parse-request.ts";
import type { StartWizard } from "./start-wizard.action.ts";

export type NewWidgetRequest = {
  readonly chatId: number;
  readonly userId: number;
  readonly lang: string;
  readonly args: string; // what follows /new: `btc eth rub`, or nothing for the wizard
  readonly via: "command" | "link";
};

const explain = (problem: RequestError, t: Translate): string => {
  switch (problem.error) {
    case "badToken":
      return t("new.badToken", { token: escapeHtml(problem.token) });
    case "notCurrency":
      return t("new.notCurrency", { token: escapeHtml(problem.token), currencies: [...FIAT, ...CRYPTO_QUOTES] });
    case "mixedQuotes":
      return t("new.mixedQuotes", { quotes: problem.quotes });
    default:
      return t(problem.error === "tooMany" ? "new.tooMany" : "new.noCoins");
  }
};

// /new: without words the wizard, with words a quick form that sends the widget at once, or says what's wrong
// with examples that work. No currency named means the currency of the user's language.
export const createNewWidgetAction =
  (startWizard: StartWizard, deliverWidget: DeliverWidget, telegram: Telegram) =>
  async ({ chatId, userId, lang, args, via }: NewWidgetRequest): Promise<void> => {
    if (!args.trim()) return startWizard({ chatId, lang });
    const request = parseRequest(args);
    if ("error" in request) {
      const t = createTranslator(lang);
      const text = `${explain(request, t)}\n\n${t("new.usage")}`;
      await telegram.call("sendMessage", { chat_id: chatId, text, parse_mode: "HTML" });
      return;
    }
    const quote = request.quote ?? defaultQuote(lang);
    await deliverWidget({ chatId, userId, coins: request.coins, quote, lang: toLanguage(lang) }, via);
  };
createNewWidgetAction.inject = ["startWizardAction", "deliverWidgetAction", "telegram"] as const;
export type NewWidget = ReturnType<typeof createNewWidgetAction>;
