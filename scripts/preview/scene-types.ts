import type { Theme } from "./themes.ts";

// What the script behind the pictures in docs/ hands the scene page: no DOM here, so both sides check it.
export type ScenePanel = { theme: Theme; width: number; lang: string; style?: string };
export type PanelData = { publicData: string; answers: Record<string, string> };
export type SceneInput = { panels: ScenePanel[]; data: PanelData[]; widgets: Record<string, string> };
export type Box = { x: number; y: number; width: number; height: number };
