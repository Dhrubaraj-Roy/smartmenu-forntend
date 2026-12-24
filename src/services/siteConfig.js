import { publicRequest } from "@/services/client";

export const SITE_CONFIG_STALE_TIME_MS = 5 * 60 * 1000;
const SEASONAL_THEME_STORAGE_KEY = "smartmenu_seasonal_theme";

export const siteConfigQueryKeys = {
  siteConfig: () => ["site-config"],
};

export function fetchSiteConfig({ signal } = {}) {
  return publicRequest("/api/site-config/", {
    signal,
    trackWakeup: false,
  });
}

export function readSessionSeasonalTheme() {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.sessionStorage.getItem(SEASONAL_THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function writeSessionSeasonalTheme(theme) {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.sessionStorage.setItem(SEASONAL_THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage quota or private-mode restrictions cleanly
  }
}
