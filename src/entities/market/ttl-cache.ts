import type { Clock } from "#shared/time/index.ts";

// Keeps a value for `ttl` and loads it once for everybody who asks at the same time. An expired value still
// answers at once while a new one loads behind it: a chart a few minutes old beats a wait. A failed load is
// forgotten, so the next ask tries again.
export const createTtlCache = <T>(clock: Clock) => {
  type Entry = { value: Promise<T>; until: number; loading?: Promise<T> };
  const entries = new Map<string, Entry>();

  return (key: string, ttl: number, load: () => Promise<T>): Promise<T> => {
    const entry = entries.get(key);
    if (entry && entry.until > clock.now()) return entry.value;
    if (entry) {
      entry.loading ??= load()
        .then((value) => {
          entries.set(key, { value: Promise.resolve(value), until: clock.now() + ttl });
          return value;
        })
        .catch(() => entry.value)
        .finally(() => {
          delete entry.loading;
        });
      return entry.value;
    }
    const value = load();
    entries.set(key, { value, until: clock.now() + ttl });
    value.catch(() => {
      if (entries.get(key)?.value === value) entries.delete(key);
    });
    return value;
  };
};
