import type { WidgetConfig } from "./types.ts";

// The coins in their order, the quote, the language, and the build: a widget's code never changes, so a new build
// makes new shared widgets while the old ones live on.
export const configHash = ({ coins, quote, lang }: WidgetConfig, html: string): string =>
  new Bun.CryptoHasher("sha256")
    .update(`${coins.join(",")}|${quote}|${lang}|`)
    .update(html)
    .digest("hex");
