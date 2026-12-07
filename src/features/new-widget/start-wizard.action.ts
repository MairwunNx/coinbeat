import { defaultQuote } from "#entities/fx/index.ts";
import { createTranslator } from "#shared/i18n/index.ts";
import type { Telegram } from "#shared/telegram/index.ts";
import { coinsScreen } from "./keyboard.ts";
import { presetCoins, type Wizard, type Wizards } from "./wizards.ts";

export type WizardStart = { readonly chatId: number; readonly lang: string };

// /new without words, or the “Create a widget” button: the wizard opens with the preset coins picked and the
// currency of the user's language.
export const createStartWizardAction =
  (wizards: Wizards, telegram: Telegram) =>
  async ({ chatId, lang }: WizardStart): Promise<void> => {
    const quote = defaultQuote(lang);
    const wizard: Wizard = { coins: presetCoins(quote), quote, step: "coins" };
    const message = await telegram.call("sendMessage", {
      chat_id: chatId,
      ...coinsScreen(wizard, createTranslator(lang)),
    });
    wizards.open(chatId, message.message_id, wizard);
  };
createStartWizardAction.inject = ["newWidgetWizards", "telegram"] as const;
export type StartWizard = ReturnType<typeof createStartWizardAction>;
