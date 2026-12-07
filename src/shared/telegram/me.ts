import type { Telegram } from "./client.ts";
import type { Bot } from "./objects.ts";

export type Me = () => Promise<Bot>;

// The bot itself, asked once: its username tells `/help@CoinbeatBot` from another bot's command, and
// `supports_inline_queries` says whether the buttons into inline mode lead anywhere. A failure is asked again.
export const createMe = (telegram: Telegram): Me => {
  let me: Promise<Bot> | undefined;
  return () => {
    me ??= telegram.call("getMe", {}).catch((error: unknown) => {
      me = undefined;
      throw error;
    });
    return me;
  };
};
createMe.inject = ["telegram"] as const;
