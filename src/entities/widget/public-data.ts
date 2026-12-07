import { encodePublicData, PUBLIC_DATA_LIMIT, type WidgetInput } from "#shared/codec/index.ts";

// A widget's public_data, refused before Telegram would refuse it.
export const toPublicData = (input: WidgetInput): string => {
  const data = encodePublicData(input);
  const bytes = new TextEncoder().encode(data).length;
  if (bytes > PUBLIC_DATA_LIMIT) throw new Error(`public_data takes ${bytes} bytes, over ${PUBLIC_DATA_LIMIT}`);
  return data;
};
