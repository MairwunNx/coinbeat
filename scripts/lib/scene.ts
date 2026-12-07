import { join } from "node:path";
import { buildWidgets } from "#entities/widget/index.ts";
import type { PanelData, ScenePanel } from "../preview/scene-types.ts";
import { THEMES } from "../preview/themes.ts";

export type { Box, PanelData } from "../preview/scene-types.ts";

// One widget on the page: a theme, a width, the language of its build, and what it shows.
export type Panel = ScenePanel & { quote: string; coins: string[] };

// The layout around the panels: the stage's CSS and markup that goes before them.
export type Layout = { css: string; html?: string };

// JSON inside a script element: a `</script>` in a widget's code must not end it.
const embedded = (value: unknown) => JSON.stringify(value).replaceAll("<", "\\u003c");

const STYLE = `body{margin:0;font:14px system-ui,sans-serif}
.chat{padding:14px 12px 18px;border-radius:24px}
.chat.light{background:${THEMES.light.chat}}.chat.dark{background:${THEMES.dark.chat}}
.light .bub{background:${THEMES.light.bg}}.dark .bub{background:${THEMES.dark.bg}}
.bub{position:relative;overflow:hidden;border-radius:16px 16px 16px 4px;box-shadow:0 1px 2px rgb(0 0 0/20%)}
.bub iframe{display:block;width:100%;border:0}
.tm{position:absolute;right:8px;bottom:6px;padding:1px 6px;border-radius:9px;background:rgb(0 0 0/35%);color:#fff;font-size:11px}
#finger{position:fixed;display:none;width:36px;height:36px;margin:-18px 0 0 -18px;border-radius:50%;pointer-events:none;
background:rgb(255 255 255/45%);border:2px solid rgb(0 0 0/30%);box-shadow:0 2px 8px rgb(0 0 0/25%);transition:transform .12s}
#finger.down{transform:scale(.8);background:rgb(255 255 255/75%)}`;

// The page with every panel's widget built for its language, the data each one starts with, and a finger.
export const scenePage = async (panels: readonly Panel[], data: readonly PanelData[], layout: Layout) => {
  const widgets = await buildWidgets();
  const runtime = await Bun.build({
    entrypoints: [join(import.meta.dir, "..", "preview", "scene.ts")],
    target: "browser",
  });
  const [script] = runtime.outputs;
  if (!runtime.success || !script) throw new AggregateError(runtime.logs, "The scene failed to build");
  const input = { panels, data, widgets: Object.fromEntries(widgets) };
  return [
    '<!doctype html><html><head><meta charset="utf-8">',
    `<style>${STYLE}\n${layout.css}</style></head><body>`,
    `<div id="stage">${layout.html ?? ""}</div><div id="finger"></div>`,
    `<script id="scene" type="application/json">${embedded(input)}</script>`,
    `<script type="module">${(await script.text()).replaceAll("</script", "<\\/script")}</script>`,
    "</body></html>",
  ].join("\n");
};
