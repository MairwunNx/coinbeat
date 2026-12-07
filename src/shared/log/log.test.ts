import { expect, test } from "bun:test";
import { createLog, describeError } from "./log.ts";

const at = new Date("2026-12-07T10:00:00.000Z");

test.each([
  ["debug", 4],
  ["info", 3],
  ["warn", 2],
  ["error", 1],
] as const)("level %s prints %p of four lines", (level, count) => {
  const lines: string[] = [];
  const log = createLog(level, (line) => lines.push(line));
  log.debug("a");
  log.info("b");
  log.warn("c");
  log.error("d");
  expect(lines).toHaveLength(count);
});

test("prints one JSON object per line", () => {
  const lines: string[] = [];
  createLog(
    "info",
    (line) => lines.push(line),
    () => at,
  ).info("update", { type: "message", chat: 42 });
  expect(JSON.parse(lines[0] ?? "")).toEqual({
    time: "2026-12-07T10:00:00.000Z",
    level: "info",
    event: "update",
    type: "message",
    chat: 42,
  });
});

test("describes an error without its query string", () => {
  expect(describeError(new TypeError("fetch failed for https://x/y?token=1"))).toBe(
    "TypeError: fetch failed for https://x/y",
  );
});
