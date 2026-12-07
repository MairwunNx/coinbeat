import { encodePublicData, PUBLIC_DATA_LIMIT, type WidgetInput } from "#shared/codec/index.ts";

// A widget's public_data with prices written the way its language writes them, refused before Telegram would.
export const toPublicData = (input: WidgetInput, lang: string): string => {
  const data = encodePublicData(input, lang);
  const bytes = new TextEncoder().encode(data).length;
  if (bytes > PUBLIC_DATA_LIMIT) throw new Error(`public_data takes ${bytes} bytes, over ${PUBLIC_DATA_LIMIT}`);
  return data;
};
