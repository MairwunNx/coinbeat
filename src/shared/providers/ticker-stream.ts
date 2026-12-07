import type { Log } from "#shared/log/index.ts";
import { connectSocket, type OpenSocket, type Socket } from "#shared/socket/index.ts";
import type { Tick } from "./types.ts";

export type TickerStreamOptions = {
  name: string;
  url: string;
  ping?: string;
  // pairs per subscribe message
  batch: number;
  subscribe: (pairs: readonly string[]) => string;
  // a message with a price, or undefined for anything else: answers, pongs, notices
  parse: (text: string) => readonly [pair: string, tick: Omit<Tick, "at">] | undefined;
};

export type TickerStream = {
  watch: (pair: string) => void;
  tick: (pair: string) => Tick | undefined;
  close: () => void;
};

// One connection for every pair. It opens with the first pair and subscribes again to all of them on reconnect.
// Pairs added in the same moment go out in one message.
export const createTickerStream = (options: TickerStreamOptions, log: Log, open: OpenSocket): TickerStream => {
  const ticks = new Map<string, Tick>();
  const pairs = new Set<string>();
  let pending: string[] = [];
  let socket: Socket | undefined;

  const subscribe = (list: readonly string[]) => {
    for (let start = 0; start < list.length; start += options.batch)
      socket?.send(options.subscribe(list.slice(start, start + options.batch)));
  };

  const flush = () => {
    const list = pending;
    pending = [];
    subscribe(list);
  };

  const receive = (text: string) => {
    try {
      const parsed = options.parse(text);
      if (parsed) ticks.set(parsed[0], { ...parsed[1], at: Date.now() });
    } catch {
      // not JSON: a pong or a notice
    }
  };

  const connect = () =>
    connectSocket(
      {
        name: options.name,
        url: options.url,
        onOpen: () => subscribe([...pairs]),
        onMessage: receive,
        ...(options.ping ? { ping: options.ping } : {}),
      },
      log,
      open,
    );

  return {
    watch: (pair) => {
      if (pairs.has(pair)) return;
      pairs.add(pair);
      if (!socket) socket = connect();
      else if (pending.push(pair) === 1) queueMicrotask(flush);
    },
    tick: (pair) => ticks.get(pair),
    close: () => socket?.close(),
  };
};
