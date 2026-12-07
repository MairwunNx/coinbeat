// The chart's geometry: 120 px high, the line ends 12 px before the right edge to leave room for the live dot.
export const HEIGHT = 120;

// A period of a coin: the live price, its change, the lowest and the highest point, and the points.
export type Series = {
  readonly p: number;
  readonly ch: number;
  readonly lo: number;
  readonly hi: number;
  readonly v: readonly number[];
};

export const y = (s: Series, value: number): number => 12 + (1 - (value - s.lo) / (s.hi - s.lo || 1)) * (HEIGHT - 20);

export const x = (s: Series, index: number, width: number): number => (index * (width - 12)) / (s.v.length - 1);

// The point under a finger or a pointer at px.
// The scrubbing line and dot at a point.
export const scrubber = (left: number, top: number): string =>
  `<line stroke="var(--h)" x1="${left}" x2="${left}" y2="${HEIGHT}"/><circle r="4.5" cx="${left}" cy="${top}"/>`;

export const indexAt = (s: Series, px: number, width: number): number =>
  Math.max(0, Math.min(s.v.length - 1, Math.round((px / (width - 12)) * (s.v.length - 1))));

// The line, its gradient fill, the dashed open price, and an empty group for the scrubbing line and dot. Telegram takes a
// gradient's colour only from the stops' attributes: `color` is the line's computed colour.
export const chart = (s: Series, width: number, color: string): string => {
  const line = s.v.map((value, i) => `${i ? "L" : "M"}${x(s, i, width).toFixed(1)} ${y(s, value).toFixed(1)}`).join("");
  const open = y(s, s.v[0] ?? s.p).toFixed(1);
  return (
    `<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".28"/>` +
    `<stop stop-color="${color}" stop-opacity="0" offset="1"/></linearGradient></defs>` +
    `<line class="bl" x2="${width}" y1="${open}" y2="${open}"/>` +
    `<path d="${line}L${width - 12} ${HEIGHT}L0 ${HEIGHT}Z" fill="url(#g)"/><path class="ln" d="${line}"/>` +
    '<g id="sc"></g>'
  );
};
