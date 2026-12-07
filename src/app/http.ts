// /health answers while the process runs. Docker and Komodo poll it.
export const startHttp = (port: number, version: string) =>
  Bun.serve({
    port,
    routes: {
      "/health": () => Response.json({ status: "ok", version }),
    },
    fetch: () => new Response("Not found", { status: 404 }),
  });
