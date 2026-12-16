#!/usr/bin/env node
/**
 * Generates the glass-orbit agent skill (packages/cli/skill/glass-orbit) from the
 * sources of truth in this repository:
 *
 * - the component registry (packages/cli/src/registry/items.ts, read from dist/)
 * - the component sources (packages/cli/registry/ui/*.tsx), for their exports
 * - the docs pages (packages/docs/src/pages/docs/**), for prose, examples and props
 * - the default theme (packages/cli/src/theme.ts, read from dist/)
 * - the hand-written parts in packages/cli/skill-src/
 *
 * Run it with `npm run skill --workspace=packages/cli` (builds the CLI first).
 * `--check` exits with 1 when the committed skill is out of date, without writing.
 * The output is deterministic: the same sources always give the same files.
 */

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ts = require("typescript");

const CLI_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REPO_DIR = path.resolve(CLI_DIR, "../..");
const DOCS_PAGES = path.join(REPO_DIR, "packages/docs/src/pages/docs");
const REGISTRY_DIR = path.join(CLI_DIR, "registry");
const TEMPLATE_DIR = path.join(CLI_DIR, "skill-src");
const OUT_DIR = path.join(CLI_DIR, "skill/glass-orbit");
const SITE = "https://orbit.bintangyoga.dev";
/** Where `glass-orbit init` puts components unless the project says otherwise. */
const DEFAULT_COMPONENTS_ALIAS = "@/components/glass-orbit";

const check = process.argv.includes("--check");

const { version } = JSON.parse(fs.readFileSync(path.join(CLI_DIR, "package.json"), "utf8"));
let registryEntries;
let theme;
try {
  ({ registryEntries } = require(path.join(CLI_DIR, "dist/registry/items.js")));
  theme = require(path.join(CLI_DIR, "dist/theme.js"));
} catch {
  console.error("Build the CLI first: npm run build --workspace=packages/cli (or npm run skill, which does both).");
  process.exit(1);
}

/** Docs pages that are about the skill itself or have nothing for an agent. */
const SKIPPED_PAGES = new Set(["ai-agents"]);

// ---------------------------------------------------------------------------
// Small helpers

const entities = {
  "&apos;": "'",
  "&quot;": '"',
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&nbsp;": " ",
  "&rarr;": "→",
  "&larr;": "←",
  "&mdash;": "—",
  "&ndash;": "–",
  "&hellip;": "…",
  "&times;": "×",
};
function decode(text) {
  return text
    .replace(/&[a-z]+;/g, (m) => entities[m] ?? m)
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)));
}

/** JSX text whitespace rules: drop blank lines, trim inner line ends, join with spaces. */
function jsxText(raw) {
  const lines = raw.split(/\r?\n/);
  if (lines.length === 1) return decode(raw);
  const kept = [];
  lines.forEach((line, i) => {
    let l = line;
    if (i > 0) l = l.replace(/^\s+/, "");
    if (i < lines.length - 1) l = l.replace(/\s+$/, "");
    if (l) kept.push(l);
  });
  return decode(kept.join(" "));
}

function tidy(text) {
  return text.replace(/[ \t]+/g, " ").replace(/ +([.,;:!?)])/g, "$1").trim();
}

function fence(code, lang = "") {
  const body = code.replace(/^\n+|\s+$/g, "");
  const ticks = body.includes("```") ? "````" : "```";
  return `${ticks}${lang}\n${body}\n${ticks}`;
}

function cell(text) {
  return String(text ?? "").replace(/\|/g, "\\|").replace(/\n+/g, " ").trim();
}

function table(headers, rows) {
  return [
    `| ${headers.join(" | ")} |`,
    `| ${headers.map(() => "---").join(" | ")} |`,
    ...rows.map((row) => `| ${row.map(cell).join(" | ")} |`),
  ].join("\n");
}

function writeOut(files) {
  const wanted = new Map(files.map((f) => [path.join(OUT_DIR, f.path), f.content]));
  const existing = fs.existsSync(OUT_DIR) ? listFiles(OUT_DIR) : [];
  const stale = [];
  for (const [file, content] of wanted) {
    const current = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
    if (current !== content) stale.push(path.relative(REPO_DIR, file));
  }
  for (const file of existing) {
    if (!wanted.has(file)) stale.push(`${path.relative(REPO_DIR, file)} (should not exist)`);
  }
  if (check) {
    if (stale.length) {
      console.error("The agent skill is out of date. Run: npm run skill --workspace=packages/cli");
      for (const f of stale) console.error(`  ${f}`);
      process.exit(1);
    }
    console.log(`Agent skill is up to date (${wanted.size} files).`);
    return;
  }
  for (const file of existing) if (!wanted.has(file)) fs.rmSync(file);
  for (const [file, content] of wanted) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  }
  console.log(
    stale.length
      ? `Agent skill updated: ${stale.length} file(s) changed, ${wanted.size} in total.`
      : `Agent skill unchanged (${wanted.size} files).`,
  );
}

function listFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? listFiles(p) : [p];
  });
}

// ---------------------------------------------------------------------------
// Reading TSX

function parse(file) {
  return ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
}

/** Top-level `const name = …` initialisers of a file, to resolve identifiers in examples. */
function constsOf(source) {
  const consts = new Map();
  for (const stmt of source.statements) {
    if (!ts.isVariableStatement(stmt)) continue;
    for (const decl of stmt.declarationList.declarations) {
      if (ts.isIdentifier(decl.name) && decl.initializer) consts.set(decl.name.text, decl.initializer);
    }
  }
  return consts;
}

function tagName(node) {
  const opening = ts.isJsxElement(node) ? node.openingElement : node;
  return opening.tagName.getText();
}

function attrs(node) {
  const opening = ts.isJsxElement(node) ? node.openingElement : node;
  const map = new Map();
  for (const prop of opening.attributes.properties) {
    if (ts.isJsxAttribute(prop)) map.set(prop.name.getText(), prop.initializer);
  }
  return map;
}

function childrenOf(node) {
  if (ts.isJsxElement(node) || ts.isJsxFragment(node)) return [...node.children];
  return [];
}

/**
 * Turns one docs page (or any TSX file with JSX prose) into Markdown.
 * Known docs building blocks become headings, code fences and tables; plain HTML
 * becomes Markdown; live demos (other capitalised components) are left out, since
 * every demo on the docs site has its code next to it.
 */
class PageReader {
  constructor(file, linkFor) {
    this.source = parse(file);
    this.consts = constsOf(this.source);
    this.linkFor = linkFor;
  }

