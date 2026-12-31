// The editor colours of the code blocks: lib/highlight.ts, its colours, and the pages that use it.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const entry = path.join(root, "src/code-colours-entry.js");
const source = `import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router";
import { CodeBlock } from "@/components/doc-page";
export { highlight } from "@/lib/highlight";
export const block = (code) => renderToStaticMarkup(h(StaticRouter, { location: "/docs" }, h(CodeBlock, null, code)));`;
let server, highlight, block;

before(async () => {
  server = await createServer({
    root,
    configFile: path.join(root, "vite.config.ts"),
    logLevel: "error",
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
    plugins: [
      {
        name: "code-colours-entry",
        resolveId: (id) => (id === entry ? id : undefined),
        load: (id) => (id === entry ? source : undefined),
      },
    ],
  });
  ({ highlight, block } = await server.ssrLoadModule(entry));
});
after(() => server?.close());

/** "k:const" for every coloured token, without the spaces around it. */
const kinds = (code) =>
  highlight(code)
    .filter(([kind]) => kind)
    .map(([kind, text]) => `${kind}:${text.trim().replace(/\s+/g, " ")}`);

const has = (code, ...expected) => {
  const found = kinds(code);
  for (const token of expected) assert.ok(found.includes(token), `${token} in ${found.join(" ")}`);
};

/** Every template string in the docs pages, which holds every snippet the site shows. */
function snippets() {
  const files = fs
    .readdirSync(path.join(root, "src"), { recursive: true })
    .filter((file) => file.endsWith(".tsx"))
    .map((file) => fs.readFileSync(path.join(root, "src", file), "utf8"));
  return files.flatMap((text) => [...text.matchAll(/`((?:\\[\s\S]|[^`\\])*)`/g)].map((match) => match[1].replace(/\\([`$\\])/g, "$1")));
}

test("the tokens of every snippet in the docs join back to the snippet", () => {
  const all = snippets();
  assert.ok(all.length > 400, `${all.length} snippets`);
  for (const code of all) assert.equal(highlight(code).map(([, text]) => text).join(""), code);
});

test("unfinished code ends, and keeps its text", () => {
  for (const code of ["<Dialog open={", 'const a = "', "`${a", "<!-- a", "/* a", "a < b", "<", "</p>", "}}", ":root {", "<a b='", "@media ("]) {
    assert.equal(highlight(code).map(([, text]) => text).join(""), code);
  }
});

test("TSX: tags, props, strings, numbers, keywords, functions and comments", () => {
  has(
    `import { useState } from "react"\n\nconst [open, setOpen] = useState(true) // now\n\n<Item badge={3} render={<Link to="/orders" />}>Don't return</Item>`,
    "k:import",
    "k:from",
    's:"react"',
    "k:const",
    "f:useState",
    "n:true",
    "c:// now",
    "t:Item",
    "a:badge",
    "n:3",
    "a:render",
    "t:Link",
    's:"/orders"',
  );
  // The words between tags are text, not code
  assert.ok(!kinds("<p>Don't return if new</p>").some((token) => /^[ksn]:/.test(token)));
  // A type argument is not a tag, and a comparison is not one either
  assert.deepEqual(kinds("useRef<HTMLElement>(null)"), ["p:<", "t:HTMLElement", "p:>(", "n:null", "p:)"]);
  has("<Item active>   // posts item=1", "c:// posts item=1");
});

test("CSS, JSON, HTML and commands", () => {
  has(":root {\n  --orbit-brand: #e11d48; /* rose */\n  padding: calc(var(--gap) + 0.75rem);\n}", "t::root", "a:--orbit-brand", "n:#e11d48", "c:/* rose */", "a:padding", "f:calc", "n:0.75rem");
  has('{\n  "name": "my-theme",\n  "depth": 0.5\n}', 'a:"name"', 's:"my-theme"', "n:0.5");
  has('<!doctype html>\n<html lang="en">\n  <meta charset="UTF-8">\n  <title>My app</title>\n</html>', "k:<!doctype html>", "t:html", "a:lang", "t:title");
  assert.deepEqual(kinds("# a note\nnpx glass-orbit skill --force"), ["c:# a note", "f:npx", "s:glass-orbit skill", "a:--force"]);
  // CSS and then JSX in one snippet
  has(':root { --a: 1; }\n\n/* or */\n<body data-a="off">', "a:--a", "t:body", 's:"off"');
});

test("plain words stay plain, and a folder tree colours only its notes", () => {
  assert.deepEqual(kinds("Build a settings screen with Glass Orbit: a card with a switch for\nnotifications."), []);
  assert.deepEqual(kinds("skills/\n├── SKILL.md  # when to use it\n└── references/"), ["c:# when to use it"]);
});

test("a code block shows the colours, and its text is the plain snippet", () => {
  const code = `<Button variant="ghost">Save & close</Button>`;
  const html = block(code);
  assert.ok(html.includes('<span class="code-t">Button </span>'), html);
  const text = html.match(/<pre><code>([\s\S]*?)<\/code>/)[1].replace(/<[^>]+>/g, "");
  assert.equal(text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&"), code);
});

test("every colour has at least 4.5:1 contrast on every code background", () => {
  const css = fs.readFileSync(path.join(root, "src/styles/globals.css"), "utf8");
  const luminance = (hex) => {
    const [r, g, b] = [1, 3, 5].map((at) => {
      const value = parseInt(hex.slice(at, at + 2), 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [light, dark] = [...css.matchAll(/\{([^}]*--code-keyword[^}]*)\}/g)].map((match) => [...match[1].matchAll(/--code-(\w+): (#\w{6})/g)]);
  const value = (name) => [...css.matchAll(new RegExp(`--orbit-${name}: (#\\w{6})`, "g"))].map((match) => match[1]);
  const [cards, muted] = [value("card"), value("muted")];
  for (const [colours, backgrounds] of [
    [light, [cards[0], muted[0]]],
    [dark, [cards[1], muted[1], "#05060d"]],
  ]) {
    assert.equal(colours.length, 8);
    for (const [, name, colour] of colours) {
      for (const background of backgrounds) {
        const [high, low] = [luminance(colour), luminance(background)].sort((a, b) => b - a);
        const ratio = (high + 0.05) / (low + 0.05);
        assert.ok(ratio >= 4.5, `${name} ${colour} on ${background}: ${ratio.toFixed(2)}`);
      }
    }
  }
});
