import { isValidSemver, SEMVER_RE } from "./semver.js";

export { isValidSemver, SEMVER_RE };

export const APP_VERSION = typeof __APP_VERSION__ === "string" ? __APP_VERSION__ : "0.0.0";
export const APP_COMMIT = typeof __APP_COMMIT__ === "string" ? __APP_COMMIT__ : "";

export function formatAppVersion({ includeCommit = false } = {}) {
  const base = `v${APP_VERSION}`;
  if (includeCommit && APP_COMMIT) {
    return `${base} (${APP_COMMIT})`;
  }
  return base;
}
