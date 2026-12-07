// A Telegram user as Coinbeat keeps them. `lang` is the language they chose with /language when `langSource` is
// "manual", else the one their app reported. Times are unix milliseconds.
export type UserRecord = {
  readonly id: number;
  readonly lang: string | null;
  readonly langSource: "auto" | "manual";
  readonly blockedAt: number | null;
  readonly bannedAt: number | null;
  readonly banReason: string | null;
};

// One update from a user: when, and what their app said about them.
export type Seen = {
  readonly id: number;
  readonly lang: string | null;
  readonly isPremium: boolean;
  readonly at: number;
};
