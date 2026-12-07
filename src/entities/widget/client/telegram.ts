// The part of Telegram's widget runtime (Bot API 10.4) the widget uses.
export type TelegramWidget = {
  readonly publicData: string | null;
  readonly HapticFeedback: { selectionChanged(): void };
  onEvent(type: "publicDataChanged", handler: () => void): void;
  watchPublicData(): void;
  ready(): void;
  request(data: string): Promise<{ result?: string }>;
};

declare global {
  interface Window {
    readonly TelegramWidget: TelegramWidget;
  }
}
