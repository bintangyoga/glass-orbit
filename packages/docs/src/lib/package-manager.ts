import { useSyncExternalStore } from "react";

export const packageManagers = ["npm", "pnpm", "yarn", "bun"] as const;
export type PackageManager = (typeof packageManagers)[number];

/** Where the docs keep the chosen package manager, so every command block on every page follows it. */
const KEY = "glass-orbit-docs-pm";
const listeners = new Set<() => void>();

function read(): PackageManager {
  try {
    const value = localStorage.getItem(KEY);
    if (value && (packageManagers as readonly string[]).includes(value)) return value as PackageManager;
  } catch {
    // Storage can be blocked; fall back to npm.
  }
  return "npm";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function setPackageManager(pm: PackageManager) {
  try {
    localStorage.setItem(KEY, pm);
  } catch {
    // Still switch for this page.
  }
  memory = pm;
  listeners.forEach((listener) => listener());
}

let memory: PackageManager | undefined;

/** The chosen package manager. Prerendered HTML shows npm; the browser switches after hydration. */
export function usePackageManager() {
  return useSyncExternalStore(
    subscribe,
    () => memory ?? read(),
    () => "npm" as PackageManager,
  );
}

/** True when a snippet is npm or npx commands that the other package managers can run too. */
export function isPackageCommand(code: string) {
  return /^(npx|npm) /.test(code.trimStart());
}

/** Rewrites one npm or npx command line for another package manager. Other lines stay as they are. */
function convertLine(line: string, pm: PackageManager) {
  if (pm === "npm") return line;

  let m = line.match(/^npx (.+)$/);
  if (m) return { pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx" }[pm] + " " + m[1];

  m = line.match(/^npm create (\S+?)(?:@latest)? (\S+) -- (.+)$/);
  if (m) return `${pm} create ${m[1]} ${m[2]} ${m[3]}`;

  m = line.match(/^npm create (.+)$/);
  if (m) return `${pm} create ${m[1]}`;

  m = line.match(/^npm (?:install|i) (-D |--save-dev )?(.+)$/);
  if (m) {
    const dev = m[1] ? (pm === "bun" ? "-d " : "-D ") : "";
    return `${pm} add ${dev}${m[2]}`;
  }

  if (line === "npm install") return `${pm} install`;

  m = line.match(/^npm run (.+)$/);
  if (m) return pm === "bun" ? `bun run ${m[1]}` : `${pm} ${m[1]}`;

  return line;
}

export function convertCommands(code: string, pm: PackageManager) {
  return code
    .split("\n")
    .map((line) => convertLine(line, pm))
    .join("\n");
}
