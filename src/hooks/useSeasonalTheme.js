import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";

import {
  fetchSiteConfig,
  readSessionSeasonalTheme,
  SITE_CONFIG_STALE_TIME_MS,
  siteConfigQueryKeys,
  writeSessionSeasonalTheme,
} from "@/services/siteConfig";
import {
  getFallbackSeasonalTheme,
  isValidSeasonalTheme,
  normalizeSeasonalTheme,
} from "@/themes/seasonalRegistry";

let activeSeasonalConsumers = 0;

/**
 * Subscribe to platform seasonal theme config on routes that render seasonal themes.
 * Uses sessionStorage priming to avoid initial FOUC, falls back to VITE_SEASONAL_THEME on error,
 * and reference-counts root dataset cleanup so multiple consumers never clobber one another.
 */
export default function useSeasonalTheme() {
  const envFallback = getFallbackSeasonalTheme();
  const cachedSessionTheme = readSessionSeasonalTheme();
  const initialTheme = isValidSeasonalTheme(cachedSessionTheme)
    ? normalizeSeasonalTheme(cachedSessionTheme)
    : envFallback;

  const { data } = useQuery({
    queryKey: siteConfigQueryKeys.siteConfig(),
    queryFn: ({ signal }) => fetchSiteConfig({ signal }),
    staleTime: SITE_CONFIG_STALE_TIME_MS,
    retry: 1,
  });

  const resolvedTheme = data?.seasonal_theme
    ? normalizeSeasonalTheme(data.seasonal_theme)
    : initialTheme;

  useEffect(() => {
    if (data?.seasonal_theme) {
      writeSessionSeasonalTheme(normalizeSeasonalTheme(data.seasonal_theme));
    }
  }, [data?.seasonal_theme]);

  useEffect(() => {
    activeSeasonalConsumers += 1;
    return () => {
      activeSeasonalConsumers = Math.max(0, activeSeasonalConsumers - 1);
      if (activeSeasonalConsumers === 0) {
        delete document.documentElement.dataset.seasonalTheme;
      }
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.seasonalTheme = resolvedTheme;
  }, [resolvedTheme]);

  return resolvedTheme;
}
