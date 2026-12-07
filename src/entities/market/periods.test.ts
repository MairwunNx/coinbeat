import { describe, expect, test } from "bun:test";
import { fillSlots, slotStarts } from "./periods.ts";

const c = (time: number, close: number) => ({ time, close });

describe("slotStarts", () => {
  test("ends with the latest candle", () => {
    expect(slotStarts(1005, 100, 3)).toEqual([805, 905, 1005]);
  });
});

describe("fillSlots", () => {
  test.each([
    ["one candle per slot", [c(0, 1), c(10, 2), c(20, 3)], [1, 2, 3]],
    ["a gap takes the price before it", [c(0, 1), c(20, 3)], [1, 1, 3]],
    ["slots before the first candle stay empty", [c(10, 2), c(20, 3)], [undefined, 2, 3]],
    [
      "finer candles: the latest one in the slot",
      [c(0, 1), c(5, 1.5), c(10, 2), c(15, 2.5), c(20, 3), c(25, 3.5)],
      [1.5, 2.5, 3.5],
    ],
    ["a candle before the window fills the first slot", [c(-10, 0.5), c(10, 2)], [0.5, 2, 2]],
    ["no candles", [], [undefined, undefined, undefined]],
  ])("%s", (_, candles, values) => {
    expect(fillSlots(candles, [0, 10, 20], 10)).toEqual(values);
  });
});
