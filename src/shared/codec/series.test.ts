import { describe, expect, test } from "bun:test";
import { packSeries, round, unpackSeries } from "./series.ts";

const wave = (length: number, base: number, swing: number) =>
  Array.from({ length }, (_, i) => base + Math.sin(i / 7) * swing + (i * swing) / length);

describe("packSeries and unpackSeries", () => {
  test.each([
    ["a day of bitcoin in dollars", wave(96, 62000, 800)],
    ["a year of bitcoin in roubles", wave(122, 3959810, 600000)],
    ["an hour of pepe in bitcoin", wave(60, 0.00000367, 0.0000004)],
    ["a stablecoin that barely moves", wave(84, 1, 0.0004)],
  ])("%s survives the trip within a step of 1/255", (_, values) => {
    const { points, low, high } = packSeries(values);
    const step = (high - low) / 255;
    const back = unpackSeries(points, low, high);
    expect(back).toHaveLength(values.length);
    back.forEach((value, i) => {
      expect(Math.abs(value - (values[i] ?? 0))).toBeLessThanOrEqual(step / 2 + Math.abs(low) * 1e-6);
    });
  });

  test("a flat series decodes to its only value", () => {
    const { points, low, high } = packSeries([5, 5, 5]);
    expect(unpackSeries(points, low, high)).toEqual([5, 5, 5]);
  });

  test.each([
    [60, 80],
    [84, 112],
    [90, 120],
    [96, 128],
    [122, 163],
  ])("%i points take %i characters without padding", (length, chars) => {
    const { points } = packSeries(wave(length, 100, 10));
    expect(points).toHaveLength(chars);
    expect(points).not.toContain("=");
  });

  test("the lowest and the highest point keep six significant digits", () => {
    const { low, high } = packSeries([0.000003671234, 62123.456789]);
    expect([low, high]).toEqual([0.00000367123, 62123.5]);
  });
});

describe("round", () => {
  test.each([
    [62123.456789, 6, 62123.5],
    [0.000003671234, 6, 0.00000367123],
    [1543575330, 3, 1540000000],
    [Number.NaN, 6, 0],
    [Number.POSITIVE_INFINITY, 6, 0],
  ])("%p to %i digits → %p", (value, digits, rounded) => {
    expect(round(value, digits)).toBe(rounded);
  });
});
