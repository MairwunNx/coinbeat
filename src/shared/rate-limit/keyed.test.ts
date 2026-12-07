import { expect, test } from "bun:test";
import { createFakeClock } from "#shared/time/index.ts";
import { createKeyedLimiter } from "./keyed.ts";

// The fake clock moves on every sleep, so the tests count the waits rather than read the time.
test("each key has a bucket of its own", async () => {
  const clock = createFakeClock();
  const limiter = createKeyedLimiter({ perSecond: 1, burst: 1 }, clock);
  await Promise.all([limiter.acquire(1), limiter.acquire(2), limiter.acquire("3")]);
  expect(clock.sleeps).toEqual([]);
  await limiter.acquire(1);
  expect(clock.sleeps).toEqual([1000]);
});

test("a key forgotten after its bucket refilled starts with a full bucket", async () => {
  const clock = createFakeClock();
  const limiter = createKeyedLimiter({ perSecond: 1, burst: 2 }, clock);
  for (let key = 0; key < 300; key++) await limiter.acquire(key);
  await clock.sleep(2000);
  await limiter.acquire(300);
  await Promise.all([limiter.acquire(0), limiter.acquire(0)]);
  expect(clock.sleeps).toEqual([2000]);
});
