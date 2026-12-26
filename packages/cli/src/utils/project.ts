/**
 * Reads the user's project to place files where their framework expects them.
 * Nothing here assumes Next.js: aliases come from tsconfig/jsconfig "paths",
 * so `@/`, `~/` or any other prefix works in Vite, Next.js, React Router or Astro.
 */

import fs from "fs-extra";
import path from "path";

/** Import path the registry files use for the cn helper. */
export const REGISTRY_UTILS_IMPORT = "@/lib/utils";

const TS_CONFIGS = ["tsconfig.json", "tsconfig.app.json", "jsconfig.json"];

interface PathAliases {
  baseUrl: string;
  paths: Record<string, string[]>;
}

/** The parts of a tsconfig read here. */
interface TsConfig {
  compilerOptions?: { baseUrl?: string; paths?: Record<string, string[]> };
  extends?: string | string[];
  references?: { path?: unknown }[];
}

/** Strips comments and trailing commas from tsconfig-style JSON, leaving strings alone. */
export function parseJsonc(text: string): unknown {
  let out = "";
  let inString = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inString) {
      out += ch;
      if (ch === "\\") {
        out += next ?? "";
        i++;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      out += ch;
    } else if (ch === "/" && next === "/") {
      while (i < text.length && text[i] !== "\n") i++;
      out += "\n";
    } else if (ch === "/" && next === "*") {
      i += 2;
      while (i < text.length && !(text[i] === "*" && text[i + 1] === "/")) i++;
      i++;
    } else {
      out += ch;
    }
  }
  return JSON.parse(out.replace(/,(\s*[}\]])/g, "$1"));
}

function readCompilerOptions(file: string, seen = new Set<string>()): PathAliases | null {
  if (seen.has(file) || !fs.existsSync(file)) return null;
  seen.add(file);
  let json: TsConfig | null;
  try {
    json = parseJsonc(fs.readFileSync(file, "utf-8")) as TsConfig | null;
  } catch {
    return null;
  }
  const dir = path.dirname(file);
  const options = json?.compilerOptions ?? {};
  if (options.paths) {
    return { baseUrl: path.resolve(dir, options.baseUrl ?? "."), paths: options.paths };
  }
  // Follow a relative "extends" (package presets such as astro/tsconfigs carry no paths)
  const parents = ([] as string[]).concat(json?.extends ?? []);
  for (const parent of parents) {
    if (!parent.startsWith(".")) continue;
    const target = path.resolve(dir, parent.endsWith(".json") ? parent : `${parent}.json`);
    const found = readCompilerOptions(target, seen);
    if (found) return found;
  }
  // Vite splits its config: tsconfig.json only lists references
  for (const ref of json?.references ?? []) {
    if (typeof ref?.path !== "string") continue;
    const target = path.resolve(dir, ref.path);
    const refFile = target.endsWith(".json") ? target : path.join(target, "tsconfig.json");
    const found = readCompilerOptions(refFile, seen);
    if (found) return found;
  }
  return null;
}

export function getPathAliases(cwd: string): PathAliases | null {
  const seen = new Set<string>();
  for (const name of TS_CONFIGS) {
    const found = readCompilerOptions(path.join(cwd, name), seen);
    if (found) return found;
  }
  return null;
}

/**
 * Turns an import alias such as "@/components/glass-orbit" or "~/lib/utils"
 * into an absolute path, using the project's tsconfig/jsconfig paths.
 * Without a matching path entry: "@/" means src/ when it exists (else the
 * project root), "~/" means app/ when it exists, and anything else is
 * read as a path relative to the project.
 */
