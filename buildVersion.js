import { readFileSync } from "node:fs";
import path from "node:path";

import { isValidSemver } from "./src/helpers/semver.js";

/**
 * Read and validate the package release version and commit SHA for Vite/Vitest build injection.
 */
export function getBuildDefines(rootDir = import.meta.dirname) {
  const pkgPath = path.resolve(rootDir, "package.json");
  const pkg = JSON.parse(readFileSync(pkgPath, "utf-8"));
  const version = String(pkg.version || "").trim();

  if (!isValidSemver(version)) {
    throw new Error(
      `Invalid package.json version "${version}". Expected SemVer MAJOR.MINOR.PATCH.`
    );
  }

  const rawCommit =
    process.env.VITE_APP_COMMIT || process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA || "";
  const commit = rawCommit.trim().slice(0, 7);

  return {
    __APP_VERSION__: JSON.stringify(version),
    __APP_COMMIT__: JSON.stringify(commit),
  };
}
