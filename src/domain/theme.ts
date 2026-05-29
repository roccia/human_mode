export const THEME_EVENT = "human-mode-theme";
export const THEME_KEY = "human-mode-theme-v1";

export type ThemeMode = "light" | "dark";

export function readTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    return saved === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function writeTheme(theme: ThemeMode) {
  window.localStorage.setItem(THEME_KEY, theme);
}

export function applyTheme(theme: ThemeMode) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}
