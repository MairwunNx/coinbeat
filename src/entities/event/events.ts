import type { Clock } from "#shared/time/index.ts";
import { dayOf } from "#shared/time/index.ts";
import type { EventDal } from "./dal.ts";
import type { DailyCount, Event, EventRow } from "./types.ts";

export type Events = ReturnType<typeof createEvents>;

// Events stay 90 days, their daily counts forever.
const KEEP_MS = 90 * 86_400_000;
const PURGE_EVERY_MS = 3_600_000;

// Events wait in memory and `flush` writes them in one batch every few seconds, with their daily counts.
export const createEvents = (eventDal: EventDal, clock: Clock) => {
  let rows: EventRow[] = [];
  let counts = new Map<string, DailyCount>();
  let purgedAt = 0;

  return {
    record: ({ kind, subject = "", userId, chatId, data }: Event) => {
      const at = clock.now();
      rows.push({
        at,
        kind,
        user_id: userId ?? null,
        chat_id: chatId ?? null,
        data: data ? JSON.stringify(data) : null,
      });
      const day = dayOf(at);
      const key = `${day} ${kind} ${subject}`;
      counts.set(key, { day, kind, subject, count: (counts.get(key)?.count ?? 0) + 1 });
    },
    flush: async (): Promise<number> => {
      const batch = { rows, counts: [...counts.values()] };
      rows = [];
      counts = new Map();
      await eventDal.insert(batch.rows);
      await eventDal.addDaily(batch.counts);
      if (clock.now() - purgedAt >= PURGE_EVERY_MS) {
        purgedAt = clock.now();
        await eventDal.deleteBefore(clock.now() - KEEP_MS);
      }
      return batch.rows.length;
    },
  };
};
createEvents.inject = ["eventDal", "clock"] as const;
