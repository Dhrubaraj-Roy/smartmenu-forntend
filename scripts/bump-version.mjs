import { execFileSync, spawnSync } from "node:child_process";
import { appendFileSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { isValidSemver, parseSemver } from "../src/helpers/semver.js";

const BREAKING_SUBJECT_RE = /^[a-z]+(?:\([^)]+\))?!:/i;
const FEAT_SUBJECT_RE = /^feat(?:\([^)]+\))?:/i;

export { parseSemver };

export function bumpSemver(version, level) {
  const [major, minor, patch] = parseSemver(version);
  if (level === "major") return `${major + 1}.0.0`;
  if (level === "minor") return `${major}.${minor + 1}.0`;
  if (level === "patch") return `${major}.${minor}.${patch + 1}`;
  throw new Error(`Unsupported bump level: ${JSON.stringify(level)}`);
}

export function detectBumpLevel(commitMessages) {
  let level = "patch";
  for (const message of commitMessages) {
    const lines = message
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (lines.length === 0) continue;
    const subject = lines[0];
    if (BREAKING_SUBJECT_RE.test(subject) || message.includes("BREAKING CHANGE:")) {
      return "major";
    }
    if (FEAT_SUBJECT_RE.test(subject)) {
      level = "minor";
    }
  }
  return level;
}

function runGit(args, cwd) {
  return execFileSync("git", args, { cwd, encoding: "utf-8" }).trim();
}

function tagExists(tag, cwd) {
  const out = runGit(["tag", "--list", tag], cwd);
  return out.split(/\r?\n/).includes(tag);
}

function latestVersionTag(cwd) {
  const result = spawnSync(
    "git",
    ["describe", "--tags", "--abbrev=0", "--match", "v[0-9]*", "HEAD"],
    { cwd, encoding: "utf-8" }
  );
  if (result.status !== 0) {
    return null;
  }
  return result.stdout.trim() || null;
}

function commitsSince(tag, cwd) {
  const revRange = tag ? `${tag}..HEAD` : "HEAD";
  const raw = runGit(["log", revRange, "--format=%B%x1e"], cwd);
  return raw
    .split("\x1e")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function writeGithubOutput(values) {
  const outputPath = process.env.GITHUB_OUTPUT;
  if (!outputPath) return;
  const lines = Object.entries(values)
    .map(([key, value]) => `${key}=${value}\n`)
    .join("");
  appendFileSync(outputPath, lines, "utf-8");
}

function main() {
  const dryRun = process.argv.includes("--dry-run");
  const repoRoot = path.resolve(import.meta.dirname, "..");
  const pkgPath = path.join(repoRoot, "package.json");
  const pkg = JSON.parse(readFileSync(pkgPath, "utf-8"));
  const currentVersion = String(pkg.version || "").trim();
  if (!isValidSemver(currentVersion)) {
    throw new Error(`Invalid package.json SemVer version: ${JSON.stringify(pkg.version)}`);
  }
  const currentTag = `v${currentVersion}`;

  let nextVersion = currentVersion;
  let bumped = false;

  if (tagExists(currentTag, repoRoot)) {
    const latestTag = latestVersionTag(repoRoot);
    const commits = commitsSince(latestTag, repoRoot);
    if (commits.length > 0) {
      const level = detectBumpLevel(commits);
      nextVersion = bumpSemver(currentVersion, level);
      bumped = true;
      if (!dryRun) {
        execFileSync("npm", ["version", level, "--no-git-tag-version"], {
          cwd: repoRoot,
          stdio: "inherit",
        });
      }
    }
  }

  const nextTag = `v${nextVersion}`;
  writeGithubOutput({
    version: nextVersion,
    tag: nextTag,
    bumped: bumped ? "true" : "false",
  });
  console.log(`version=${nextVersion} tag=${nextTag} bumped=${bumped}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main();
}
