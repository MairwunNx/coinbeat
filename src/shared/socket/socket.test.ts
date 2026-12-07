import { describe, expect, test } from "bun:test";
import { createLog } from "#shared/log/index.ts";
import { connectSocket, type SocketLike } from "./socket.ts";

type Fake = SocketLike & { url: string; sent: string[]; closed: boolean };

const fakes = () => {
  const sockets: Fake[] = [];
  const open = (url: string) => {
    const socket: Fake = {
      url,
      sent: [],
      closed: false,
      onopen: null,
      onmessage: null,
      onclose: null,
      onerror: null,
      send: (text) => socket.sent.push(text),
      close: () => {
        socket.closed = true;
      },
    };
    sockets.push(socket);
    return socket;
  };
  return { sockets, open };
};

const log = createLog("error", () => {});
const at = (sockets: Fake[], index: number) => sockets[index] as Fake;

describe("connectSocket", () => {
  test("runs onOpen on every connection and passes messages on", async () => {
    const { sockets, open } = fakes();
    const messages: string[] = [];
    let opens = 0;
    const socket = connectSocket(
      { name: "t", url: "wss://x", onOpen: () => opens++, onMessage: (text) => messages.push(text), firstRetryMs: 1 },
      log,
      open,
    );
    at(sockets, 0).onopen?.();
    at(sockets, 0).onmessage?.({ data: "a" });
    socket.send("hello");
    at(sockets, 0).onclose?.();
    await Bun.sleep(5);
    at(sockets, 1).onopen?.();
    at(sockets, 1).onmessage?.({ data: "b" });
    socket.close();
    expect({ opens, messages, sent: at(sockets, 0).sent, count: sockets.length }).toEqual({
      opens: 2,
      messages: ["a", "b"],
      sent: ["hello"],
      count: 2,
    });
    expect(at(sockets, 1).closed).toBe(true);
  });

  test("sends nothing before the connection opens", () => {
    const { sockets, open } = fakes();
    const socket = connectSocket({ name: "t", url: "wss://x", onOpen: () => {}, onMessage: () => {} }, log, open);
    socket.send("early");
    socket.close();
    expect(at(sockets, 0).sent).toEqual([]);
  });

  test("doubles the wait after each failed connection", async () => {
    const { sockets, open } = fakes();
    const socket = connectSocket(
      { name: "t", url: "wss://x", onOpen: () => {}, onMessage: () => {}, firstRetryMs: 10, maxRetryMs: 1000 },
      log,
      open,
    );
    at(sockets, 0).onerror?.();
    await Bun.sleep(15);
    expect(sockets).toHaveLength(2);
    at(sockets, 1).onclose?.();
    await Bun.sleep(12);
    expect(sockets).toHaveLength(2);
    await Bun.sleep(15);
    expect(sockets).toHaveLength(3);
    socket.close();
  });

  test("pings a quiet connection and drops a silent one", async () => {
    const { sockets, open } = fakes();
    const socket = connectSocket(
      { name: "t", url: "wss://x", onOpen: () => {}, onMessage: () => {}, ping: "ping", checkMs: 5, staleMs: 30 },
      log,
      open,
    );
    at(sockets, 0).onopen?.();
    await Bun.sleep(20);
    expect(at(sockets, 0).sent).toContain("ping");
    await Bun.sleep(40);
    expect(at(sockets, 0).closed).toBe(true);
    socket.close();
  });

  test("stops reconnecting once closed", async () => {
    const { sockets, open } = fakes();
    const socket = connectSocket(
      { name: "t", url: "wss://x", onOpen: () => {}, onMessage: () => {}, firstRetryMs: 1 },
      log,
      open,
    );
    socket.close();
    await Bun.sleep(5);
    expect(sockets).toHaveLength(1);
  });
});
