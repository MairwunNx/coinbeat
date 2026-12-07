import { join } from "node:path";
import { PERIODS } from "#shared/codec/index.ts";
import { type Catalog, createTranslator, isRtl, LANGUAGES, type Language } from "#shared/i18n/index.ts";
import rtl from "./client/rtl.css" with { type: "text" };
import styles from "./client/styles.css" with { type: "text" };

// Telegram takes a widget of at most 32 768 bytes, and at most 4096 once compressed with zlib at level 9.
export const HTML_LIMIT = 32768;
export const ZLIB_LIMIT = 4096;

const ENTRY = join(import.meta.dir, "client", "main.ts");

// Until the first data arrives the loading plate stands alone. In Telegram the data comes with the message, and the
// script draws the widget at once.
const placeholder = (lang: string) =>
  `<div class="w" id="w"${isRtl(lang) ? ' dir="rtl"' : ""}><div class="ch"><div class="ms" id="ms"></div></div></div>`;

// Bun's CSS minifier turns light-dark() into a polyfill and expands system-ui, both wrong in Telegram's web view,
// so the styles only lose comments and whitespace.
export const minifyCss = (css: string): string =>
  css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>/])\s*/g, "$1")
    .replace(/;}/g, "}")
    .replace(/(^|[^\d.])0\.(\d)/g, "$1.$2")
    .trim();

// The widget's strings in one language, as the build defines them for the script (see client/labels.ts).
export const labelsOf = (lang: string, catalogs?: Readonly<Record<string, Catalog>>): Record<string, string> => {
  const t = createTranslator(lang, catalogs);
  const periods = Object.fromEntries(PERIODS.map((period) => [period, t(`widget.period.${period}`)]));
  const labels = {
    WIDGET_LANG: lang,
    WIDGET_LOW: t("widget.low"),
    WIDGET_HIGH: t("widget.high"),
    WIDGET_MARKET_CAP: t("widget.marketCap"),
    WIDGET_VOLUME: t("widget.volume"),
    WIDGET_LOADING: t("widget.loading").split("|"),
    WIDGET_NO_DATA: t("widget.noData"),
    WIDGET_PERIODS: periods,
  };
  return Object.fromEntries(Object.entries(labels).map(([name, value]) => [name, JSON.stringify(value)]));
};

const script = async (labels: Record<string, string>): Promise<string> => {
  const result = await Bun.build({
    entrypoints: [ENTRY],
    target: "browser",
    format: "esm",
    minify: true,
    define: labels,
  });
  const [output] = result.outputs;
  if (!result.success || !output) throw new Error(result.logs.map(String).join("\n"));
  return (await output.text()).trim().replaceAll("</script", "<\\/script");
};

// One widget in one language: the styles, the placeholder, and the script inline, nothing else.
export const buildWidget = async (lang: string, catalogs?: Readonly<Record<string, Catalog>>): Promise<string> => {
  const css = minifyCss(isRtl(lang) ? styles + rtl : styles);
  return `<style>${css}</style>${placeholder(lang)}<script>${await script(labelsOf(lang, catalogs))}</script>`;
};

export const buildWidgets = async (): Promise<ReadonlyMap<Language, string>> =>
  new Map(await Promise.all(LANGUAGES.map(async (lang) => [lang, await buildWidget(lang)] as const)));
