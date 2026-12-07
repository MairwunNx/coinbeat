import type { Language } from "#shared/i18n/index.ts";

// What a widget shows: one to four coins in one quote currency, its labels in one language.
export type WidgetConfig = {
  readonly coins: readonly string[];
  readonly quote: string;
  readonly lang: Language;
};

// A shared widget Telegram keeps under `id`: one per config and build, sent again to everybody who asks for it.
export type SharedWidget = WidgetConfig & { readonly id: string };

// One message that shows a shared widget.
export type WidgetSend = {
  readonly widgetId: string;
  readonly chatId: number;
  readonly messageId: number;
  readonly sentBy: number | undefined;
  readonly at: number;
};

// One message sent through inline mode. Telegram names it only when it carries a keyboard.
export type InlineSend = {
  readonly widgetId: string;
  readonly inlineMessageId: string | undefined;
  readonly sentBy: number;
  readonly at: number;
};
