import type { TelegramWidget } from "#entities/widget/client/telegram.ts";
import { answer, createMarket, publicData, tick } from "./mock.ts";

// Seven chats side by side: themes, widths, viewer locales, interface languages, and currencies. A tick every two
// seconds, a period answer after 1.8 s. With #test in the address the page taps tabs and scrubs a chart by itself.
type Frame = { theme: "light" | "dark"; width: number; locale: string; ui: string; quote: string; coins: string[] };

const FRAMES: Frame[] = [
  { theme: "light", width: 340, locale: "ru-RU", ui: "ru", quote: "RUB", coins: ["BTC", "DOGE", "LTC", "ADA"] },
  { theme: "dark", width: 340, locale: "en-US", ui: "en", quote: "USD", coins: ["BNB", "TRX", "DOT", "LTC"] },
  { theme: "dark", width: 270, locale: "de-DE", ui: "de", quote: "EUR", coins: ["ETH", "SOL", "ADA"] },
  { theme: "light", width: 270, locale: "en-US", ui: "en", quote: "BTC", coins: ["ETH", "DOGE", "PEPE", "TON"] },
  { theme: "dark", width: 300, locale: "ar-EG", ui: "ar", quote: "USD", coins: ["BTC", "ETH", "TON"] },
  { theme: "light", width: 300, locale: "fa-IR", ui: "fa", quote: "USDT", coins: ["PEPE", "DOGE", "TRX"] },
  { theme: "light", width: 300, locale: "ru-RU", ui: "ru", quote: "USD", coins: [] },
];

const THEMES = {
  light: { bg: "#ffffff", text: "#000000", hint: "#707579", secondary: "#f1f1f4", chat: "#b9d3a8" },
  dark: { bg: "#182533", text: "#f5f5f5", hint: "#708499", secondary: "#0f1b27", chat: "#0e1621" },
};

declare global {
  interface Window {
    coinbeatPreview?: (child: Window, index: number) => void;
  }
}

const json = <T>(id: string): T => JSON.parse(document.getElementById(id)?.textContent ?? "null") as T;
const widgets = json<Record<string, string>>("widgets");
const market = createMarket();
const mocks: { widget: TelegramWidget & { publicData: string | null }; emit: () => void }[] = [];

// Telegram's chat theme, then a script that asks this page for the widget runtime, then the widget.
const stub = (frame: Frame, index: number) => {
  const theme = THEMES[frame.theme];
  return (
    `<style>:root{color-scheme:${frame.theme};--tg-theme-bg-color:${theme.bg};--tg-theme-text-color:${theme.text};` +
    `--tg-theme-hint-color:${theme.hint};--tg-theme-secondary-bg-color:${theme.secondary};` +
    `--tg-content-safe-area-inset-bottom:24px}body{color:${theme.text};background:${theme.bg}}</style>` +
    `<script>parent.coinbeatPreview(window,${index})</script>`
  );
};

window.coinbeatPreview = (child, index) => {
  const frame = FRAMES[index];
  if (!frame) return;
  const handlers: (() => void)[] = [];
  const widget = {
    publicData: frame.coins.length ? publicData(market, frame.quote, frame.coins) : null,
    HapticFeedback: { selectionChanged: () => {} },
    onEvent: (_: string, handler: () => void) => handlers.push(handler),
    watchPublicData: () => {},
    ready: () => {},
    request: (data: string) =>
      new Promise<{ result?: string }>((done) =>
        setTimeout(() => done({ result: answer(market, frame.quote, data) }), 1800),
      ),
  };
  const emit = () => {
    for (const handler of handlers) handler();
  };
  mocks[index] = { widget, emit };
  Object.defineProperty(child.navigator, "language", { get: () => frame.locale });
  Object.assign(child, { TelegramWidget: widget });
};

const frames = FRAMES.map((frame, index) => {
  const theme = THEMES[frame.theme];
  const phone = document.createElement("div");
  phone.className = "ph";
  phone.style.cssText = `background:${theme.chat};width:${frame.width + 40}px`;
  const caption = frame.coins.length
    ? `${frame.locale} · ${frame.quote} · ${frame.ui} · ${frame.width} px`
    : "No data yet";
  phone.innerHTML = `<p class="cap ${frame.theme}">${caption}</p><div class="bub" style="width:${frame.width}px;background:${theme.bg}"><iframe></iframe><span class="tm">13:42</span></div>`;
  document.getElementById("chats")?.append(phone);
  const iframe = phone.querySelector("iframe") as HTMLIFrameElement;
  iframe.srcdoc = stub(frame, index) + (widgets[frame.ui] ?? "");
  return iframe;
});

setInterval(() => {
  for (const iframe of frames) iframe.style.height = `${iframe.contentDocument?.documentElement.scrollHeight ?? 0}px`;
}, 300);

let live = !location.hash.includes("test");
let count = 0;
const toggle = document.getElementById("live") as HTMLButtonElement;
toggle.textContent = live ? "Pause ticks" : "Resume ticks";
toggle.onclick = () => {
  live = !live;
  toggle.textContent = live ? "Pause ticks" : "Resume ticks";
};
setInterval(() => {
  if (!live) return;
  tick(market, ++count);
  mocks.forEach(({ widget, emit }, index) => {
    const frame = FRAMES[index];
    if (!frame?.coins.length) return;
    widget.publicData = publicData(market, frame.quote, frame.coins);
    emit();
  });
}, 2000);

const sizes = FRAMES.flatMap((frame) => (frame.coins.length ? [publicData(market, frame.quote, frame.coins)] : []));
const status = document.getElementById("data") as HTMLElement;
status.textContent = `public_data: up to ${Math.max(...sizes.map((text) => new TextEncoder().encode(text).length))} of 1024 bytes`;

if (location.hash.includes("test")) {
  const element = (index: number, selector: string) =>
    frames[index]?.contentDocument?.querySelector<HTMLElement>(selector);
  setTimeout(() => {
    for (const [index, key] of [
      [0, "DOGE"],
      [1, "BNB"],
      [2, "ADA"],
      [3, "PEPE"],
      [4, "w"],
      [5, "y"],
    ] as const)
      element(index, `[data-k="${key}"]`)?.click();
  }, 500);
  setTimeout(() => {
    const chart = element(1, "#ch");
    const box = chart?.getBoundingClientRect();
    if (box)
      chart?.dispatchEvent(
        new PointerEvent("pointermove", {
          clientX: box.left + box.width / 3,
          clientY: box.top + 40,
          pointerType: "mouse",
          bubbles: true,
        }),
      );
    document.body.dataset["tested"] = "1";
  }, 2800);
}
