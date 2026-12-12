import { execFileSync } from "node:child_process";
import path from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";

import { APP_VERSION, formatAppVersion, isValidSemver } from "@/helpers/version";
import pkg from "../../../package.json";
import { bumpSemver, detectBumpLevel } from "../../../scripts/bump-version.mjs";

describe("Application version helper", () => {
  it("injects the package.json version as valid SemVer", () => {
    expect(APP_VERSION).toBe(pkg.version);
    expect(isValidSemver(APP_VERSION)).toBe(true);
  });

  it("validates SemVer strings accurately", () => {
    expect(isValidSemver("1.1.0")).toBe(true);
    expect(isValidSemver("2.0.0-rc.1+build.7")).toBe(true);
    expect(isValidSemver("110")).toBe(false);
    expect(isValidSemver("v1.1.0")).toBe(false);
    expect(isValidSemver("01.0.0")).toBe(false);
  });

  it("formats display version cleanly", () => {
    expect(formatAppVersion()).toBe(`v${pkg.version}`);
  });

  it("infers SemVer bump levels and increments versions accurately", () => {
    expect(detectBumpLevel(["Sync", "fix: button alignment"])).toBe("patch");
    expect(detectBumpLevel(["fix: tweak", "feat(landing): add pricing section"])).toBe("minor");
    expect(detectBumpLevel(["feat!: redesign route structure"])).toBe("major");
    expect(detectBumpLevel(["chore: update\n\nBREAKING CHANGE: drop old route"])).toBe("major");

    expect(bumpSemver("1.1.0", "patch")).toBe("1.1.1");
    expect(bumpSemver("1.1.4", "minor")).toBe("1.2.0");
    expect(bumpSemver("1.4.2", "major")).toBe("2.0.0");
  });

  it("executes bump-version.mjs CLI cleanly including paths with spaces", () => {
    const scriptPath = path.resolve(import.meta.dirname, "../../../scripts/bump-version.mjs");
    const output = execFileSync(process.execPath, [scriptPath, "--dry-run"], {
      encoding: "utf-8",
    }).trim();
    expect(output).toMatch(/^version=\d+\.\d+\.\d+/);
    expect(output).toMatch(/\btag=v\d+\.\d+\.\d+\b/);
    expect(output).toMatch(/\bbumped=(true|false)\b/);
  });
});