  /** A literal value: strings, numbers, arrays, objects, consts; undefined when not literal. */
  value(expr) {
    if (!expr) return undefined;
    if (ts.isParenthesizedExpression(expr) || ts.isAsExpression(expr) || ts.isSatisfiesExpression?.(expr))
      return this.value(expr.expression);
    if (ts.isStringLiteral(expr) || ts.isNoSubstitutionTemplateLiteral(expr)) return expr.text;
    if (ts.isNumericLiteral(expr)) return Number(expr.text);
    if (expr.kind === ts.SyntaxKind.TrueKeyword) return true;
    if (expr.kind === ts.SyntaxKind.FalseKeyword) return false;
    if (ts.isTemplateExpression(expr)) {
      let out = expr.head.text;
      for (const span of expr.templateSpans) {
        const v = this.value(span.expression);
        out += (typeof v === "string" || typeof v === "number" ? v : `\${${span.expression.getText()}}`) + span.literal.text;
      }
      return out;
    }
    if (ts.isArrayLiteralExpression(expr)) return expr.elements.map((e) => this.value(e));
    if (ts.isObjectLiteralExpression(expr)) {
      const obj = {};
      for (const p of expr.properties) {
        if (ts.isPropertyAssignment(p)) obj[p.name.getText().replace(/^["']|["']$/g, "")] = this.value(p.initializer);
        else if (ts.isShorthandPropertyAssignment(p)) obj[p.name.text] = this.value(p.name);
      }
      return obj;
    }
    if (ts.isIdentifier(expr) && this.consts.has(expr.text)) return this.value(this.consts.get(expr.text));
    if (ts.isJsxElement(expr) || ts.isJsxFragment(expr) || ts.isJsxSelfClosingElement(expr)) return tidy(this.inline(expr));
    return undefined;
  }

  attrValue(init) {
    if (!init) return true;
    if (ts.isStringLiteral(init)) return init.text;
    if (ts.isJsxExpression(init)) return this.value(init.expression);
    return this.value(init);
  }

  attrText(init) {
    if (!init) return "";
    if (ts.isStringLiteral(init)) return decode(init.text);
    if (ts.isJsxExpression(init)) {
      const e = init.expression;
      if (e && (ts.isJsxElement(e) || ts.isJsxFragment(e) || ts.isJsxSelfClosingElement(e))) return tidy(this.inline(e));
      const v = this.value(e);
      return typeof v === "string" ? v : "";
    }
    return "";
  }

  /** Inline Markdown for text, code, links and emphasis. */
  inline(node) {
    if (ts.isJsxText(node)) return jsxText(node.text);
    if (ts.isJsxExpression(node)) {
      const e = node.expression;
      if (!e) return "";
      if (ts.isJsxElement(e) || ts.isJsxFragment(e) || ts.isJsxSelfClosingElement(e)) return this.inline(e);
      const v = this.value(e);
      return typeof v === "string" || typeof v === "number" ? String(v) : "";
    }
    if (ts.isJsxFragment(node)) return node.children.map((c) => this.inline(c)).join("");
    if (ts.isJsxSelfClosingElement(node)) return tagName(node) === "br" ? " " : "";
    if (!ts.isJsxElement(node)) return "";
    const tag = tagName(node);
    const inner = node.children.map((c) => this.inline(c)).join("");
    switch (tag) {
      case "code":
      case "kbd":
        return `\`${inner.trim()}\``;
      case "strong":
      case "b":
        return `**${inner.trim()}**`;
      case "em":
      case "i":
        return `*${inner.trim()}*`;
      case "a": {
        const href = this.attrValue(attrs(node).get("href"));
        return typeof href === "string" ? `[${inner.trim()}](${this.linkFor(href)})` : inner;
      }
      default:
        return /^[A-Z]/.test(tag) && !["Link"].includes(tag) ? "" : inner;
    }
  }

  /** Block Markdown, as a list of paragraphs. */
  blocks(node, level) {
    if (ts.isJsxText(node)) {
      const t = tidy(jsxText(node.text));
      return t ? [t] : [];
    }
    if (ts.isJsxExpression(node)) {
      const v = node.expression && this.value(node.expression);
      return typeof v === "string" && v.trim() ? [tidy(v)] : [];
    }
    if (ts.isJsxFragment(node)) return node.children.flatMap((c) => this.blocks(c, level));
    if (!ts.isJsxElement(node) && !ts.isJsxSelfClosingElement(node)) return [];

    const tag = tagName(node);
    const a = attrs(node);
    const kids = childrenOf(node);
    const childBlocks = () => kids.flatMap((c) => this.blocks(c, level));

    switch (tag) {
      case "DocSection": {
        const out = [`${"#".repeat(level)} ${this.attrText(a.get("title"))}`];
        const desc = this.attrText(a.get("description"));
        if (desc) out.push(desc);
        return [...out, ...kids.flatMap((c) => this.blocks(c, level + 1))];
      }
      case "ComponentPreview": {
        const code = this.attrValue(a.get("code"));
        return typeof code === "string" ? [fence(code, "tsx")] : [];
      }
      case "CodeBlock": {
        const title = this.attrValue(a.get("title"));
        const code = kids.map((c) => (ts.isJsxExpression(c) ? this.value(c.expression) : jsxText(c.text ?? ""))).join("");
        return codeBlock(code, typeof title === "string" ? title : undefined);
      }
      case "CodeTabs": {
        const files = this.attrValue(a.get("files"));
        if (!Array.isArray(files)) return [];
        return files.flatMap((f) => (f && typeof f.code === "string" ? codeBlock(f.code, f.name) : []));
      }
      case "ApiReference": {
        const props = this.attrValue(a.get("props"));
        if (!Array.isArray(props)) return [];
        return [
          `${"#".repeat(level)} API Reference`,
          table(
            ["Prop", "Type", "Description"],
            props.filter(Boolean).map((p) => [`\`${p.name}\``, `\`${p.type}\``, p.description ?? ""]),
          ),
        ];
      }
      case "InstallSection": {
        const name = this.attrValue(a.get("name"));
        return [`${"#".repeat(level)} Installation`, fence(`npx glass-orbit add ${name}`, "bash")];
      }
      case "p":
      case "figcaption":
      case "blockquote": {
        const t = tidy(kids.map((c) => this.inline(c)).join(""));
        return t ? [t] : [];
      }
      case "h2":
      case "h3":
      case "h4": {
        const t = tidy(kids.map((c) => this.inline(c)).join(""));
        return t ? [`${"#".repeat(Math.min(level + 1, 6))} ${t}`] : [];
      }
      case "ul":
      case "ol": {
        const items = kids
          .filter((c) => ts.isJsxElement(c) && tagName(c) === "li")
          .map((li, i) => `${tag === "ol" ? `${i + 1}.` : "-"} ${tidy(li.children.map((c) => this.inline(c)).join(""))}`);
        return items.length ? [items.join("\n")] : [];
      }
      case "table":
        return this.htmlTable(node);
      case "pre":
        return [fence(kids.map((c) => this.inline(c)).join(""))];
      default:
        if (/^[A-Z]/.test(tag)) return []; // a live demo
        // div, section, span…: keep prose. Text-only wrappers become one paragraph.
        if (kids.some((c) => ts.isJsxText(c) && c.text.trim())) {
          const t = tidy(kids.map((c) => this.inline(c)).join(""));
          return t ? [t] : [];
        }
        return childBlocks();
    }
  }

  htmlTable(node) {
    const rows = [];
    const visit = (n) => {
      if (ts.isJsxElement(n) && tagName(n) === "tr") {
        rows.push(
          n.children
            .filter((c) => ts.isJsxElement(c) && ["td", "th"].includes(tagName(c)))
            .map((c) => tidy(c.children.map((k) => this.inline(k)).join(""))),
        );
        return;
      }
      childrenOf(n).forEach(visit);
    };
    visit(node);
    if (!rows.length) return [];
    return [table(rows[0], rows.slice(1))];
  }

  /** The page's DocPage element: title, intro and sections. */
  page() {
    let docPage;
    const find = (n) => {
      if (docPage) return;
      if ((ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n)) && tagName(n) === "DocPage") docPage = n;
      else ts.forEachChild(n, find);
    };
    find(this.source);
    if (!docPage) return undefined;
    const a = attrs(docPage);
    return {
      title: this.attrText(a.get("title")),
      description: this.attrText(a.get("description")),
      body: dropEmptyHeadings(childrenOf(docPage).flatMap((c) => this.blocks(c, 2))),
    };
  }
}

/** Drops headings that ended up with nothing under them (a section that only held a demo). */
function dropEmptyHeadings(blocks) {
  const level = (b) => (/^#{1,6} /.test(b) ? b.match(/^#+/)[0].length : 0);
  return blocks.filter((b, i) => {
    const l = level(b);
    if (!l) return true;
    const next = blocks.slice(i + 1).find(Boolean);
    return next !== undefined && (level(next) === 0 || level(next) > l);
  });
}

function codeBlock(code, title) {
  if (typeof code !== "string" || !code.trim()) return [];
  const t = (title ?? "").toLowerCase();
  const start = code.trimStart();
  let lang = "";
  if (/\.(tsx|jsx)$|^tsx$|^jsx$/.test(t)) lang = "tsx";
  else if (/\.ts$|^ts$|^typescript$/.test(t)) lang = "ts";
  else if (/\.css$|^css$/.test(t)) lang = "css";
  else if (/\.json$|^json$/.test(t)) lang = "json";
  else if (/\.html$|^html$/.test(t)) lang = "html";
  else if (/^terminal$|^bash$|^shell$/.test(t)) lang = "bash";
  else if (!t) {
    if (/^(npx|npm|pnpm|yarn|bunx?) /.test(start)) lang = "bash";
    else if (/^(import|export) /.test(start) || /^</.test(start)) lang = "tsx";
    else if (/^(:root|@|\.|\[)/.test(start) || /^\/\*/.test(start)) lang = "css";
    else if (/^[{[]/.test(start)) lang = "json";
  }
  const isFile = title && /[./]/.test(title) && !/^(tsx|css|json|html)$/i.test(title);
  return [...(isFile ? [`\`${title}\`:`] : []), fence(code, lang)];
}

// ---------------------------------------------------------------------------
// Component sources: what each file exports

function exportsOf(file) {
  const source = parse(file);
  const values = [];
  const types = [];
  const isExported = (n) => n.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
  for (const stmt of source.statements) {
    if (ts.isExportDeclaration(stmt) && stmt.exportClause && ts.isNamedExports(stmt.exportClause)) {
      for (const el of stmt.exportClause.elements) (stmt.isTypeOnly || el.isTypeOnly ? types : values).push(el.name.text);
      continue;
    }
    if (!isExported(stmt)) continue;
    if (ts.isFunctionDeclaration(stmt) && stmt.name) values.push(stmt.name.text);
    else if (ts.isClassDeclaration(stmt) && stmt.name) values.push(stmt.name.text);
    else if (ts.isVariableStatement(stmt))
      for (const d of stmt.declarationList.declarations) if (ts.isIdentifier(d.name)) values.push(d.name.text);
    else if (ts.isInterfaceDeclaration(stmt) || ts.isTypeAliasDeclaration(stmt)) types.push(stmt.name.text);
    else if (ts.isEnumDeclaration(stmt)) values.push(stmt.name.text);
  }
  const unique = [...new Set(values)];
  // Components (PascalCase) first, then helpers, each in source order
  const sorted = [...unique.filter((v) => /^[A-Z]/.test(v)), ...unique.filter((v) => !/^[A-Z]/.test(v))];
  return { values: sorted, types: [...new Set(types)] };
}

/** The `illustrations` list (name, label, use, keywords) from the illustration source. */
function illustrationList() {
  const file = path.join(REGISTRY_DIR, "ui/illustration.tsx");
  const reader = new PageReader(file, (h) => h);
  const list = reader.value(reader.consts.get("illustrations"));
  return Array.isArray(list) ? list.filter((i) => i && i.name) : [];
}

// ---------------------------------------------------------------------------
// Build the skill

const pageFiles = [
  ...fs
    .readdirSync(DOCS_PAGES)
    .filter((f) => f.endsWith(".tsx"))
    .map((f) => ({ slug: f.replace(/\.tsx$/, ""), file: path.join(DOCS_PAGES, f), component: false })),
  ...fs
    .readdirSync(path.join(DOCS_PAGES, "components"))
    .filter((f) => f.endsWith(".tsx"))
    .map((f) => ({ slug: f.replace(/\.tsx$/, ""), file: path.join(DOCS_PAGES, "components", f), component: true })),
]
  .filter((p) => !SKIPPED_PAGES.has(p.slug))
  .sort((x, y) => Number(x.component) - Number(y.component) || x.slug.localeCompare(y.slug));

/** Skill file for a docs route, e.g. /docs/theming -> references/theming.md */
function refFor(route) {
  const clean = route.replace(/[#?].*$/, "").replace(/\/$/, "");
  if (clean === "/docs") return "references/introduction.md";
  const comp = clean.match(/^\/docs\/components\/([a-z0-9-]+)$/);
  if (comp && pageFiles.some((p) => p.component && p.slug === comp[1])) return `references/components/${comp[1]}.md`;
  const guide = clean.match(/^\/docs\/([a-z0-9-]+)$/);
  if (guide && pageFiles.some((p) => !p.component && p.slug === guide[1])) return `references/${guide[1]}.md`;
  return undefined;
}

function linkerFrom(fromFile) {
  return (href) => {
    if (!href.startsWith("/")) return href;
    const hash = href.includes("#") ? href.slice(href.indexOf("#")) : "";
    const ref = refFor(href);
    if (!ref) return `${SITE}${href}`;
    const rel = path.posix.relative(path.posix.dirname(fromFile), ref);
    return `${rel}${hash}`;
  };
}

const entriesByName = new Map(registryEntries.map((e) => [e.name, e]));
const files = [];
const components = [];
const guides = [];

for (const p of pageFiles) {
  const outPath = p.component ? `references/components/${p.slug}.md` : `references/${p.slug}.md`;
  const reader = new PageReader(p.file, linkerFrom(outPath));
  const page = reader.page();
  if (!page) continue;
  const route = p.component ? `/docs/components/${p.slug}` : p.slug === "introduction" ? "/docs" : `/docs/${p.slug}`;

  const head = [`# ${page.title}`, page.description, `Docs: ${SITE}${route}`];

  if (p.component) {
    const entry = entriesByName.get(p.slug);
    const extra = [];
    if (entry) {
      const sources = entry.files.filter((f) => f.type === "registry:component");
      const exp = sources.map((f) => ({ file: f.path, ...exportsOf(path.join(REGISTRY_DIR, f.source)) }));
      extra.push(
        [
          `- Add: \`npx glass-orbit add ${entry.name}\``,
          ...sources.map((f) => `- Import from: \`${DEFAULT_COMPONENTS_ALIAS}/${f.path.replace(/\.tsx?$/, "")}\` (use the project's own components alias)`),
          entry.registryDependencies?.length ? `- Brings along: ${entry.registryDependencies.map((d) => `\`${d}\``).join(", ")}` : "",
          entry.dependencies?.length ? `- npm packages: ${entry.dependencies.map((d) => `\`${d}\``).join(", ")}` : "",
        ]
          .filter(Boolean)
          .join("\n"),
      );
      for (const e of exp) {
        const lines = [];
        if (e.values.length) lines.push(`- Components and helpers: ${e.values.map((v) => `\`${v}\``).join(", ")}`);
        if (e.types.length) lines.push(`- Types: ${e.types.map((v) => `\`${v}\``).join(", ")}`);
        if (lines.length) extra.push(`Exports of \`${e.file}\`:\n\n${lines.join("\n")}`);
      }
      components.push({
        name: entry.name,
        title: page.title,
        description: entry.description,
        ref: outPath,
        exports: exp.flatMap((e) => e.values),
      });
    }
    files.push({ path: outPath, content: `${[...head, ...extra, ...page.body].join("\n\n")}\n` });
    continue;
  }

  const body = [...page.body];
  if (p.slug === "illustrations") {
    const list = illustrationList();
    if (list.length) {
      body.push(
        "## Every illustration",
        `Pass one of these as \`name\`. ${list.length} in total; \`searchIllustrations(query)\` finds them by keyword.`,
        table(
          ["name", "Shows", "Use it for", "Keywords"],
          list.map((i) => [`\`${i.name}\``, i.label, i.use, (i.keywords ?? []).slice(0, 6).join(", ")]),
        ),
      );
    }
  }
  if (p.slug === "theming") {
    body.push(
      "## Default theme variables",
      "What `npx glass-orbit init` writes to the global CSS file. Override any of them after this block.",
      fence(theme.generateThemeCSS(theme.orbitDark, theme.orbitLight), "css"),
    );
  }
  guides.push({ slug: p.slug, title: page.title, description: page.description, ref: outPath });
  files.push({ path: outPath, content: `${[...head, ...body].join("\n\n")}\n` });
}

/** Registry items documented on a guide page rather than a component page. */
const GUIDE_FOR_ITEM = { illustration: "illustrations", webview: "web-view" };

// Items without a component page still get a row, with their exports and their guide
for (const entry of registryEntries) {
  if (entry.type !== "registry:ui" && entry.type !== "registry:hook") continue;
  if (components.some((c) => c.name === entry.name)) continue;
  const guide = guides.find((g) => g.slug === (GUIDE_FOR_ITEM[entry.name] ?? entry.name));
  const exportsList = entry.files
    .filter((f) => f.type === "registry:component")
    .flatMap((f) => exportsOf(path.join(REGISTRY_DIR, f.source)).values);
  components.push({
    name: entry.name,
    title: entry.name,
    description: entry.description,
    ref: guide ? guide.ref : "",
    exports: exportsList,
  });
}
components.sort((x, y) => x.name.localeCompare(y.name));

const componentTable = table(
  ["Add", "What it is", "Main exports", "Reference"],
  components.map((c) => [
    `\`${c.name}\``,
    c.description,
    c.exports.slice(0, 6).map((e) => `\`${e}\``).join(", ") + (c.exports.length > 6 ? ", …" : ""),
    c.ref ? `[${path.posix.basename(c.ref)}](${c.ref})` : "",
  ]),
);

const guideOrder = ["introduction", "installation", "web-view", "theming", "motion", "icons", "illustrations"];
const rank = (slug) => (guideOrder.includes(slug) ? guideOrder.indexOf(slug) : guideOrder.length);
guides.sort((x, y) => rank(x.slug) - rank(y.slug) || x.slug.localeCompare(y.slug));
const guideTable = table(
  ["Guide", "Read it for"],
  guides.map((g) => [`[${g.title}](${g.ref})`, g.description]),
);

const styleItems = registryEntries
  .filter((e) => e.type === "registry:style" || e.type === "registry:lib")
  .map((e) => `- \`${e.name}\`: ${e.description}`)
  .join("\n");

const template = fs.readFileSync(path.join(TEMPLATE_DIR, "SKILL.template.md"), "utf8");
const skill = template
  .replaceAll("{{version}}", version)
  .replaceAll("{{componentCount}}", String(components.length))
  .replaceAll("{{componentTable}}", componentTable)
  .replaceAll("{{guideTable}}", guideTable)
  .replaceAll("{{styleItems}}", styleItems)
  .replaceAll("{{site}}", SITE);
const leftover = skill.match(/\{\{[a-zA-Z]+\}\}/);
if (leftover) {
  console.error(`Unknown placeholder ${leftover[0]} in skill-src/SKILL.template.md`);
  process.exit(1);
}
files.unshift({ path: "SKILL.md", content: skill });

writeOut(files);
