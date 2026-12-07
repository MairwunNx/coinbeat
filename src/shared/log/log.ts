import type { LogLevel } from "#shared/config/index.ts";

export type Fields = Readonly<Record<string, string | number | boolean | null | undefined>>;
type Write = (event: string, fields?: Fields) => void;
export type Log = Readonly<Record<LogLevel, Write>>;

const RANK: Readonly<Record<LogLevel, number>> = { debug: 0, info: 1, warn: 2, error: 3 };

// One JSON object per line on stdout. Callers pass ids, counts, and kinds, never tokens or message texts.
export const createLog = (
  level: LogLevel,
  print: (line: string) => void = console.log,
  now = () => new Date(),
): Log => {
  const writer =
    (at: LogLevel): Write =>
    (event, fields = {}) => {
      if (RANK[at] < RANK[level]) return;
      print(JSON.stringify({ time: now().toISOString(), level: at, event, ...fields }));
    };
  return { debug: writer("debug"), info: writer("info"), warn: writer("warn"), error: writer("error") };
};

// Error messages from fetch and drivers may carry URLs. Keep the class and the message without query strings.
export const describeError = (error: unknown): string => {
  if (!(error instanceof Error)) return String(error);
  return `${error.name}: ${error.message.replace(/\?[^\s]*/g, "")}`;
};
