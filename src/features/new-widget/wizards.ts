import type { Clock } from "#shared/time/index.ts";

// A /new wizard in progress: the coins picked so far in their order, the currency, and the screen it shows.
export type Wizard = { coins: readonly string[]; quote: string; step: "coins" | "quote" };

// A wizard nobody touched for an hour is forgotten: its buttons then ask for a fresh /new.
const FORGET_MS = 3_600_000;

// What the wizard starts with: the coins most people watch. In dollars USDT is a flat line at $1.00, so Solana takes
// its place.
export const presetCoins = (quote: string): readonly string[] =>
  quote === "USD" ? ["BTC", "ETH", "GRAM", "SOL"] : ["BTC", "ETH", "GRAM", "USDT"];

// Open wizards by their message, in memory. The newest wizard of a chat takes the tickers typed into the chat.
export const createWizards = (clock: Clock) => {
  const open = new Map<string, { wizard: Wizard; usedAt: number }>();
  const newest = new Map<number, number>();
  const key = (chatId: number, messageId: number) => `${chatId}:${messageId}`;

  const get = (chatId: number, messageId: number): Wizard | undefined => {
    const entry = open.get(key(chatId, messageId));
    if (!entry || clock.now() - entry.usedAt > FORGET_MS) return undefined;
    entry.usedAt = clock.now();
    return entry.wizard;
  };

  return {
    open: (chatId: number, messageId: number, wizard: Wizard) => {
      for (const [k, { usedAt }] of open) if (clock.now() - usedAt > FORGET_MS) open.delete(k);
      for (const [chat, message] of newest) if (!open.has(key(chat, message))) newest.delete(chat);
      open.set(key(chatId, messageId), { wizard, usedAt: clock.now() });
      newest.set(chatId, messageId);
    },
    get,
    newest: (chatId: number): { messageId: number; wizard: Wizard } | undefined => {
      const messageId = newest.get(chatId);
      const wizard = messageId === undefined ? undefined : get(chatId, messageId);
      return messageId !== undefined && wizard ? { messageId, wizard } : undefined;
    },
    close: (chatId: number, messageId: number) => {
      open.delete(key(chatId, messageId));
      if (newest.get(chatId) === messageId) newest.delete(chatId);
    },
  };
};
createWizards.inject = ["clock"] as const;
export type Wizards = ReturnType<typeof createWizards>;
