// `/ban 42 spam and flood`: the user's id, then an optional reason up to the column's 512 characters.
export const parseTarget = (args: string): { id: number; reason: string | null } | undefined => {
  const match = args.match(/^(\d{1,16})(?:\s+([\s\S]+))?$/);
  const id = Number(match?.[1]);
  if (!match || !Number.isSafeInteger(id) || id <= 0) return undefined;
  return { id, reason: match[2]?.trim().slice(0, 512) || null };
};
