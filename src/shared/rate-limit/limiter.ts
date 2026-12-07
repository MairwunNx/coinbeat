import type { Clock } from "#shared/time/index.ts";

export type RateLimiter = {
  // Resolves when a call may go out. Calls go out in the order they asked.
  acquire: () => Promise<void>;
  // Holds every call for a while: Telegram said `retry_after`.
  pause: (ms: number) => void;
};

export type Rate = { perSecond: number; burst: number };

// A token bucket: `burst` calls at once, then `perSecond` on average.
export const createRateLimiter = ({ perSecond, burst }: Rate, clock: Clock): RateLimiter => {
  let tokens = burst;
  let refilledAt = clock.now();
  let pausedUntil = 0;
  let queue: Promise<void> = Promise.resolve();

  const refill = () => {
    const now = clock.now();
    tokens = Math.min(burst, tokens + ((now - refilledAt) / 1000) * perSecond);
    refilledAt = now;
  };

  const take = async () => {
    for (;;) {
      const paused = pausedUntil - clock.now();
      if (paused > 0) {
        await clock.sleep(paused);
        continue;
      }
      refill();
      if (tokens >= 1) {
        tokens -= 1;
        return;
      }
      await clock.sleep(Math.ceil(((1 - tokens) / perSecond) * 1000));
    }
  };

  return {
    acquire: () => {
      const turn = queue.then(take);
      queue = turn;
      return turn;
    },
    pause: (ms) => {
      pausedUntil = Math.max(pausedUntil, clock.now() + ms);
    },
  };
};
createRateLimiter.inject = ["rate", "clock"] as const;
