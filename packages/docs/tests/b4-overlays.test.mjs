// Dialog, Toast, Badge, BottomNavigation and AppShell. Same setup as registry.test.mjs:
// Vite loads the sources, react-dom/server renders them, and Tailwind compiles their classes.
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import postcss from "postcss";
import tailwindcss from "tailwindcss";
import { createServer } from "vite";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let server;
const ui = (name) => server.ssrLoadModule(`@registry/${name}`);
const h = (...args) => React.createElement(...args);
const html = (element) => renderToStaticMarkup(element);

before(async () => {
  server = await createServer({
    root,
    configFile: path.join(root, "vite.config.ts"),
    logLevel: "error",
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
  });
});

after(async () => {
  await server?.close();
});

/** The CSS rules Tailwind makes of a class string, as [selector, declarations, media]. */
async function rules(classes) {
  const config = { content: [{ raw: classes, extension: "html" }], corePlugins: { preflight: false } };
  const { root: css } = await postcss([tailwindcss(config)]).process("@tailwind utilities;", { from: undefined });
  const found = [];
  css.walkRules((rule) => {
    const media = rule.parent.type === "atrule" ? rule.parent.params : "";
    found.push([rule.selector.replace(/\\/g, ""), rule.nodes.map(String).join("; "), media]);
  });
  return found;
}

/**
 * What a forwardRef component returns, without rendering its children: portals and the
 * parts inside them do not render on the server, but their props can be read this way.
 */
function treeOf(Component, props, wrap = (node) => node) {
  let tree;
  const Probe = () => {
    tree = Component.render(props, null);
    return null;
  };
  html(wrap(h(Probe)));
  return tree;
}

function find(node, matches) {
  if (Array.isArray(node)) {
    for (const child of node) {
      const hit = find(child, matches);
      if (hit) return hit;
    }
    return undefined;
  }
  if (!React.isValidElement(node)) return undefined;
  return matches(node) ? node : find(node.props.children, matches);
}
const slot = (name) => (node) => node.props["data-slot"] === name;

describe("dialog", () => {
  const BODY = ":has(>[data-slot=dialog-body])";

  test("a body inside one wrapper, such as a form, still scrolls on its own", async () => {
    const { dialogContentVariants } = await ui("dialog");
    for (const layout of ["responsive", "sheet", "modal"]) {
      const css = await rules(dialogContentVariants({ layout }));
      const has = (end, declaration) =>
        assert.ok(
          css.some(([selector, body]) => selector.endsWith(end) && body.includes(declaration)),
          `${layout}: ${end} { ${declaration} }`
        );
      // The dialog: a column that does not scroll, with the body as child or grandchild
      for (const inner of [":has(>[data-slot=dialog-body])", ":has(>*>[data-slot=dialog-body])"]) {
        has(inner, "display: flex");
        has(inner, "flex-direction: column");
        has(inner, "overflow: hidden");
      }
      // The wrapper: a column that may shrink
      has(`>*:not([hidden]):not(.hidden)${BODY}`, "display: flex");
      has(`>*${BODY}`, "flex-direction: column");
      has(`>*${BODY}`, "min-height: 0px");
      has(`>*${BODY}`, "flex: 1 1 auto");
      // Its gap has no specificity, so the wrapper's own gap class wins
      assert.ok(css.some(([selector, body]) => /^:where\(.*\)$/.test(selector) && body.includes("gap: inherit")));
    }
  });

  test("closeLabel names the default close button", async () => {
    const { DialogContent, DialogCloseButton } = await ui("dialog");
    const button = (props) => find(treeOf(DialogContent, props), (node) => node.type === DialogCloseButton);
    assert.equal(button({ closeLabel: "Tutup" }).props.label, "Tutup");
    // Without it the button keeps its own default, "Close"
    assert.equal(button({}).props.label, undefined);
  });
});

