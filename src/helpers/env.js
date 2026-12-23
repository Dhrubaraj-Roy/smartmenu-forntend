const DEFAULT_API_BASE_URL = "http://127.0.0.1:8000";

function normalizeBaseUrl(rawUrl) {
  const trimmed = (rawUrl ?? "").trim();
  if (trimmed) {
    return trimmed.replace(/\/+$/, "");
  }

  // In local Vite dev (`npm run dev`), call same-origin `/api/...` so Vite proxies
  // to Django without cross-origin CORS/Private-Network-Access preflight blocks.
  if (import.meta.env.DEV && import.meta.env.MODE !== "test") {
    return "";
  }

  return DEFAULT_API_BASE_URL;
}

export const apiURL = normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL);
export function getSeasonalThemeFallback() {
  return (import.meta.env.VITE_SEASONAL_THEME ?? "").trim().toLowerCase();
}
export const isProduction = import.meta.env.PROD;
