// Writes docs/images/widget-light.png and widget-dark.png: one widget with live data in a light and a dark chat, at
// twice the pixels, with clear corners. Needs Chrome and the network.
//
//   bun run screenshots
import { openBrowser } from "./lib/chrome.ts";
import { openLiveMarket } from "./lib/live-market.ts";
import { type Panel, scenePage } from "./lib/scene.ts";

const WIDTH = 340;
const PANEL = { width: WIDTH, lang: "en", quote: "USD", coins: ["BTC", "ETH", "GRAM", "SOL"] };

const market = await openLiveMarket();
const browser = await openBrowser({ scale: 2, transparent: true });
try {
  await market.warm([{ ...PANEL, theme: "light" }]);
  for (const theme of ["light", "dark"] as const) {
    const panel: Panel = { ...PANEL, theme };
    await browser.resize(WIDTH + 24, 900);
    await browser.open(await scenePage([panel], [await market.data(panel)], { css: "#stage{display:inline-block}" }));
    await Bun.sleep(500);
    const height = await browser.evaluate<number>("document.getElementById('stage').offsetHeight");
    await browser.resize(WIDTH + 24, height);
    await Bun.sleep(300);
    const path = `docs/images/widget-${theme}.png`;
    await Bun.write(path, await browser.screenshot());
    console.log(path);
  }
} finally {
  await browser.close();
  await market.close();
}
