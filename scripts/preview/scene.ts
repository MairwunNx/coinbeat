import type { TelegramWidget } from "#entities/widget/client/telegram.ts";
import type { Box, SceneInput } from "./scene-types.ts";
import { themeStyle } from "./themes.ts";

// The page behind the pictures in docs/: real widgets in chat bubbles, fed with the data a script pushes in. The
// script drives it from outside, through window.scene and Chrome's input events.

type Mock = { widget: TelegramWidget & { publicData: string | null }; handlers: (() => void)[] };

declare global {
  interface Window {
    scene: {
      attach: (child: Window, index: number) => void;
      push: (index: number, publicData: string) => void;
      ready: () => boolean;
      box: (index: number, selector: string) => Box | undefined;
      finger: (x: number, y: number, state: "up" | "down" | "away") => void;
    };
  }
}

// A period answer arrives after a moment, as from the bot.
const ANSWER_MS = 900;

const input = JSON.parse(document.getElementById("scene")?.textContent ?? "null") as SceneInput;
const mocks: Mock[] = [];
const frames: HTMLIFrameElement[] = [];
const finger = document.getElementById("finger") as HTMLElement;
// The bubble's time: the message was just sent.
const sent = new Date().toTimeString().slice(0, 5);

window.scene = {
  attach: (child, index) => {
    const mock: Mock = {
      handlers: [],
      widget: {
        publicData: input.data[index]?.publicData ?? null,
        HapticFeedback: { selectionChanged: () => {} },
        onEvent: (_, handler) => mock.handlers.push(handler),
        watchPublicData: () => {},
        ready: () => {},
        request: (data) =>
          new Promise((done) => setTimeout(() => done({ result: input.data[index]?.answers[data] ?? "" }), ANSWER_MS)),
      },
    };
    mocks[index] = mock;
    Object.assign(child, { TelegramWidget: mock.widget });
  },
  push: (index, publicData) => {
    const mock = mocks[index];
    if (!mock) return;
    mock.widget.publicData = publicData;
    for (const handler of mock.handlers) handler();
  },
  ready: () => frames.every((frame) => frame.contentDocument?.querySelector("#ch svg path")),
  box: (index, selector) => {
    const frame = frames[index];
    const element = frame?.contentDocument?.querySelector(selector);
    if (!frame || !element) return undefined;
    const outer = frame.getBoundingClientRect();
    const inner = element.getBoundingClientRect();
    return { x: outer.x + inner.x, y: outer.y + inner.y, width: inner.width, height: inner.height };
  },
  finger: (x, y, state) => {
    finger.style.cssText = `left:${x}px;top:${y}px;display:${state === "away" ? "none" : "block"}`;
    finger.classList.toggle("down", state === "down");
  },
};

input.panels.forEach((panel, index) => {
  const chat = document.createElement("div");
  chat.className = `chat ${panel.theme}`;
  chat.style.cssText = panel.style ?? "";
  chat.innerHTML = `<div class="bub" style="width:${panel.width}px"><iframe></iframe><span class="tm">${sent}</span></div>`;
  document.getElementById("stage")?.append(chat);
  const frame = chat.querySelector("iframe") as HTMLIFrameElement;
  frame.srcdoc =
    `${themeStyle(panel.theme)}<script>parent.scene.attach(window,${index})</script>` +
    (input.widgets[panel.lang] ?? "");
  frames.push(frame);
});

setInterval(() => {
  for (const frame of frames) frame.style.height = `${frame.contentDocument?.documentElement.scrollHeight ?? 0}px`;
}, 100);
