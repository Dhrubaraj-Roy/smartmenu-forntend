const THEME_STORAGE_KEY = "smartmenu_theme";

export function getInitialTheme() {
  if (typeof window === "undefined") {
    return "dark";
  }

  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") {
      return saved;
    }
  } catch {
    // Ignore storage errors in restricted browser environments.
  }

  return "dark";
}

export function saveThemePreference(theme) {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors in restricted browser environments.
  }
}
