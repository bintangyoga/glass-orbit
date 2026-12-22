import changelog from "../../../../CHANGELOG.md?raw";

export interface LatestChange {
  version: string;
  /** "New", "Fixed" or "Changed". */
  kind: string;
  text: string;
}

interface Entry {
  version: string;
  kind: string;
  text: string;
}

/** Plain text from a changelog bullet: no bold, italic or code marks, links or issue numbers, one line. */
function plain(text: string) {
  // Code is set aside first, so a * or _ inside it stays
  const code: string[] = [];
  return text
    .replace(/`([^`]*)`/g, (_, inner: string) => `\0${code.push(inner) - 1}\0`)
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, "$2")
    .replace(/(^|[^\w*])([*_])(?=\S)([^*_]*[^*_\s])\2(?![\w*])/g, "$1$3")
    .replace(/\0(\d+)\0/g, (_, i: string) => code[Number(i)])
    .replace(/\s*\((?:#|GORB-)\d+(?:, (?:#|GORB-)\d+)*\)/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Every bullet of a changelog, newest first, with the version it belongs to. When a bullet
 * starts with "Undone:", the versions its first sentence names are left out: their changes are gone.
 */
export function parseChangelog(source: string): Entry[] {
  const entries: Entry[] = [];
  const undone = new Set<string>();
  for (const block of source.split(/^## /m).slice(1)) {
    const version = /^(\d+\.\d+\.\d+)/.exec(block)?.[1];
    if (!version || undone.has(version)) continue;
    for (const bullet of block.split(/^- /m).slice(1)) {
      if (bullet.startsWith("Undone:")) {
        for (const old of bullet.split(/\.\s/)[0].match(/\d+\.\d+\.\d+/g) ?? []) undone.add(old);
      }
      const body = plain(bullet.split(/\n(?=\S)/)[0]);
      const kind = /^(New|Fixed|Changed)\b:?/.exec(body)?.[1] ?? "Update";
      entries.push({ version, kind, text: body.replace(/^(New|Fixed|Changed):?\s*/, "") });
    }
  }
  return entries;
}

let entries: Entry[] | undefined;

/** The newest changelog bullet that names a component, or undefined when none does. */
export function latestChange(componentTitle: string): LatestChange | undefined {
  entries ??= parseChangelog(changelog);
  const word = new RegExp(`\\b${componentTitle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`);
  const hit = entries.find((entry) => word.test(entry.text));
  if (!hit) return undefined;
  const text = hit.text.length > 150 ? `${hit.text.slice(0, 147).trimEnd()}…` : hit.text;
  return { version: hit.version, kind: hit.kind, text };
}
