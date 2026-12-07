// Something that happened: a command, a block, a ban, an error. `subject` says which one: the command's name, the
// error's place. Every event also counts in its day's `daily_stats` under its kind and subject.
export type Event = {
  readonly kind: string;
  readonly subject?: string;
  readonly userId?: number;
  readonly chatId?: number;
  readonly data?: Readonly<Record<string, string | number | boolean>>;
};

export type EventRow = {
  readonly at: number;
  readonly kind: string;
  readonly user_id: number | null;
  readonly chat_id: number | null;
  readonly data: string | null;
};

export type DailyCount = {
  readonly day: string;
  readonly kind: string;
  readonly subject: string;
  readonly count: number;
};
