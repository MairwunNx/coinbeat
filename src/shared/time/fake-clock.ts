import type { Clock } from "./clock.ts";

// Time moves only when somebody sleeps, so tests run instantly and see exact timestamps.
export const createFakeClock = (start = 0): Clock & { sleeps: number[] } => {
  let now = start;
  const sleeps: number[] = [];
  return {
    sleeps,
    now: () => now,
    sleep: async (ms) => {
      sleeps.push(ms);
      now += ms;
    },
  };
};
