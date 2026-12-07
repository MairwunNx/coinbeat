import { describe, expect, test } from "bun:test";
import {
  ANSWER_LIMIT,
  decodePeriodAnswer,
  decodePeriodRequest,
  encodePeriodAnswer,
  encodePeriodRequest,
  REQUEST_LIMIT,
} from "./period.ts";

describe("period requests", () => {
  test.each([
    ["BTCh", { symbol: "BTC", period: "h" }],
    ["ETHw", { symbol: "ETH", period: "w" }],
    ["1000SATSy", { symbol: "1000SATS", period: "y" }],
  ])("%s → %o and back", (data, request) => {
    expect(decodePeriodRequest(data)).toEqual(request as never);
    expect(encodePeriodRequest(request as never)).toBe(data);
  });

  test.each(["", "w", "BTC", "BTCd2", "btcw", "BTCx", "BT-Cw", `${"A".repeat(21)}w`])("rejects %p", (data) => {
    expect(decodePeriodRequest(data)).toBeUndefined();
  });

  test("the longest request fits Telegram's limit", () => {
    expect(encodePeriodRequest({ symbol: "A".repeat(20), period: "y" }).length).toBeLessThanOrEqual(REQUEST_LIMIT);
  });
});

describe("period answers", () => {
  const year = Array.from({ length: 122 }, (_, i) => 3959810 + Math.cos(i / 9) * 600000);

  test("a year of points comes back within a step and fits the answer limit", () => {
    const answer = encodePeriodAnswer(year);
    expect(answer.length).toBeLessThanOrEqual(ANSWER_LIMIT);
    const back = decodePeriodAnswer(answer) ?? [];
    const step = (Math.max(...year) - Math.min(...year)) / 255;
    expect(back).toHaveLength(122);
    back.forEach((value, i) => {
      expect(Math.abs(value - (year[i] ?? 0))).toBeLessThan(step);
    });
  });

  test.each(["", "AAAA", "AAAA,1"])("rejects %p", (text) => {
    expect(decodePeriodAnswer(text)).toBeUndefined();
  });
});
