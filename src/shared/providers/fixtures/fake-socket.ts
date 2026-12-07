import type { SocketLike } from "#shared/socket/index.ts";

export type FakeSocket = SocketLike & { url: string; sent: string[] };

// Sockets that open when told to and remember what was sent.
export const fakeSockets = () => {
  const sockets: FakeSocket[] = [];
  const open = (url: string) => {
    const socket: FakeSocket = {
      url,
      sent: [],
      onopen: null,
      onmessage: null,
      onclose: null,
      onerror: null,
      send: (text) => socket.sent.push(text),
      close: () => {},
    };
    sockets.push(socket);
    return socket;
  };
  return { sockets, open };
};
