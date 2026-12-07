import { expect, test } from "bun:test";
import { createFakeClock } from "#shared/time/index.ts";
import { createTtlCache } from "./ttl-cache.ts";

const setup = () => {
  const clock = createFakeClock(0);
  const cache = createTtlCache<number>(clock);
  let loads = 0;
  const load = (value: number | Error) => async () => {
    loads++;
    if (value instanceof Error) throw value;
    return value;
  };
  return { clock, cache, load, loads: () => loads };
};

test("loads once for callers at the same time", async () => {
  const { cache, load, loads } = setup();
  expect(await Promise.all([cache("k", 10, load(1)), cache("k", 10, load(2))])).toEqual([1, 1]);
  expect(loads()).toBe(1);
});

test("an expired value answers at once while the new one loads", async () => {
  const { cache, load, clock } = setup();
  await cache("k", 10, load(1));
  await clock.sleep(11);
  expect(await cache("k", 10, load(2))).toBe(1);
  await Bun.sleep(0);
  expect(await cache("k", 10, load(3))).toBe(2);
});

test("a failed load is forgotten, a failed reload keeps the old value", async () => {
  const { cache, load, clock } = setup();
  await expect(cache("k", 10, load(new Error("down")))).rejects.toThrow("down");
  expect(await cache("k", 10, load(1))).toBe(1);
  await clock.sleep(11);
  expect(await cache("k", 10, load(new Error("down")))).toBe(1);
  await Bun.sleep(0);
  expect(await cache("k", 10, load(5))).toBe(1);
  await Bun.sleep(0);
  expect(await cache("k", 10, load(6))).toBe(5);
});
