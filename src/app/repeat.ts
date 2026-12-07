import { describeError, type Log } from "#shared/log/index.ts";

export type Repeating = { stop: () => Promise<void> };

// Runs `task` every `ms`, counted from the start of one run to the start of the next, never two runs at once: a run
// longer than `ms` is followed at once by the next. `stop` resolves when the run in progress ends.
export const repeat = (name: string, ms: number, task: () => Promise<void>, log: Log): Repeating => {
  let stopped = false;
  let timer: Timer | undefined;
  let wake = () => {};

  const loop = (async () => {
    while (!stopped) {
      const start = Date.now();
      try {
        await task();
      } catch (error) {
        log.error(`${name}.failed`, { error: describeError(error) });
      }
      const wait = start + ms - Date.now();
      if (wait > 0 && !stopped) {
        await new Promise<void>((resolve) => {
          wake = resolve;
          timer = setTimeout(resolve, wait);
        });
      }
    }
  })();

  return {
    stop: () => {
      stopped = true;
      clearTimeout(timer);
      wake();
      return loop;
    },
  };
};
