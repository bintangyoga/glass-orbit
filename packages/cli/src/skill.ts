import fs from "fs-extra";
import path from "path";
import chalk from "chalk";
import { OrbitUIConfig, writeConfig } from "./config";

/**
 * The agent skill: SKILL.md plus reference files that teach coding agents
 * (Claude Code and others that read Agent Skills) how to use glass-orbit.
 * It is generated from the registry and the docs by scripts/generate-skill.mjs
 * and ships in the npm package next to the registry.
 */

/** Where the skill goes in the user's project unless glass-orbit.json says otherwise. */
export const DEFAULT_SKILL_PATH = ".claude/skills/glass-orbit";

/** The skill bundled with this CLI. Works from both src/ and dist/. */
export const BUNDLED_SKILL_DIR = path.resolve(__dirname, "../skill/glass-orbit");

const SKILL_FILE = "SKILL.md";
const MARKER = "generated-by: glass-orbit";

export interface SkillInfo {
  /** The SKILL.md was written by glass-orbit, so the CLI may replace it. */
  ours: boolean;
  version?: string;
}

/** Reads the frontmatter of a skill folder's SKILL.md; undefined when there is none. */
export function readSkillInfo(dir: string): SkillInfo | undefined {
  const file = path.join(dir, SKILL_FILE);
  if (!fs.existsSync(file)) return undefined;
  const text = fs.readFileSync(file, "utf8");
  const front = text.startsWith("---") ? text.slice(3, text.indexOf("\n---", 3)) : "";
  const version = front.match(/^\s*version:\s*"?([^"\s]+)"?\s*$/m)?.[1];
  return { ours: front.includes(MARKER), version };
}

export function bundledSkillVersion(): string | undefined {
  return readSkillInfo(BUNDLED_SKILL_DIR)?.version;
}

/** -1, 0 or 1, comparing x.y.z versions (a pre-release suffix is ignored). */
export function compareVersions(a: string, b: string): number {
  const pa = a.split("-")[0].split(".").map(Number);
  const pb = b.split("-")[0].split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d > 0 ? 1 : -1;
  }
  return 0;
}

function listFiles(dir: string, base = dir): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? listFiles(full, base) : [path.relative(base, full)];
  });
}

function sameFolder(a: string, b: string): boolean {
  if (!fs.existsSync(a) || !fs.existsSync(b)) return false;
  const fa = listFiles(a).sort();
  const fb = listFiles(b).sort();
  if (fa.join("\n") !== fb.join("\n")) return false;
  return fa.every((f) => fs.readFileSync(path.join(a, f)).equals(fs.readFileSync(path.join(b, f))));
}

export type SkillResult = "installed" | "updated" | "unchanged" | "not-ours" | "missing-bundle";

/**
 * Copies the bundled skill to `dir`, replacing an older glass-orbit skill there.
 * A folder whose SKILL.md glass-orbit did not write is left alone unless `force`.
 */
export async function installSkill(dir: string, { force = false } = {}): Promise<SkillResult> {
  if (!fs.existsSync(path.join(BUNDLED_SKILL_DIR, SKILL_FILE))) return "missing-bundle";
  const existing = readSkillInfo(dir);
  if (existing && !existing.ours && !force) return "not-ours";
  if (existing && sameFolder(BUNDLED_SKILL_DIR, dir)) return "unchanged";
  // Replace the whole folder, so reference files that were renamed or removed go too
  if (await fs.pathExists(dir)) await fs.remove(dir);
  await fs.ensureDir(path.dirname(dir));
  await fs.copy(BUNDLED_SKILL_DIR, dir);
  return existing ? "updated" : "installed";
}

/** Removes the skill folder if glass-orbit wrote it (or with `force`). */
export async function removeSkill(dir: string, { force = false } = {}): Promise<"removed" | "absent" | "not-ours"> {
  const existing = readSkillInfo(dir);
  if (!existing) {
    if (await fs.pathExists(dir)) {
      if (!force) return "not-ours";
      await fs.remove(dir);
      return "removed";
    }
    return "absent";
  }
  if (!existing.ours && !force) return "not-ours";
  await fs.remove(dir);
  return "removed";
}

export function skillPathOf(config: Pick<OrbitUIConfig, "skill">): string | undefined {
  if (config.skill === false) return undefined;
  return config.skill?.path ?? DEFAULT_SKILL_PATH;
}

/**
 * Keeps the project's skill in step with the CLI, after `add`:
 * - projects set up before the skill existed get it, and glass-orbit.json records it;
 * - an older glass-orbit skill is updated to this CLI's version (never downgraded);
 * - nothing happens when the project opted out (`"skill": false`), when the folder
 *   was deleted by hand, or when the folder holds someone else's skill.
 * Returns a line to print, or undefined.
 */
export async function syncSkill(config: OrbitUIConfig): Promise<string | undefined> {
  if (config.skill === false) return undefined;
  const dir = skillPathOf(config)!;
  const bundled = bundledSkillVersion();
  if (!bundled) return undefined;

  if (config.skill === undefined) {
    const result = await installSkill(dir);
    if (result === "not-ours" || result === "missing-bundle") return undefined;
    await writeConfig({ ...config, skill: { path: dir } });
    return (
      chalk.gray("  Agent skill added to ") +
      chalk.cyan(dir) +
      chalk.gray(", so coding agents know glass-orbit. Remove it with ") +
      chalk.cyan("npx glass-orbit skill remove")
    );
  }

  const installed = readSkillInfo(dir);
  if (!installed) {
    return chalk.gray("  Agent skill not found in ") + chalk.cyan(dir) + chalk.gray(". Add it back with ") + chalk.cyan("npx glass-orbit skill");
  }
  if (!installed.ours) return undefined;
  if (installed.version && compareVersions(installed.version, bundled) >= 0) return undefined;
  const result = await installSkill(dir);
  if (result === "updated") {
    return chalk.gray(`  Agent skill updated to ${bundled} in `) + chalk.cyan(dir);
  }
  return undefined;
}
