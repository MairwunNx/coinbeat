import { baseLang, resolveLang } from "#shared/i18n/index.ts";
import type { User } from "#shared/telegram/index.ts";
import type { Clock } from "#shared/time/index.ts";
import type { UserDal } from "./dal.ts";
import type { Seen } from "./types.ts";

// What every update needs to know about its user.
export type UserState = { readonly lang: string | null; readonly banned: boolean };
export type Users = ReturnType<typeof createUsers>;

// A user nobody heard from for an hour leaves the memory: the database still knows them.
const FORGET_MS = 3_600_000;

// Users in memory. Updates only mark a user as seen, and `flush` writes the marks in one batch every few seconds.
// The rare changes – a language, a block, a ban – go to the database at once.
export const createUsers = (userDal: UserDal, clock: Clock) => {
  const states = new Map<number, { state: UserState; usedAt: number }>();
  let seen = new Map<number, Seen>();

  const state = async (id: number): Promise<UserState> => {
    const known = states.get(id);
    if (known) {
      known.usedAt = clock.now();
      return known.state;
    }
    const user = await userDal.find(id);
    const loaded = { lang: user?.langSource === "manual" ? user.lang : null, banned: Boolean(user?.bannedAt) };
    states.set(id, { state: loaded, usedAt: clock.now() });
    return loaded;
  };
  // A change goes to the database first, and the next update reads the user again.
  const changed = (id: number) => states.delete(id);

  return {
    state,
    // The user's language: the one they chose, else their app's, else English.
    langOf: async (user: User): Promise<string> => resolveLang((await state(user.id)).lang, user.language_code),
    seen: (user: User) => {
      const lang = baseLang(user.language_code) ?? null;
      seen.set(user.id, { id: user.id, lang, isPremium: Boolean(user.is_premium), at: clock.now() });
    },
    flush: async (): Promise<number> => {
      const batch = [...seen.values()];
      seen = new Map();
      try {
        await userDal.saveSeen(batch);
      } catch (error) {
        // The marks wait for the next flush, unless a newer one came meanwhile.
        for (const mark of batch) if (!seen.has(mark.id)) seen.set(mark.id, mark);
        throw error;
      }
      for (const [id, { usedAt }] of states) if (clock.now() - usedAt > FORGET_MS) states.delete(id);
      return batch.length;
    },
    setLang: async (id: number, lang: string) => {
      await userDal.setLang(id, lang, clock.now());
      changed(id);
    },
    setBlocked: (id: number, blocked: boolean) => userDal.setBlocked(id, blocked ? clock.now() : null, clock.now()),
    ban: async (id: number, reason: string | null) => {
      await userDal.setBanned(id, clock.now(), reason, clock.now());
      changed(id);
    },
    unban: async (id: number) => {
      await userDal.setBanned(id, null, null, clock.now());
      changed(id);
    },
  };
};
createUsers.inject = ["userDal", "clock"] as const;
