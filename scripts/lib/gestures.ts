import type { Browser } from "./chrome.ts";
import type { Box } from "./scene.ts";

// A finger on the scene: Chrome's mouse events reach the widget, and a drawn circle shows where the finger is, so a
// recording shows what happens and why.
export const createGestures = (browser: Browser) => {
  const boxOf = async (panel: number, selector: string) => {
    const box = await browser.evaluate<Box | undefined>(`scene.box(${panel}, ${JSON.stringify(selector)})`);
    if (!box) throw new Error(`Panel ${panel} has no ${selector}`);
    return box;
  };
  const finger = (x: number, y: number, state: "up" | "down" | "away") =>
    browser.evaluate(`scene.finger(${x}, ${y}, "${state}")`);
  const mouse = (type: string, x: number, y: number) =>
    browser.send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });

  // A tap on a tab: `[data-k="ETH"]`, `[data-k="w"]`.
  const tap = async (panel: number, selector: string) => {
    const box = await boxOf(panel, selector);
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await mouse("mouseMoved", x, y);
    await finger(x, y, "up");
    await Bun.sleep(350);
    await finger(x, y, "down");
    await mouse("mousePressed", x, y);
    await Bun.sleep(150);
    await mouse("mouseReleased", x, y);
    await finger(x, y, "up");
    await Bun.sleep(300);
    await finger(x, y, "away");
  };

  // A finger slides along the chart from one share of its width to another.
  const slide = async (panel: number, from: number, to: number, ms: number) => {
    const box = await boxOf(panel, "#ch");
    const y = box.y + box.height * 0.6;
    const steps = Math.round(ms / 40);
    for (let step = 0; step <= steps; step++) {
      const x = box.x + box.width * (from + ((to - from) * step) / steps);
      await mouse("mouseMoved", x, y);
      await finger(x, y, "down");
      await Bun.sleep(40);
    }
  };

  // The finger leaves: the chart forgets the scrub.
  const lift = async () => {
    await mouse("mouseMoved", 0, 0);
    await finger(0, 0, "away");
  };

  return { tap, slide, lift };
};
