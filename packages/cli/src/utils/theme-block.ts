/**
 * Finds the theme block that `init` or `theme apply` wrote into a global CSS
 * file, so `theme apply` replaces it instead of appending a second copy.
 */

/** Last line of every generated theme block. */
export const THEME_END_MARKER = "/* glass-orbit theme:end */";

const HEADER = /\/\*\s*(?:glass-orbit|orbit-ui) theme\b[^*]*\*\//;

/** Index just past the `}` that closes the `{` at `open`, skipping comments and strings. */
function closingBrace(css: string, open: number): number {
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    const ch = css[i];
    if (ch === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      if (end === -1) return -1;
      i = end + 1;
    } else if (ch === '"' || ch === "'") {
      const end = css.indexOf(ch, i + 1);
      if (end === -1) return -1;
      i = end;
    } else if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) return i + 1;
    }
  }
  return -1;
}

/** Finds `selector { ... }` starting at or after `from`. Returns [start, end) or null. */
function findRule(css: string, selector: RegExp, from: number): [number, number] | null {
  const re = new RegExp(selector.source, "g");
  re.lastIndex = from;
  const match = re.exec(css);
  if (!match) return null;
  const open = css.indexOf("{", match.index);
  const end = closingBrace(css, open);
  return end === -1 ? null : [match.index, end];
}

/**
 * Returns `existing` with its generated theme block replaced by `themeCss`,
 * or null when the file has no generated theme block.
 *
 * Handles blocks written by every CLI version: with the end marker (0.6.0+),
 * or without it (the header comment, then the `:root` and `.dark` rules),
 * Windows line endings, and rules or blank lines the user added in between.
 */
export function replaceThemeBlock(existing: string, themeCss: string): string | null {
  const eol = existing.includes("\r\n") ? "\r\n" : "\n";
  const css = existing.replace(/\r\n/g, "\n");
  const next = themeCss.replace(/\r\n/g, "\n").trimEnd();

  const header = HEADER.exec(css);
  if (!header) return null;
  const start = header.index;

  let result: string | null = null;
  const marker = css.indexOf(THEME_END_MARKER, start);
  if (marker !== -1) {
    result = css.slice(0, start) + next + css.slice(marker + THEME_END_MARKER.length);
  } else {
    // Older blocks: header, the :root rule, then the .dark rule with --orbit-* variables.
    const root = findRule(css, /(^|\n)\s*:root\s*\{/, start);
    if (!root) return null;
    let rest = css.slice(root[1]);
    const dark = findRule(rest, /(^|\n)\s*\.dark\s*\{/, 0);
    if (dark && rest.slice(dark[0], dark[1]).includes("--orbit-")) {
      // Keep anything the user wrote between the two rules
      const between = rest.slice(0, dark[0]).trim();
      rest = (between ? `\n\n${between}` : "") + rest.slice(dark[1]);
    }
    result = css.slice(0, start) + next + rest;
  }

  return eol === "\n" ? result : result.replace(/\n/g, eol);
}

/** True when the CSS already holds a generated theme block. */
export function hasThemeBlock(existing: string): boolean {
  return HEADER.test(existing);
}
