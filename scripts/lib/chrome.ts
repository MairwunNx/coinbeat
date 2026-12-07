import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Headless Chrome over the DevTools Protocol: the pictures in docs/ come from the real widget in a real browser.
// Set CHROME when Chrome lives somewhere else.
export type Browser = {
  send: <T = unknown>(method: string, params?: object) => Promise<T>;
  evaluate: <T = unknown>(expression: string) => Promise<T>;
  open: (html: string) => Promise<void>;
  resize: (width: number, height: number) => Promise<void>;
  screenshot: () => Promise<Buffer>;
  close: () => Promise<void>;
};

const BINARIES = [
  Bun.env["CHROME"],
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  Bun.which("google-chrome"),
  Bun.which("chromium"),
];

const findChrome = async () => {
  for (const path of BINARIES) if (path && (await Bun.file(path).exists())) return path;
  throw new Error("No Chrome found: set CHROME to its binary");
};

// Chrome writes the port it listens on into the profile.
const portOf = async (profile: string) => {
  for (let attempt = 0; attempt < 100; attempt++) {
    const file = Bun.file(join(profile, "DevToolsActivePort"));
    if (await file.exists()) return (await file.text()).split("\n")[0];
    await Bun.sleep(100);
  }
  throw new Error("Chrome didn't start");
};

type Reply = { id?: number; result?: unknown; error?: { message: string } };

// scale: device pixels per CSS pixel. transparent: the page's own background only, the rest stays clear in a PNG.
export const openBrowser = async ({ scale = 1, transparent = false } = {}): Promise<Browser> => {
  const profile = await mkdtemp(join(tmpdir(), "coinbeat-chrome-"));
  const chrome = Bun.spawn(
    [
      await findChrome(),
      "--headless=new",
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      "--hide-scrollbars",
    ],
    { stdout: "ignore", stderr: "ignore" },
  );
  const port = await portOf(profile);
  const targets = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()) as {
    type: string;
    webSocketDebuggerUrl: string;
  }[];
  const target = targets.find((item) => item.type === "page");
  if (!target) throw new Error("Chrome has no page");
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });

  let next = 0;
  const pending = new Map<number, { resolve: (value: unknown) => void; reject: (error: Error) => void }>();
  socket.onmessage = (event) => {
    const reply = JSON.parse(String(event.data)) as Reply;
    const waiter = reply.id === undefined ? undefined : pending.get(reply.id);
    if (!waiter || reply.id === undefined) return;
    pending.delete(reply.id);
    if (reply.error) waiter.reject(new Error(reply.error.message));
    else waiter.resolve(reply.result);
  };

  const send = <T>(method: string, params: object = {}) =>
    new Promise<T>((resolve, reject) => {
      const id = ++next;
      pending.set(id, { resolve: resolve as (value: unknown) => void, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });

  const evaluate = async <T>(expression: string) => {
    const { result, exceptionDetails } = await send<{ result: { value: T }; exceptionDetails?: { text: string } }>(
      "Runtime.evaluate",
      { expression, awaitPromise: true, returnByValue: true },
    );
    if (exceptionDetails) throw new Error(`${expression}: ${exceptionDetails.text}`);
    return result.value;
  };

  if (transparent) await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });

  const resize = (width: number, height: number) =>
    send<void>("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile: false });

  const open = async (html: string) => {
    const path = join(profile, "page.html");
    await Bun.write(path, html);
    await send("Page.navigate", { url: `file://${path}` });
    for (let attempt = 0; attempt < 200; attempt++) {
      if (await evaluate<boolean>("document.readyState === 'complete' && !!window.scene?.ready()")) return;
      await Bun.sleep(100);
    }
    throw new Error("The page never got ready");
  };

  const screenshot = async () => {
    const { data } = await send<{ data: string }>("Page.captureScreenshot", { format: "png" });
    return Buffer.from(data, "base64");
  };

  const close = async () => {
    socket.close();
    chrome.kill();
    await chrome.exited;
    await rm(profile, { recursive: true, force: true });
  };

  return { send, evaluate, open, resize, screenshot, close };
};
