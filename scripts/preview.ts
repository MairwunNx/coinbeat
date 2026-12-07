// Writes dist/preview.html: the widget in seven made-up chats with live ticks and period answers, for a browser.
// `bun run preview`, then open the file. With #test in the address the page taps and scrubs by itself.
import { join } from "node:path";
import { buildWidgets, ZLIB_LIMIT } from "#entities/widget/index.ts";
import styles from "./preview/page.css" with { type: "text" };

const OUT = "dist/preview.html";

// JSON inside a script element: `</script>` in a value must not end it.
const embedded = (value: unknown) => JSON.stringify(value).replaceAll("<", "\\u003c");

const widgets = await buildWidgets();
const sizes = [...widgets].map(([lang, html]) => {
  const zlib = Bun.deflateSync(html, { level: 9 }).length;
  return `<span class="${zlib <= ZLIB_LIMIT ? "ok" : "bad"}">${lang} ${zlib}</span>`;
});

const page = await Bun.build({ entrypoints: [join(import.meta.dir, "preview", "page.ts")], target: "browser" });
const [script] = page.outputs;
if (!page.success || !script) throw new AggregateError(page.logs, "The preview page failed to build");

const html = [
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Coinbeat widget preview</title>',
  `<style>${styles}</style></head><body>`,
  '<header><h1>Coinbeat widget preview</h1><button id="live"></button>',
  `<div class="sizes" title="zlib level 9, bytes of ${ZLIB_LIMIT}">${sizes.join("")}</div><span id="data"></span></header>`,
  '<main id="chats"></main>',
  `<script id="widgets" type="application/json">${embedded(Object.fromEntries(widgets))}</script>`,
  `<script type="module">${(await script.text()).replaceAll("</script", "<\\/script")}</script>`,
  "</body></html>",
].join("\n");

await Bun.write(OUT, html);
console.log(OUT);
