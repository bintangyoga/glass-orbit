// The docs pages of ToggleGroup, Chip, MultiSelect and TagInput render on the server.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PAGES = {
  "toggle-group": 'aria-label="Text alignment"',
  chip: 'aria-label="Remove Owner: Sam"',
  "multi-select": "Kitchen, Garden, Lighting, Storage, Outdoor, Office",
  "tag-input": 'aria-label="Remove handmade"',
};
// A module inside src, so the pages and this test share one copy of react-router
const entry = path.join(root, "src/n2c-docs-entry.js");
const source = `import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router";
${Object.keys(PAGES).map((page, i) => `import P${i} from "@/pages/docs/components/${page}";`).join("\n")}
const pages = { ${Object.keys(PAGES).map((page, i) => `"${page}": P${i}`).join(", ")} };
export const render = (page) =>
  renderToStaticMarkup(h(StaticRouter, { location: "/docs/components/" + page }, h(pages[page])));`;
let server, render;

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
        name: "n2c-docs-entry",
        resolveId: (id) => (id === entry ? id : undefined),
        load: (id) => (id === entry ? source : undefined),
      },
    ],
  });
  ({ render } = await server.ssrLoadModule(entry));
});
after(() => server?.close());

for (const [page, text] of Object.entries(PAGES)) {
  test(`the ${page} page renders`, () => {
    const out = render(page);
    assert.ok(out.includes(text), text);
    assert.ok(out.includes(`glass-orbit add ${page}`));
  });
}
