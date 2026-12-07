import { expect, test } from "bun:test";
import { createFakeClock } from "#shared/time/index.ts";
import { createRateLimiter } from "./limiter.ts";

const stamps = async (count: number, limiter: ReturnType<typeof createRateLimiter>, now: () => number) => {
  const times: number[] = [];
  await Promise.all(Array.from({ length: count }, () => limiter.acquire().then(() => times.push(now()))));
  return times;
};

test.each([
  [{ perSecond: 10, burst: 3 }, 5, [0, 0, 0, 100, 200]],
  [{ perSecond: 1, burst: 1 }, 3, [0, 1000, 2000]],
  [{ perSecond: 30, burst: 30 }, 30, Array.from({ length: 30 }, () => 0)],
])("%o lets %p calls out at %p ms", async (rate, count, expected) => {
  const clock = createFakeClock();
  expect(await stamps(count, createRateLimiter(rate, clock), clock.now)).toEqual(expected);
});

test("a pause holds every call until it ends", async () => {
  const clock = createFakeClock();
  const limiter = createRateLimiter({ perSecond: 100, burst: 100 }, clock);
  limiter.pause(5000);
  expect(await stamps(2, limiter, clock.now)).toEqual([5000, 5000]);
});

test("a shorter pause never cuts a longer one", async () => {
  const clock = createFakeClock();
  const limiter = createRateLimiter({ perSecond: 100, burst: 100 }, clock);
  limiter.pause(3000);
  limiter.pause(1000);
  expect(await stamps(1, limiter, clock.now)).toEqual([3000]);
});

test("tokens come back after idle time, up to the burst", async () => {
  const clock = createFakeClock();
  const limiter = createRateLimiter({ perSecond: 10, burst: 2 }, clock);
  await stamps(2, limiter, clock.now);
  await clock.sleep(10_000);
  expect(await stamps(3, limiter, clock.now)).toEqual([10_000, 10_000, 10_100]);
});
