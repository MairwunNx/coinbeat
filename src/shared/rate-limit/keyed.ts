import type { Clock } from "#shared/time/index.ts";
import { createRateLimiter, type Rate, type RateLimiter } from "./limiter.ts";

export type KeyedLimiter = { acquire: (key: number | string) => Promise<void> };

// A token bucket per key, made on its first call. A bucket idle long enough to refill is the same as a new one, so
// it leaves the memory once there are many.
const PRUNE_ABOVE = 256;

export const createKeyedLimiter = (rate: Rate, clock: Clock): KeyedLimiter => {
  const buckets = new Map<number | string, { limiter: RateLimiter; usedAt: number }>();
  const refillMs = (rate.burst / rate.perSecond) * 1000;

  const prune = () => {
    for (const [key, { usedAt }] of buckets) if (clock.now() - usedAt >= refillMs) buckets.delete(key);
  };

  return {
    acquire: (key) => {
      if (buckets.size > PRUNE_ABOVE) prune();
      let bucket = buckets.get(key);
      if (!bucket) {
        bucket = { limiter: createRateLimiter(rate, clock), usedAt: 0 };
        buckets.set(key, bucket);
      }
      const { limiter } = bucket;
      bucket.usedAt = Number.POSITIVE_INFINITY;
      const turn = limiter.acquire();
      // Idle counts from the last call that went out, not from the one that asked.
      void turn.then(() => {
        const current = buckets.get(key);
        if (current?.limiter === limiter) current.usedAt = clock.now();
      });
      return turn;
    },
  };
};
