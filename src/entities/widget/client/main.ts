import { decodePublicData, PERIOD_SECONDS, PERIODS, type Period, type WidgetData } from "#shared/codec/index.ts";
import { chart, indexAt, type Series, x, y } from "./chart.ts";
import { moment, money } from "./format.ts";
import { HIGH, LOADING, LOW, NO_DATA, PERIOD_LABELS } from "./labels.ts";
import { fetchPeriod, read, seriesOf, store } from "./periods.ts";
import { SKELETON } from "./skeleton.ts";

const widget = window.TelegramWidget;
const $ = (id: string) => document.getElementById(id) as HTMLElement;
const colorOf = (id: string) => getComputedStyle($(id)).color;

let data: WidgetData | undefined;
let symbol = read("s") ?? "";
let period: Period = "d";
let width = 0;
let scrubbing: number | null = null;
let busy = false;
let spinner = 0;
let phrase = 0;

// While a period loads, the blurred chart carries a plate of changing phrases: “Counting sats…”.
const spin = (on: boolean): void => {
  if (!on) {
    clearInterval(spinner);
    spinner = 0;
  } else if (!spinner) {
    const next = () => {
      $("ms").innerHTML = `<b>${LOADING[phrase++ % LOADING.length]}…</b>`;
    };
    next();
    spinner = setInterval(next, 1200);
  }
};

const coin = () => data?.coins.find((c) => c.sym === symbol) ?? data?.coins[0];

const current = (c = coin()): Series | undefined => data && c && seriesOf(c, data.quote, period);

const price = (value: number, short?: boolean) => (data ? money(value, data, short) : "");

// Coin tabs carry a ticker, period tabs a period key: `BTC`, `w`.
const button = (value: string, label: string, on: boolean) =>
  `<button data-k="${value}"${on ? ' class="on"' : ""}>${label}</button>`;

// A finger or a pointer over the chart shows the price and the moment under it.
const scrub = (px: number): void => {
  const s = current();
  if (!data || !s) return;
  const i = indexAt(s, px, width);
  const value = s.v[i] ?? s.p;
  const last = s.v.length - 1;
  const left = x(s, i, width);
  const tip = $("tp");
  scrubbing = px;
  tip.style.display = "block";
  tip.innerHTML = `${price(value)} <i>${moment(data.t - ((last - i) * PERIOD_SECONDS[period]) / last, period)}</i>`;
  tip.style.left = `${Math.max(8, Math.min(width - tip.offsetWidth - 8, left - tip.offsetWidth / 2))}px`;
  $("sl").setAttribute("x1", `${left}`);
  $("sl").setAttribute("x2", `${left}`);
  $("sd").setAttribute("cx", `${left}`);
  $("sd").setAttribute("cy", `${y(s, value)}`);
  $("sl").style.display = $("sd").style.display = "";
  $("dt").style.display = "none";
};

// Redrawing hides the scrubbing line and dot and brings back the live dot.
const unscrub = (): void => {
  scrubbing = null;
  $("tp").style.display = "none";
  draw();
};

const draw = (): void => {
  const c = coin();
  if (!data || !c) {
    spin(true);
    return;
  }
  symbol = c.sym;
  if (!$("ch")) {
    $("w").innerHTML = SKELETON;
    bind();
  }
  const s = current();
  const icon = $("ic");
  const dot = $("dt");
  $("tb").innerHTML = data.coins.map(({ sym }) => button(sym, sym, sym === symbol)).join("");
  $("rr").innerHTML = PERIODS.map((p) => button(p, PERIOD_LABELS[p], p === period)).join("");
  icon.style.background = c.color;
  icon.textContent = c.glyph;
  $("nm").textContent = c.name;
  $("pr").textContent = `${symbol} / ${data.quote} · ${moment(data.t, "d")}`;
  $("big").innerHTML = price(c.p);
  $("r0").textContent = `${LOW} ${PERIOD_LABELS[period]}`;
  $("r1").textContent = `${HIGH} ${PERIOD_LABELS[period]}`;
  $("mc").innerHTML = c.cap ? price(c.cap, true) : "—";
  $("vo").innerHTML = c.vol ? price(c.vol, true) : "—";
  width ||= $("ch").clientWidth;
  dot.style.display = s ? "" : "none";
  if (s || !busy) {
    spin(false);
    $("ms").textContent = s ? "" : NO_DATA;
  } else spin(true);
  if (!s) {
    if (busy) $("sv").classList.add("bz");
    else $("sv").innerHTML = "";
    $("pl").className = "";
    $("pl").textContent = $("lo").textContent = $("hi").textContent = "";
    return;
  }
  const trend = s.ch < 0 ? "d" : "u";
  $("pl").className = `pl ${trend}`;
  $("pl").textContent = `${s.ch < 0 ? "▼ " : "▲ +"}${Math.abs(s.ch).toFixed(2)}%`;
  $("lo").innerHTML = price(s.lo, true);
  $("hi").innerHTML = price(s.hi, true);
  $("sv").setAttribute("class", trend);
  $("sv").innerHTML = chart(s, width, colorOf("sv"));
  dot.style.left = `${width - 12}px`;
  dot.style.top = `${y(s, s.p)}px`;
  dot.className = `dt ${trend}`;
  if (scrubbing != null) scrub(scrubbing);
};

// A tap on a coin or a period tab switches to it and, for a period other than the day, asks the bot for it.
const select = (event: Event): void => {
  const { k } = (event.target as HTMLElement).dataset;
  if (!k || k === symbol || k === period) return;
  if (k in PERIOD_SECONDS) period = k as Period;
  else symbol = k;
  store("s", symbol);
  widget.HapticFeedback.selectionChanged();
  const loading = data && fetchPeriod(widget, data.quote, symbol, period);
  busy = !!loading;
  loading?.then(() => {
    busy = false;
    draw();
  });
  unscrub();
};

function bind(): void {
  const area = $("ch");
  let down = false;
  $("w").addEventListener("click", select);
  area.addEventListener("pointerdown", (event) => {
    down = true;
    scrub(event.offsetX);
  });
  area.addEventListener("pointermove", (event) => {
    if (down || event.pointerType === "mouse") scrub(event.offsetX);
  });
  for (const type of ["pointerup", "pointercancel", "pointerleave"]) {
    area.addEventListener(type, () => {
      down = false;
      unscrub();
    });
  }
  new ResizeObserver(() => {
    if (area.clientWidth !== width) {
      width = area.clientWidth;
      draw();
    }
  }).observe(area);
}

// Telegram fades a colour only through animate() and only between plain colours: the price takes the trend's class
// for a moment to read its colour, then fades from it to its own.
const flash = (trend: string): void => {
  const own = colorOf("big");
  $("big").className = `big ${trend}`;
  const lit = colorOf("big");
  $("big").className = "big";
  $("big").animate([{ color: lit }, { color: own }], 900);
};

// New data redraws the widget. A new price of the coin on screen flashes green when it rose, red when it fell.
const load = (): void => {
  const was = coin()?.p;
  data = decodePublicData(widget.publicData);
  const now = coin()?.p ?? 0;
  draw();
  if (was && was !== now) flash(now > was ? "u" : "d");
  widget.ready();
};

widget.onEvent("publicDataChanged", load);
widget.watchPublicData();
load();
