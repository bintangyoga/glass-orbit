// Tests for ConfirmDialog, HelpHint, the link Button and TabsCount. Vite loads the
// sources; the overlays open for real, on the small DOM in small-dom.mjs.
import { after, afterEach, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import postcss from "postcss";
import tailwindcss from "tailwindcss";
import { createServer } from "vite";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { installDom } from "./small-dom.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const h = (...args) => React.createElement(...args);
const html = (element) => renderToStaticMarkup(element);
let server;
let client;
let mounted = [];
const ui = (name) => server.ssrLoadModule(`@registry/${name}`);

before(async () => {
  installDom();
  client = await import("react-dom/client");
  server = await createServer({
    root,
    configFile: path.join(root, "vite.config.ts"),
    logLevel: "error",
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
  });
});

after(async () => {
  await server?.close();
});

afterEach(async () => {
  for (const reactRoot of mounted) await React.act(async () => reactRoot.unmount());
  mounted = [];
});

const settle = (ms = 20) => React.act(() => new Promise((resolve) => setTimeout(resolve, ms)));
async function render(element) {
  const reactRoot = client.createRoot(document.body.appendChild(document.createElement("div")));
  mounted.push(reactRoot);
  await React.act(async () => reactRoot.render(element));
  await settle();
  return (next) => React.act(async () => reactRoot.render(next));
}
const slot = (name) => document.querySelectorAll(`[data-slot="${name}"]`)[0] ?? null;
const textOf = (ids) => (ids ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" ");
async function press(name) {
  await React.act(async () => slot(name).click());
  await settle();
}
async function escape() {
  const event = Object.assign(new KeyboardEvent("keydown", { bubbles: true, cancelable: true }), { key: "Escape" });
  await React.act(async () => document.body.dispatchEvent(event));
  await settle();
}
/** A Promise with its resolve and reject in reach. */
function deferred() {
  const out = {};
  out.promise = new Promise((resolve, reject) => Object.assign(out, { resolve, reject }));
  return out;
}

/** The CSS rules Tailwind makes of a class string, as [selector, declarations, media]. */
async function rules(classes) {
  const config = { darkMode: "class", content: [{ raw: classes, extension: "html" }], corePlugins: { preflight: false } };
  const { root: css } = await postcss([tailwindcss(config)]).process("@tailwind utilities;", { from: undefined });
  const found = [];
  css.walkRules((rule) => {
    const media = rule.parent.type === "atrule" ? rule.parent.params : "";
    found.push([rule.selector.replace(/\\/g, ""), rule.nodes.map(String).join("; "), media]);
  });
  return found;
}

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const mix = (a, b, share) => a.map((v, i) => v * share + b[i] * (1 - share));
const luminance = (color) => {
  const [r, g, b] = color.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};
const themes = async () => {
  const { orbitLight, orbitDark } = await server.ssrLoadModule(path.join(root, "../cli/src/theme.ts"));
  return { light: orbitLight.colors, dark: orbitDark.colors };
};

describe("button, link variant", () => {
  test("has no fill, a 4px side padding and the usual heights", async () => {
    const { buttonVariants } = await ui("button");
    const { cn } = await server.ssrLoadModule("@/lib/utils");
    for (const size of ["sm", undefined, "lg"]) {
      const link = cn(buttonVariants({ variant: "link", size })).split(" ");
      const other = cn(buttonVariants({ variant: "ghost", size })).split(" ");
      assert.deepEqual(link.filter((c) => /^(md:)?px-/.test(c)), ["px-1", "md:px-1"], String(size));
      const heights = (list) => list.filter((c) => /^(md:)?h-/.test(c));
      assert.deepEqual(heights(link), heights(other));
      for (const cls of ["bg-transparent", "!bg-none", "border-transparent", "hover:underline"]) assert.ok(link.includes(cls), cls);
    }
  });

  test("renders a button or your own link", async () => {
    const { Button } = await ui("button");
    assert.match(html(h(Button, { variant: "link" }, "View all")), /^<button[^>]*data-variant="link"/);
    assert.match(html(h(Button, { variant: "link", render: h("a", { href: "/orders" }) }, "View all")), /^<a href="\/orders"[^>]*>View all<\/a>$/);
  });

  test("its text reads at 4.5:1 or more in both themes", async () => {
    const { buttonVariants } = await ui("button");
    const share = Number(buttonVariants({ variant: "link" }).match(/ text-\[color-mix\(in_srgb,var\(--orbit-primary\)_(\d+)%,var\(--orbit-foreground\)\)\]/)[1]) / 100;
    for (const [name, colors] of Object.entries(await themes())) {
      const text = mix(rgb(colors.primary), rgb(colors.foreground), share);
      for (const surface of ["background", "card"]) {
        const ratio = contrast(text, rgb(colors[surface]));
        assert.ok(ratio >= 4.5, `${name} on ${surface}: ${ratio.toFixed(2)}`);
      }
    }
  });
});
