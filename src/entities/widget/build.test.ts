import { describe, expect, test } from "bun:test";
import { CATALOGS, LANGUAGES } from "#shared/i18n/index.ts";
import { buildWidget, HTML_LIMIT, labelsOf, minifyCss, ZLIB_LIMIT } from "./build.ts";

// Bun's deflate writes a few bytes more than zlib, so a widget that fits here fits Telegram too.
const MARGIN = 0;
const builds = new Map(await Promise.all(LANGUAGES.map(async (lang) => [lang, await buildWidget(lang)] as const)));

describe.each(LANGUAGES)("%s", (lang) => {
  const html = builds.get(lang) ?? "";

  test(`fits ${HTML_LIMIT} bytes, and ${ZLIB_LIMIT - MARGIN} after zlib level 9`, () => {
    expect(new TextEncoder().encode(html).length).toBeLessThanOrEqual(HTML_LIMIT);
    expect(Bun.deflateSync(html, { level: 9 }).length).toBeLessThanOrEqual(ZLIB_LIMIT - MARGIN);
  });

  test("is one fragment: styles, the placeholder, one inline script", () => {
    expect(html).toStartWith("<style>");
    expect(html).toEndWith("</script>");
    expect(html.match(/<script>/g)).toHaveLength(1);
    expect(html.match(/<\/script/g)).toHaveLength(1);
    expect(html).not.toMatch(/<script src=|<link /);
  });

  test("reads right to left only in Persian and Arabic", () => {
    const rtl = lang === "fa" || lang === "ar";
    expect(html.includes('dir="rtl"')).toBe(rtl);
    expect(html.includes("direction:ltr")).toBe(rtl);
  });
});

test("each build carries its own language", () => {
  expect(builds.get("en")).toContain('"Market cap"');
  expect(builds.get("ru")).toContain('"Капитализация"');
  expect(builds.get("ru")).not.toContain('"Market cap"');
});

describe("labelsOf", () => {
  test("splits the loading phrases and keys the periods", () => {
    const labels = labelsOf("en");
    expect(JSON.parse(labels["WIDGET_LOADING"] ?? "[]")).toHaveLength(4);
    expect(JSON.parse(labels["WIDGET_PERIODS"] ?? "{}")).toEqual({ h: "1H", d: "24H", w: "7D", m: "30D", y: "1Y" });
  });

  test("a language without its strings yet speaks English", () => {
    expect(labelsOf("de", { en: CATALOGS["en"] ?? ({} as never) })).toEqual({ ...labelsOf("en"), WIDGET_LANG: '"de"' });
  });
});

describe("minifyCss", () => {
  test.each([
    [":root { --u: light-dark(#12a150, #3dd68c) }", ":root{--u:light-dark(#12a150,#3dd68c)}"],
    ["body { font: 15px/1.3 system-ui, sans-serif; }", "body{font:15px/1.3 system-ui,sans-serif}"],
    ["/* a note */ .a > .b { margin: 6px -14px 0 }", ".a>.b{margin:6px -14px 0}"],
    ["body { font: 15px / 1.3 system-ui }", "body{font:15px/1.3 system-ui}"],
    [
      ".g { stop-opacity: 0.28; vertical-align: -0.3em; width: 10.5px }",
      ".g{stop-opacity:.28;vertical-align:-.3em;width:10.5px}",
    ],
  ])("%s → %s", (css, minified) => {
    expect(minifyCss(css)).toBe(minified);
  });
});
