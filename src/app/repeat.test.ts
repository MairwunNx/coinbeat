import { expect, test } from "bun:test";
import { createLog } from "#shared/log/index.ts";
import { repeat } from "./repeat.ts";

test("runs one at a time, keeps the pace, survives a failure, and stops at once", async () => {
  const lines: string[] = [];
  const starts: number[] = [];
  let running = 0;
  let overlapped = false;
  const repeating = repeat(
    "job",
    20,
    async () => {
      starts.push(Date.now());
      overlapped ||= running++ > 0;
      await Bun.sleep(5);
      running--;
      if (starts.length === 2) throw new Error("boom");
    },
    createLog("error", (line) => lines.push(line)),
  );
  await Bun.sleep(70);
  const stopping = Date.now();
  await repeating.stop();
  expect(Date.now() - stopping).toBeLessThan(15);
  expect(overlapped).toBe(false);
  expect(starts.length).toBeGreaterThanOrEqual(3);
  for (let i = 1; i < starts.length; i++) expect((starts[i] ?? 0) - (starts[i - 1] ?? 0)).toBeGreaterThanOrEqual(19);
  expect(JSON.parse(lines[0] ?? "{}")).toMatchObject({ event: "job.failed", error: "Error: boom" });
});
