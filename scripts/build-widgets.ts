// Writes dist/widgets/<lang>.html, the widget in every language, and prints each one's size. CI checks the zlib
// size again with Python, the way Telegram counts.
import { mkdir } from "node:fs/promises";
import { buildWidgets, HTML_LIMIT, ZLIB_LIMIT } from "#entities/widget/index.ts";

await mkdir("dist/widgets", { recursive: true });
let fits = true;
for (const [lang, html] of await buildWidgets()) {
  await Bun.write(`dist/widgets/${lang}.html`, html);
  const raw = new TextEncoder().encode(html).length;
  const zlib = Bun.deflateSync(html, { level: 9 }).length;
  fits &&= raw <= HTML_LIMIT && zlib <= ZLIB_LIMIT;
  console.log(JSON.stringify({ lang, raw, zlib, free: ZLIB_LIMIT - zlib }));
}
if (!fits) process.exit(1);