describe("toast", () => {
  const item = { id: "a", title: "Deleted", updateKey: 0, timeout: 0 };

  /** A toast in a real Base UI store, and what pressing its action does. */
  async function pressAction(onClick, { prevented = false } = {}) {
    const { ToastItem, ToastProvider, useToasts } = await ui("toast");
    let manager;
    const Grab = ({ children }) => {
      manager = useToasts();
      return children;
    };
    let closed = 0;
    const actionProps = { children: "Undo" };
    const shown = { ...item, actionProps, onClose: () => (closed += 1) };
    const tree = treeOf(ToastItem, { toast: shown }, (node) => h(ToastProvider, null, h(Grab, null, node)));
    manager.add({ id: "a", title: "Deleted", timeout: 0, actionProps, onClose: shown.onClose });
    const action = find(tree, slot("toast-action"));
    onClick?.(manager);
    // The store looks for the focused element when a toast closes
    const had = globalThis.document;
    globalThis.document = { activeElement: null };
    try {
      action.props.onClick?.({ defaultPrevented: prevented });
    } finally {
      if (had === undefined) delete globalThis.document;
      else globalThis.document = had;
    }
    return closed;
  }

  test("pressing the action closes the toast", async () => {
    assert.equal(await pressAction(), 1);
  });

  test("the toast stays when the action prevents the event or replaces the toast", async () => {
    assert.equal(await pressAction(undefined, { prevented: true }), 0);
    assert.equal(await pressAction((manager) => manager.add({ id: "a", title: "Restored", timeout: 0 })), 0);
    assert.equal(await pressAction((manager) => manager.update("a", { title: "Restored" })), 0);
    // Another toast is no reason to stay
    assert.equal(await pressAction((manager) => manager.add({ id: "b", title: "Restored", timeout: 0 })), 1);
  });

  test("sits above a fixed BottomNavigation and takes the host's offset, at every width", async () => {
    const { ToastViewport } = await ui("toast");
    for (const position of ["bottom-right", "bottom-center"]) {
      const viewport = find(treeOf(ToastViewport, { position }), slot("toast-viewport"));
      const css = await rules(viewport.props.className);
      const bottoms = css.filter(([, body]) => body.startsWith("bottom:"));
      assert.deepEqual(bottoms.map(([, , media]) => media), ["", "(min-width: 768px)"]);
      for (const [, body] of bottoms) {
        assert.match(body, /var\(--orbit-bottom-navigation-height,\s*0px\) \+ 0\.75rem/);
        assert.match(body, /\+ var\(--orbit-toast-offset,\s*0px\)/);
      }
      assert.ok(!css.some(([, , media]) => media.includes("640px")), "changes at 768px, not 640px");
    }
    // The other side of it: the bar sets the variable that the toasts read
    const source = fs.readFileSync(path.join(root, "../cli/registry/ui/bottom-navigation.tsx"), "utf8");
    assert.match(source, /setProperty\("--orbit-bottom-navigation-height"/);
    assert.match(source, /removeProperty\("--orbit-bottom-navigation-height"\)/);
  });

  test("the 36px action and close buttons take touches on 44px on phones", async () => {
    const { ToastItem, ToastProvider } = await ui("toast");
    const tree = treeOf(ToastItem, { toast: { ...item, actionProps: { children: "Undo" } } }, (node) =>
      h(ToastProvider, null, node)
    );
    for (const [name, inset] of [["toast-action", "after:-inset-y-1"], ["toast-close", "after:-inset-1"]]) {
      const classes = find(tree, slot(name)).props.className.split(" ");
      for (const cls of ["relative", "after:absolute", inset, "md:after:hidden"]) assert.ok(classes.includes(cls), `${name} ${cls}`);
    }
  });
});

describe("badge", () => {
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

  test("status text reads at 4.5:1 or more on its tint in the light theme", async () => {
    const { badgeVariants } = await ui("badge");
    const { orbitLight } = await server.ssrLoadModule(path.join(root, "../cli/src/theme.ts"));
    const { colors } = orbitLight;
    const hues = {
      success: "#169a4f",
      warning: "#b76e00",
      info: colors.primary,
      danger: colors.destructive,
      neutral: colors["muted-foreground"],
    };
    for (const [variant, hue] of Object.entries(hues)) {
      const classes = badgeVariants({ variant });
      const tint = Number(classes.match(/ bg-\[color-mix\(in_srgb,.*?_(\d+)%,transparent\)\]/)[1]) / 100;
      const ink = Number(classes.match(/ \[--orbit-badge-ink:(\d+)%\]/)?.[1] ?? 88) / 100;
      const text = mix(rgb(hue), rgb(colors.foreground), ink);
      for (const surface of ["background", "card", "muted"]) {
        const ratio = contrast(text, mix(rgb(hue), rgb(colors[surface]), tint));
        assert.ok(ratio >= 4.5, `${variant} on ${surface}: ${ratio.toFixed(2)}`);
      }
    }
  });

  test("dark mode keeps the shades it had", async () => {
    const { badgeVariants } = await ui("badge");
    for (const variant of ["success", "warning", "info", "danger", "neutral"]) {
      const css = await rules(badgeVariants({ variant }));
      const dark = css.filter(([selector]) => selector.startsWith(".dark ")).map(([, body]) => body);
      assert.deepEqual(dark, [`--orbit-badge-ink: ${variant === "neutral" ? 100 : 88}%`]);
      assert.ok(css.some(([, body]) => /^color: color-mix\(.*var\(--orbit-badge-ink\)/.test(body)), variant);
    }
  });
});

describe("app-shell", () => {
  test("a sidebar group is named by its label", async () => {
    const { AppShell, Sidebar, SidebarGroup, SidebarGroupLabel } = await ui("app-shell");
    const group = (props) =>
      html(h(AppShell, null, h(Sidebar, null, h(SidebarGroup, props, h(SidebarGroupLabel, null, "Selling")))));
    const out = group(null);
    const id = out.match(/role="group"[^>]*aria-labelledby="([^"]+)"/)?.[1];
    assert.ok(id, "the group points at a label");
    assert.match(out, new RegExp(`<div id="${id}"[^>]*>Selling</div>`));
    // Your own name wins
    assert.doesNotMatch(group({ "aria-label": "Shop" }), /aria-labelledby/);
  });

  test("glass={false} reaches the phone drawer", async () => {
    const { AppShell, Sidebar } = await ui("app-shell");
    const drawer = (glass) =>
      find(treeOf(Sidebar, {}, (node) => h(AppShell, { glass }, node)), slot("sidebar-drawer"));
    assert.equal(drawer(false).props["data-orbit-glass"], "off");
    assert.equal(drawer(true).props["data-orbit-glass"], undefined);
    const css = await rules(drawer(false).props.className);
    assert.ok(css.some(([selector, body]) => selector.endsWith('[data-orbit-glass="off"]') && body.includes("var(--orbit-popover)")));
  });
});