export function resolveAlias(alias: string, cwd: string = process.cwd()): string {
  const aliases = getPathAliases(cwd);
  if (aliases) {
    for (const [key, targets] of Object.entries(aliases.paths)) {
      const target = targets?.[0];
      if (!target) continue;
      if (key.endsWith("*")) {
        const prefix = key.slice(0, -1);
        if (alias.startsWith(prefix)) {
          const rest = alias.slice(prefix.length);
          return path.resolve(aliases.baseUrl, target.replace(/\*$/, "") + rest);
        }
      } else if (alias === key) {
        return path.resolve(aliases.baseUrl, target);
      }
    }
  }

  const match = alias.match(/^([@~#$])\/(.*)$/);
  if (match) {
    const [, prefix, rest] = match;
    const candidates = prefix === "~" ? ["app", "src"] : ["src"];
    const base = candidates.find((dir) => fs.existsSync(path.join(cwd, dir)));
    return path.resolve(cwd, base ?? ".", rest);
  }
  return path.resolve(cwd, alias);
}

/**
 * The utils alias names a module ("@/lib/utils"), so the cn helper is written
 * to that file, e.g. src/lib/utils.ts, which is what the import resolves to.
 */
export function resolveUtilsFile(alias: string, ext: string, cwd: string = process.cwd()): string {
  return `${resolveAlias(alias, cwd)}.${ext.replace(/^\./, "")}`;
}

/** Alias prefixes that read as an import alias even without a tsconfig "paths" entry. */
const ALIAS_PREFIX = /^[@~#$]\//;

/**
 * True when `alias` is a plain project path such as "src/lib/utils" rather
 * than an import alias ("@/lib/utils", "~/lib/utils" or a tsconfig "paths" key).
 */
export function isPlainPath(alias: string, cwd: string = process.cwd()): boolean {
  if (alias.startsWith(".") || alias.startsWith("/")) return true;
  if (ALIAS_PREFIX.test(alias)) return false;
  const aliases = getPathAliases(cwd);
  if (!aliases) return true;
  return !Object.keys(aliases.paths).some((key) =>
    key.endsWith("*") ? alias.startsWith(key.slice(0, -1)) : alias === key
  );
}

/**
 * Points the registry's `@/lib/utils` imports at the project's own utils.
 * With an alias the import uses it; with a plain path (a project without
 * aliases) the import is relative to the file being written.
 */
export function rewriteImports(
  content: string,
  utilsAlias: string,
  targetFile?: string,
  cwd: string = process.cwd()
): string {
  let specifier = utilsAlias;
  if (targetFile && isPlainPath(utilsAlias, cwd)) {
    const utilsFile = resolveAlias(utilsAlias, cwd);
    let rel = path.relative(path.dirname(targetFile), utilsFile).split(path.sep).join("/");
    if (!rel.startsWith(".")) rel = `./${rel}`;
    specifier = rel;
  }
  if (specifier === REGISTRY_UTILS_IMPORT) return content;
  return content.replace(/(from\s+["'])@\/lib\/utils(["'])/g, `$1${specifier}$2`);
}

/** Folders a wildcard alias may point at, in the order they are preferred. */
const SOURCE_ROOTS = ["src", "app", "."];

/**
 * Default component and utils locations for this project. Uses the project's
 * own wildcard alias (`@/*`, `~/*`, `#/*`...) when tsconfig/jsconfig maps one
 * to the source root; otherwise plain paths, so components import the cn
 * helper with a relative path and nothing depends on an alias that isn't set up.
 */
export function detectAliases(cwd: string = process.cwd()): { components: string; utils: string } {
  const aliases = getPathAliases(cwd);
  if (aliases) {
    let best: { prefix: string; rank: number } | null = null;
    for (const [key, targets] of Object.entries(aliases.paths)) {
      const target = targets?.[0];
      if (!key.endsWith("/*") || !target?.endsWith("*")) continue;
      const dir = path.relative(cwd, path.resolve(aliases.baseUrl, target.slice(0, -1))) || ".";
      const rank = SOURCE_ROOTS.indexOf(dir);
      if (rank === -1) continue;
      if (!best || rank < best.rank) best = { prefix: key.slice(0, -1), rank };
    }
    if (best) {
      return {
        components: `${best.prefix}components/glass-orbit`,
        utils: `${best.prefix}lib/utils`,
      };
    }
  }
  const base = fs.existsSync(path.join(cwd, "src")) ? "src/" : "";
  return { components: `${base}components/glass-orbit`, utils: `${base}lib/utils` };
}

/** Global CSS files, in the order the common React setups create them. */
const CSS_CANDIDATES = [
  "src/app/globals.css", // Next.js with src/
  "app/globals.css", // Next.js
  "src/index.css", // Vite
  "src/styles/globals.css",
  "src/styles/global.css", // Astro
  "app/app.css", // React Router 7
  "app/tailwind.css", // Remix
  "styles/globals.css",
  "src/global.css",
  "src/App.css",
];

/** Finds the project's global CSS file, or suggests one that fits its layout. */
export function detectGlobalCss(cwd: string = process.cwd()): string {
  const found = CSS_CANDIDATES.find((file) => fs.existsSync(path.join(cwd, file)));
  if (found) return found;
  if (fs.existsSync(path.join(cwd, "app"))) return "app/globals.css";
  if (fs.existsSync(path.join(cwd, "src"))) return "src/index.css";
  return "globals.css";
}
