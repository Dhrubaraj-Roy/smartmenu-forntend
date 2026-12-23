import { lazy } from "react";

import { getSeasonalThemeFallback } from "@/helpers/env";

export const SEASONAL_THEME_KEYS = Object.freeze({
  NONE: "none",
  WINTER: "winter",
  DIWALI: "diwali",
});

const VALID_THEMES = new Set(Object.values(SEASONAL_THEME_KEYS));

/**
 * Registry mapping seasonal theme keys to lazy-loaded backdrop components.
 * Setting the backend DB setting or env fallback to "none" skips loading backdrop chunks.
 */
export const SEASONAL_BACKDROPS = {
  [SEASONAL_THEME_KEYS.NONE]: null,
  [SEASONAL_THEME_KEYS.WINTER]: lazy(() => import("@/components/SnowfallBackdrop")),
  [SEASONAL_THEME_KEYS.DIWALI]: lazy(() => import("@/components/DiwaliBackdrop")),
};

function parseValidTheme(rawTheme) {
  const normalized = typeof rawTheme === "string" ? rawTheme.trim().toLowerCase() : "";
  return VALID_THEMES.has(normalized) ? normalized : null;
}

export function normalizeSeasonalTheme(rawTheme) {
  return parseValidTheme(rawTheme) ?? SEASONAL_THEME_KEYS.NONE;
}

export function isValidSeasonalTheme(rawTheme) {
  return parseValidTheme(rawTheme) !== null;
}

export function getFallbackSeasonalTheme() {
  return normalizeSeasonalTheme(getSeasonalThemeFallback());
}
