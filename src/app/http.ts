import type { Metrics } from "./metrics.ts";
import type { Webhook } from "./webhook.ts";

// /health answers while the process runs: Docker and Komodo poll it. /metrics speaks Prometheus. The webhook, when
// set, takes Telegram's posts at its URL's path.
export const startHttp = (port: number, version: string, metrics: Metrics, webhook?: Webhook) =>
  Bun.serve({
    port,
    routes: {
      "/health": () => Response.json({ status: "ok", version }),
      "/metrics": () => new Response(metrics.render(), { headers: { "content-type": "text/plain; version=0.0.4" } }),
      ...(webhook && { [webhook.path]: { POST: webhook.receive } }),
    },
    fetch: () => new Response("Not found", { status: 404 }),
  });
