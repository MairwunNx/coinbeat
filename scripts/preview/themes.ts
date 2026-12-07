// Telegram's colors for a widget in a light or a dark chat: the variables its web view sets, and the chat's wallpaper.
export type Theme = "light" | "dark";

export const THEMES = {
  light: { bg: "#ffffff", text: "#000000", hint: "#707579", secondary: "#f1f1f4", chat: "#b9d3a8" },
  dark: { bg: "#182533", text: "#f5f5f5", hint: "#708499", secondary: "#0f1b27", chat: "#0e1621" },
} as const;

// The style Telegram's web view puts in front of a widget.
export const themeStyle = (theme: Theme): string => {
  const colors = THEMES[theme];
  return (
    `<style>:root{color-scheme:${theme};--tg-theme-bg-color:${colors.bg};--tg-theme-text-color:${colors.text};` +
    `--tg-theme-hint-color:${colors.hint};--tg-theme-secondary-bg-color:${colors.secondary};` +
    `--tg-content-safe-area-inset-bottom:24px}body{color:${colors.text};background:${colors.bg}}</style>`
  );
};
