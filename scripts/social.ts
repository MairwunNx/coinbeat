// Writes docs/social/coinbeat.png, the picture a link to the repository shows in Telegram, X, or Slack: 1280 × 640
// and under 1 MB, as GitHub asks. Two widgets with live data, rendered by headless Chrome. Upload it by hand in
// Settings → General → Social preview: GitHub has no API for it.
//
//   bun run social
import { openBrowser } from "./lib/chrome.ts";
import { openLiveMarket } from "./lib/live-market.ts";
import { type Panel, scenePage } from "./lib/scene.ts";

const OUT = "docs/social/coinbeat.png";
const [W, H] = [1280, 640];
const LIMIT = 1024 * 1024;

const PANELS: Panel[] = [
  {
    theme: "light",
    width: 300,
    lang: "ru",
    quote: "RUB",
    coins: ["GRAM", "BTC", "ETH"],
    style: "left:690px;top:70px;transform:rotate(-5deg)",
  },
  {
    theme: "dark",
    width: 300,
    lang: "en",
    quote: "USD",
    coins: ["BTC", "ETH", "GRAM", "SOL"],
    style: "left:930px;top:150px;transform:rotate(4deg)",
  },
];

const avatar = Buffer.from(await Bun.file("docs/images/avatar.jpg").arrayBuffer()).toString("base64");

const LAYOUT = {
  css: `#stage{position:relative;width:${W}px;height:${H}px;overflow:hidden;color:#fff;
background:radial-gradient(120% 120% at 0% 0%,#1c2a3f 0%,#0a121e 65%)}
#stage .chat{position:absolute;padding:0;background:none}
#stage .bub{border-radius:18px;box-shadow:0 18px 50px rgb(0 0 0/55%)}
.brand{position:absolute;left:80px;top:110px;width:560px}
.brand img{width:120px;height:120px;border-radius:50%;box-shadow:0 8px 30px rgb(0 0 0/50%)}
.brand h1{margin:28px 0 12px;font-size:84px;letter-spacing:-.03em}
.brand p{margin:0;color:#a9bbcf;font-size:32px;line-height:1.3}
.chips{display:flex;flex-wrap:wrap;gap:10px;margin-top:30px}
.chips span{padding:8px 16px;border-radius:999px;background:rgb(255 255 255/9%);color:#d6e4f2;font-size:20px}`,
  html: `<div class="brand"><img src="data:image/jpeg;base64,${avatar}" alt=""><h1>Coinbeat</h1>
<p>Live crypto rates and charts as a widget right in Telegram chats</p>
<div class="chips"><span>@CoinbeatBot</span><span>1H – 1Y</span><span>17 languages</span></div></div>`,
};

const market = await openLiveMarket();
const browser = await openBrowser();
try {
  await market.warm(PANELS);
  const data = await Promise.all(PANELS.map((panel) => market.data(panel)));
  await browser.resize(W, H);
  await browser.open(await scenePage(PANELS, data, LAYOUT));
  await Bun.sleep(800);
  await Bun.write(OUT, await browser.screenshot());
  const bytes = Bun.file(OUT).size;
  console.log(`${OUT}: ${Math.round(bytes / 1024)} KB`);
  if (bytes > LIMIT) throw new Error(`${OUT} is over 1 MB, the limit of GitHub`);
} finally {
  await browser.close();
  await market.close();
}
