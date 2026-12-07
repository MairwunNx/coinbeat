// Writes docs/images/hero.gif: three widgets with live data tick, switch tabs and periods, and follow a finger along
// the chart. Headless Chrome takes a frame every 80 ms, ffmpeg turns them into a GIF. Needs Chrome, ffmpeg, and the
// network.
//
//   bun run hero
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { $ } from "bun";
import { openBrowser } from "./lib/chrome.ts";
import { createGestures } from "./lib/gestures.ts";
import { openLiveMarket } from "./lib/live-market.ts";
import { type Panel, scenePage } from "./lib/scene.ts";

const OUT = "docs/images/hero.gif";
const LIMIT = 3 * 1024 * 1024;
const FRAME_MS = 80;

const PANELS: Panel[] = [
  { theme: "light", width: 300, lang: "en", quote: "USD", coins: ["BTC", "ETH", "GRAM", "SOL"] },
  { theme: "dark", width: 300, lang: "ru", quote: "RUB", coins: ["BTC", "ETH", "GRAM", "USDT"] },
  { theme: "light", width: 300, lang: "de", quote: "EUR", coins: ["ETH", "BTC", "SOL"] },
];

const LAYOUT = {
  css: "#stage{display:inline-flex;gap:20px;align-items:flex-start;padding:24px;background:radial-gradient(120% 120% at 0% 0%,#1c2a3f 0%,#0a121e 70%)}",
};

const market = await openLiveMarket();
const browser = await openBrowser();
const frames = await mkdtemp(join(tmpdir(), "coinbeat-hero-"));
try {
  await market.warm(PANELS);
  const data = await Promise.all(PANELS.map((panel) => market.data(panel)));
  await browser.resize(1200, 900);
  await browser.open(await scenePage(PANELS, data, LAYOUT));
  await Bun.sleep(800);
  const size = await browser.evaluate<[number, number]>(
    "(s => [s.offsetWidth, s.offsetHeight])(document.getElementById('stage'))",
  );
  await browser.resize(...size);
  await Bun.sleep(300);

  // Fresh prices every two seconds: the bot edits a widget every five, a GIF has no time for that. A tick redraws
  // the tabs, so none lands in the middle of a tap.
  let tapping = false;
  const ticks = setInterval(async () => {
    if (tapping) return;
    for (const [index, panel] of PANELS.entries())
      await browser.evaluate(`scene.push(${index}, ${JSON.stringify(await market.publicData(panel))})`);
  }, 2000);

  let recording = true;
  const shots: { file: string; at: number }[] = [];
  const capture = (async () => {
    while (recording) {
      const at = performance.now();
      const file = join(frames, `${String(shots.length).padStart(4, "0")}.png`);
      await Bun.write(file, await browser.screenshot());
      shots.push({ file, at });
      await Bun.sleep(Math.max(0, FRAME_MS - (performance.now() - at)));
    }
  })();

  const gestures = createGestures(browser);
  const { slide, lift } = gestures;
  const tap = async (panel: number, selector: string) => {
    tapping = true;
    await gestures.tap(panel, selector).finally(() => {
      tapping = false;
    });
  };
  await Bun.sleep(1500);
  await tap(0, '[data-k="ETH"]');
  await Bun.sleep(700);
  await tap(1, '[data-k="w"]');
  await Bun.sleep(1500);
  await slide(2, 0.12, 0.88, 2200);
  await slide(2, 0.88, 0.55, 800);
  await lift();
  await Bun.sleep(600);
  await tap(0, '[data-k="y"]');
  await Bun.sleep(700);
  await tap(1, '[data-k="GRAM"]');
  await Bun.sleep(1800);

  recording = false;
  await capture;
  clearInterval(ticks);

  // Each frame lasts until the next one was taken.
  const list = shots.map(
    ({ file, at }, i) => `file '${file}'\nduration ${(((shots[i + 1]?.at ?? at + FRAME_MS) - at) / 1000).toFixed(3)}`,
  );
  await Bun.write(join(frames, "list.txt"), `${list.join("\n")}\nfile '${shots.at(-1)?.file}'\n`);
  const filter =
    "fps=12,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a:diff_mode=rectangle";
  await $`ffmpeg -y -loglevel error -f concat -safe 0 -i ${join(frames, "list.txt")} -vf ${filter} -loop 0 ${OUT}`;
  const bytes = Bun.file(OUT).size;
  console.log(`${OUT}: ${shots.length} frames, ${(bytes / 1024 / 1024).toFixed(2)} MB`);
  if (bytes > LIMIT) throw new Error(`${OUT} is over 3 MB`);
} finally {
  await browser.close();
  await market.close();
  await rm(frames, { recursive: true, force: true });
}
