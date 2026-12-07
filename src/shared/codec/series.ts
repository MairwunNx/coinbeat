// A series travels as one byte per point between its lowest and highest value, in base64 without padding:
// the 96 points of a day take 128 characters. The widget decodes it with the same functions.
export type Packed = { readonly points: string; readonly low: number; readonly high: number };

// Six significant digits keep a price exact enough for a chart and short on the wire.
export const round = (value: number, digits = 6): number => (Number.isFinite(value) ? +value.toPrecision(digits) : 0);

export const packSeries = (values: readonly number[]): Packed => {
  const low = round(Math.min(...values));
  const high = round(Math.max(...values));
  const span = high - low || 1;
  const bytes = values.map((value) => Math.min(255, Math.max(0, Math.round(((value - low) / span) * 255))));
  return { points: btoa(String.fromCharCode(...bytes)).replace(/=+$/, ""), low, high };
};

export const unpackSeries = (points: string, low: number, high: number): number[] =>
  Array.from(atob(points), (char) => low + ((high - low) * char.charCodeAt(0)) / 255);
