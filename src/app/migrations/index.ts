import type { Migration } from "#shared/db/index.ts";
import { initial } from "./0001-initial.ts";
import { inlineMessages } from "./0002-inline-messages.ts";

// Append only: a released migration never changes, the next change is the next number.
export const MIGRATIONS: readonly Migration[] = [initial, inlineMessages];
