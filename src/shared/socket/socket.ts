import type { Log } from "#shared/log/index.ts";

// The part of a WebSocket Coinbeat uses, so tests can hand in a fake one.
export type SocketLike = {
  onopen: (() => void) | null;
  onmessage: ((event: { data: unknown }) => void) | null;
  onclose: (() => void) | null;
  onerror: (() => void) | null;
  send: (text: string) => void;
  close: () => void;
};
export type OpenSocket = (url: string) => SocketLike;
export const openWebSocket: OpenSocket = (url) => new WebSocket(url) as unknown as SocketLike;

export type SocketOptions = {
  // names the socket in the logs
  name: string;
  url: string;
  // runs on every connect: subscribe here, since a new connection knows nothing of the old one
  onOpen: () => void;
  onMessage: (text: string) => void;
  // a text the server answers, sent every checkMs to keep a quiet connection alive
  ping?: string;
  checkMs?: number;
  // a connection silent this long is dead even if nobody closed it
  staleMs?: number;
  firstRetryMs?: number;
  maxRetryMs?: number;
};

export type Socket = { send: (text: string) => void; close: () => void };

// A WebSocket that stays connected: a dropped or silent connection reconnects after 1, 2, 4… up to 30 seconds,
// and the first message resets the wait.
export const connectSocket = (options: SocketOptions, log: Log, open: OpenSocket = openWebSocket): Socket => {
  const { checkMs = 20_000, staleMs = 60_000, firstRetryMs = 1000, maxRetryMs = 30_000 } = options;
  let socket: SocketLike | undefined;
  let ready = false;
  let closed = false;
  let retryMs = firstRetryMs;
  let heardAt = Date.now();
  let retry: Timer | undefined;

  const drop = (current: SocketLike) => {
    if (socket !== current) return;
    socket = undefined;
    ready = false;
    current.onclose = current.onmessage = current.onerror = current.onopen = null;
    current.close();
    if (closed) return;
    log.warn("socket.dropped", { name: options.name, retry_ms: retryMs });
    retry = setTimeout(connect, retryMs);
    retryMs = Math.min(retryMs * 2, maxRetryMs);
  };

  const connect = () => {
    const current = open(options.url);
    socket = current;
    current.onopen = () => {
      ready = true;
      heardAt = Date.now();
      log.info("socket.open", { name: options.name });
      options.onOpen();
    };
    current.onmessage = (event) => {
      heardAt = Date.now();
      retryMs = firstRetryMs;
      options.onMessage(String(event.data));
    };
    current.onclose = () => drop(current);
    current.onerror = () => drop(current);
  };

  const send = (text: string) => {
    if (ready) socket?.send(text);
  };

  const check = setInterval(() => {
    if (!ready || !socket) return;
    if (Date.now() - heardAt > staleMs) return drop(socket);
    if (options.ping) send(options.ping);
  }, checkMs);

  connect();
  return {
    send,
    close: () => {
      closed = true;
      clearInterval(check);
      clearTimeout(retry);
      if (socket) drop(socket);
    },
  };
};
