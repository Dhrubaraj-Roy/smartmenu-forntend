export const SEMVER_RE =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;

export function isValidSemver(value) {
  return typeof value === "string" && SEMVER_RE.test(value.trim());
}

export function parseSemver(version) {
  const normalized = String(version || "").trim();
  const match = SEMVER_RE.exec(normalized);
  if (!match) {
    throw new Error(`Invalid SemVer version: ${JSON.stringify(version)}`);
  }
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}
