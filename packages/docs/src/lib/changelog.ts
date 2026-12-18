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

/** Plain text from a changelog bullet: no code marks, links or issue numbers, one line. */
function plain(text: string) {
  return text
    .replace(/`([^`]*)`/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\s*\(#\d+\)/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Every bullet of the changelog, newest first, with the version it belongs to. */
function parse(): Entry[] {
  const entries: Entry[] = [];
  for (const block of changelog.split(/^## /m).slice(1)) {
    const version = /^(\d+\.\d+\.\d+)/.exec(block)?.[1];
    if (!version) continue;
    for (const bullet of block.split(/^- /m).slice(1)) {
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
  entries ??= parse();
  const word = new RegExp(`\\b${componentTitle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`);
  const hit = entries.find((entry) => word.test(entry.text));
  if (!hit) return undefined;
  const text = hit.text.length > 150 ? `${hit.text.slice(0, 147).trimEnd()}…` : hit.text;
  return { version: hit.version, kind: hit.kind, text };
}
