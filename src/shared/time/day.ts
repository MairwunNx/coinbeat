const DAY_MS = 86_400_000;

// A UTC day as `YYYY-MM-DD`: the key of an exchange rate.
export const dayOf = (ms: number): string => new Date(ms).toISOString().slice(0, 10);

export const addDays = (day: string, days: number): string => dayOf(Date.parse(day) + days * DAY_MS);
