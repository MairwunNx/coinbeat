// Counters for /metrics in Prometheus' text format. Names carry no user data: update types, never ids.
export const createMetrics = (now = () => Date.now()) => {
  const startedAt = now();
  const counters = new Map<string, number>();
  const key = (name: string, labels: Readonly<Record<string, string>>) => {
    const pairs = Object.entries(labels).map(([label, value]) => `${label}="${value}"`);
    return pairs.length > 0 ? `${name}{${pairs.join(",")}}` : name;
  };

  return {
    count: (name: string, labels: Readonly<Record<string, string>> = {}, by = 1) => {
      const at = key(name, labels);
      counters.set(at, (counters.get(at) ?? 0) + by);
    },
    render: (): string => {
      const lines = [...counters].sort(([a], [b]) => a.localeCompare(b)).map(([at, value]) => `${at} ${value}`);
      lines.push(`coinbeat_uptime_seconds ${Math.floor((now() - startedAt) / 1000)}`);
      lines.push(`coinbeat_memory_rss_bytes ${process.memoryUsage.rss()}`);
      return `${lines.join("\n")}\n`;
    },
  };
};
export type Metrics = ReturnType<typeof createMetrics>;
