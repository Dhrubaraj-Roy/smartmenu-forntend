const DEFAULT_API_BASE_URL = "http://127.0.0.1:8000";

function normalizeBaseUrl(rawUrl) {
  const candidate = (rawUrl ?? "").trim() || DEFAULT_API_BASE_URL;
  return candidate.replace(/\/+$/, "");
}

export const env = Object.freeze({
  apiBaseUrl: normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL),
});
