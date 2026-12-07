export type Fetch = (input: string, init?: RequestInit) => Promise<Response>;

const TIMEOUT_MS = 10_000;

// The provider answered with an error status. The message names the host and path, never the query.
export class HttpError extends Error {
  readonly status: number;

  constructor(url: string, status: number) {
    super(`${url.replace(/\?.*$/, "")}: HTTP ${status}`);
    this.name = "HttpError";
    this.status = status;
  }
}

export const getJson = async <T>(fetch: Fetch, url: string): Promise<T> => {
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new HttpError(url, response.status);
  return (await response.json()) as T;
};
