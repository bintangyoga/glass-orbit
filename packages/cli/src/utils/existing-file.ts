/**
 * Decides what `add` does with a file that is already in the project, so it
 * only asks when writing would really change something the user may have edited.
 */

/** Same text once line endings and trailing whitespace at the end are ignored. */
export function sameContent(existing: string, next: string): boolean {
  const normalize = (text: string) => text.replace(/\r\n/g, "\n").trimEnd();
  return normalize(existing) === normalize(next);
}

/** Names a module exports: `export function cn`, `export const cn`, `export { cn, other as name }`. */
export function exportedNames(source: string): Set<string> {
  const names = new Set<string>();
  const declaration =
    /export\s+(?:default\s+)?(?:declare\s+)?(?:async\s+)?(?:function\*?|const|let|var|class)\s+([A-Za-z_$][\w$]*)/g;
  for (const match of source.matchAll(declaration)) names.add(match[1]);
  const list = /export\s+(?:type\s+)?\{([^}]*)\}/g;
  for (const match of source.matchAll(list)) {
    for (const part of match[1].split(",")) {
      const name = part.trim().split(/\s+as\s+/).pop()?.trim();
      if (name) names.add(name);
    }
  }
  return names;
}

/**
 * True when the user's utils file already exports everything the registry's
 * utils file does (today just `cn`), so it can stay as it is: it may be the one
 * `init` wrote, a reformatted copy, or their own helpers from another library.
 */
export function providesExports(existing: string, registry: string): boolean {
  const needed = exportedNames(registry);
  if (needed.size === 0) return false;
  const have = exportedNames(existing);
  for (const name of needed) if (!have.has(name)) return false;
  return true;
}
