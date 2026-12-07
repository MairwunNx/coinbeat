import type { Telegram } from "../client.ts";
import type { Method } from "../methods.ts";

export type Call = { readonly method: Method; readonly params: Record<string, unknown> };
type Reply = (params: Record<string, unknown>) => unknown;

// Records every call. A method answers with its reply, a sent message by default.
export const createFakeTelegram = (replies: Partial<Record<Method, Reply>> = {}) => {
  const calls: Call[] = [];
  const telegram = {
    call: async (method: Method, params: Record<string, unknown>) => {
      calls.push({ method, params });
      const reply = replies[method];
      if (reply) return reply(params);
      return { message_id: calls.length, date: 0, chat: { id: params["chat_id"], type: "private" } };
    },
  } as unknown as Telegram;
  return { telegram, calls };
};
