import type { Fetch } from "../http.ts";

// A fetch that answers from recorded responses: the first route whose text the URL contains wins.
export type Route = readonly [part: string, file: string, status?: number];

export const serveFixtures = (routes: readonly Route[]) => {
  const urls: string[] = [];
  const fetch: Fetch = async (url) => {
    urls.push(url);
    const route = routes.find(([part]) => url.includes(part));
    if (!route) return new Response("not found", { status: 404 });
    const [, file, status = 200] = route;
    return new Response(await Bun.file(new URL(file, import.meta.url)).text(), { status });
  };
  return { fetch, urls };
};
