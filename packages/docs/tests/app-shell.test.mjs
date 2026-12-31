// Tests for the App Shell sidebar: submenus, actions, skeleton, shortcut, variants, side and rail (GORB-36).
// Vite loads the sources; react-dom runs on the small stand-in DOM, Tailwind compiles the classes.
import { after, afterEach, before, beforeEach, describe, test } from "node:test";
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
const h = React.createElement;
const html = (element) => renderToStaticMarkup(element);
let server;
let client;
let m;
let desktop = true;
let keyListeners = [];
let mounted = [];

before(async () => {
  installDom();
  globalThis.matchMedia = () => ({ get matches() { return desktop; }, addEventListener() {}, removeEventListener() {} });
  // What Collapsible reads to find out how it animates: not at all here
  globalThis.getComputedStyle = () => ({ direction: "ltr", animationName: "none", animationDuration: "0s", transitionDuration: "0s", transitionProperty: "none", getPropertyValue: () => "" });
  globalThis.addEventListener = (type, fn) => type === "keydown" && keyListeners.push(fn);
  globalThis.removeEventListener = (type, fn) => (keyListeners = keyListeners.filter((l) => l !== fn));
  client = await import("react-dom/client");
  server = await createServer({
    root,
    configFile: path.join(root, "vite.config.ts"),
    logLevel: "error",
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  m = await server.ssrLoadModule("@registry/app-shell");
});
after(() => server?.close());
beforeEach(() => {
  desktop = true;
});
afterEach(async () => {
  for (const app of mounted) await React.act(async () => app.unmount());
  mounted = [];
});

const settle = () => React.act(() => new Promise((resolve) => setTimeout(resolve, 20)));
async function mount(element) {
  const container = document.body.appendChild(document.createElement("div"));
  const app = client.createRoot(container);
  mounted.push(app);
  await React.act(async () => app.render(element));
  return container;
}
const slot = (name, from = document) => from.querySelectorAll(`[data-slot="${name}"]`)[0] ?? null;
const click = async (el) => {
  await React.act(async () => el.click());
  await settle();
};
const press = async (key, init = {}) => {
  const event = { key, target: document.body, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, ...init };
  await React.act(async () => keyListeners.forEach((fn) => fn(event)));
  return event;
};
const setPlatform = (platform) => Object.defineProperty(globalThis, "navigator", { value: { platform, userAgent: "" }, configurable: true });

const products = (props = {}, active = true) =>
  h(
    m.SidebarSub,
    props,
    h(m.SidebarSubTrigger, { icon: h("svg") }, "Products"),
    h(m.SidebarSubContent, null, h(m.SidebarSubItem, null, "All products"), h(m.SidebarSubItem, { active }, "Categories"))
  );
const shell = (shellProps, sidebarProps, ...children) =>
  h(m.AppShell, shellProps, h(m.Sidebar, sidebarProps, h(m.SidebarContent, null, ...children), h(m.SidebarFooter, null, h(m.SidebarCollapseButton))));

const classOf = (markup, name) =>
  markup
    .match(new RegExp(`<[^>]*data-slot="${name}"[^>]*>`))[0]
    .match(/class="([^"]*)"/)[1]
    .replace(/&amp;/g, "&")
    .replace(/&gt;/g, ">");
async function css(classes) {
  const config = { content: [{ raw: classes, extension: "html" }], corePlugins: { preflight: false } };
  const { root: sheet } = await postcss([tailwindcss(config)]).process("@tailwind utilities;", { from: undefined });
  const found = [];
  sheet.walkRules((rule) => found.push([rule.selector.replace(/\\/g, ""), rule.nodes.map(String).join("; ")]));
  return found;
}

describe("submenu", () => {
  test("opens and closes, and tells screen readers", async () => {
    await mount(shell({}, {}, products()));
    const trigger = slot("sidebar-sub-trigger");
    const panel = slot("collapsible-panel");
    assert.equal(trigger.getAttribute("aria-expanded"), "false");
    assert.equal(trigger.hasAttribute("aria-haspopup"), false);
    assert.ok(panel.hasAttribute("hidden"));
    await click(trigger);
    assert.equal(trigger.getAttribute("aria-expanded"), "true");
    assert.equal(trigger.getAttribute("aria-controls"), panel.getAttribute("id"));
    assert.equal(panel.hasAttribute("hidden"), false);
    await click(trigger);
    assert.equal(trigger.getAttribute("aria-expanded"), "false");
  });

  test("closed, it is marked when the current page is inside it", async () => {
    await mount(shell({}, {}, products()));
    const trigger = slot("sidebar-sub-trigger");
    assert.equal(trigger.getAttribute("data-active"), "true");
    assert.equal(trigger.hasAttribute("aria-current"), false);
    await click(trigger);
    assert.equal(trigger.hasAttribute("data-active"), false);
  });

  test("is not marked when the page is elsewhere", async () => {
    await mount(shell({}, {}, products({}, false)));
    assert.equal(slot("sidebar-sub-trigger").hasAttribute("data-active"), false);
  });

  test("folded, it opens in a panel beside the icon, and picking an item closes that", async () => {
    let changes = 0;
    await mount(shell({ defaultCollapsed: true }, {}, products({ defaultOpen: true, onOpenChange: () => changes++ })));
    const trigger = slot("sidebar-sub-trigger");
    assert.equal(trigger.getAttribute("aria-expanded"), "false");
    assert.equal(trigger.getAttribute("title"), "Products");
    await click(trigger);
    const flyout = slot("sidebar-sub-flyout");
    assert.ok(flyout, "the panel is there");
    assert.equal(trigger.getAttribute("aria-expanded"), "true");
    assert.match(flyout.textContent, /^ProductsAll productsCategories$/);
    await click(slot("sidebar-sub-item", flyout));
    assert.equal(trigger.getAttribute("aria-expanded"), "false");
    assert.equal(changes, 0, "the submenu itself stays as it was");
  });

  test("the panel does not come back after unfolding and folding again", async () => {
    setPlatform("Win32");
    await mount(shell({ defaultCollapsed: true }, {}, products()));
    await click(slot("sidebar-sub-trigger"));
    assert.ok(slot("sidebar-sub-flyout"));
    await press("b", { ctrlKey: true });
    await settle();
    await press("b", { ctrlKey: true });
    await settle();
    assert.equal(slot("sidebar").getAttribute("data-collapsed"), "true");
    assert.equal(slot("sidebar-sub-trigger").getAttribute("aria-expanded"), "false");
  });

  test("open and onOpenChange control it", async () => {
    const seen = [];
    await mount(shell({}, {}, products({ open: false, onOpenChange: (open) => seen.push(open) })));
    await click(slot("sidebar-sub-trigger"));
    assert.deepEqual(seen, [true]);
    assert.equal(slot("sidebar-sub-trigger").getAttribute("aria-expanded"), "false");
  });

  test("parts outside SidebarSub give a clear error", () => {
    assert.throws(() => html(shell({}, {}, h(m.SidebarSubTrigger, null, "x"))), /inside <SidebarSub>/);
  });
});

describe("shortcut", () => {
  const collapsed = () => slot("sidebar").getAttribute("data-collapsed");
  beforeEach(() => setPlatform("Win32"));

  test("Ctrl+B folds and unfolds the rail", async () => {
    await mount(shell({}, {}));
    const event = await press("b", { ctrlKey: true });
    assert.equal(collapsed(), "true");
    assert.ok(event.defaultPrevented);
    await press("B", { ctrlKey: true });
    assert.equal(collapsed(), "false");
  });

  test("a Mac uses Cmd, not Ctrl", async () => {
    setPlatform("MacIntel");
    await mount(shell({}, {}));
    await press("b", { ctrlKey: true });
    assert.equal(collapsed(), "false");
    await press("b", { metaKey: true });
    assert.equal(collapsed(), "true");
  });

  test("leaves other keys, rich text editors and handled events alone", async () => {
    await mount(shell({}, {}));
    await press("b");
    await press("b", { ctrlKey: true, shiftKey: true });
    await press("b", { ctrlKey: true, repeat: true });
    await press("b", { ctrlKey: true, defaultPrevented: true });
    await press("b", { ctrlKey: true, target: { isContentEditable: true } });
    assert.equal(collapsed(), "false");
  });

  test("shortcut={false} turns it off, and another key can take its place", async () => {
    await mount(shell({}, { shortcut: false }));
    const event = await press("b", { ctrlKey: true });
    assert.equal(collapsed(), "false");
    assert.equal(event.defaultPrevented, false);
    assert.equal(slot("sidebar-collapse-button").hasAttribute("aria-keyshortcuts"), false);
    assert.match(html(shell({}, { shortcut: "m" })), /aria-keyshortcuts="Control\+M Meta\+M"/);
  });

  test("on phones it opens the drawer", async () => {
    desktop = false;
    const seen = [];
    await mount(shell({ open: false, onOpenChange: (open) => seen.push(open) }, {}));
    await press("b", { ctrlKey: true });
    assert.deepEqual(seen, [true]);
    assert.equal(collapsed(), "false");
  });
});

describe("variants and side", () => {
  test("without them the sidebar looks as before", () => {
    const classes = classOf(html(shell({}, {})), "sidebar").split(" ");
    for (const name of ["w-[248px]", "data-[collapsed=true]:w-[76px]", "border-r", "sticky", "md:flex"]) assert.ok(classes.includes(name), name);
    for (const name of ["order-last", "border-l", "p-2.5"]) assert.ok(!classes.includes(name), name);
  });

  test("floating is a card with room around it", () => {
    const out = html(shell({}, { variant: "floating" }));
    assert.match(classOf(out, "sidebar"), /w-\[268px\].*p-2\.5/);
    assert.doesNotMatch(classOf(out, "sidebar"), /border-r/);
    assert.match(out, /<nav[^>]*class="[^"]*rounded-/);
  });

  test("the floating sidebar and the inset page have no drop shadow unless --orbit-card-shadow is set", () => {
    const shadows = (text) => [...text.matchAll(/(?:^|[\s":])shadow-\[([^\s"]*)\]/g)].map((hit) => hit[1]);
    const floating = html(shell({}, { variant: "floating" })).match(/<nav[^>]*class="([^"]*)"/)[1];
    const inset = classOf(html(h(m.AppShellBody)), "app-shell-body");
    for (const classes of [floating, inset]) {
      const found = shadows(classes);
      assert.equal(found.length, 1);
      assert.match(found[0], /_calc\(var\(--orbit-card-shadow,0%\)\*[\d.]+\),transparent\)$/);
    }
  });

  test("right goes last, with its border and its icon on the inner side", () => {
    const out = html(shell({}, { side: "right" }));
    const classes = classOf(out, "sidebar").split(" ");
    assert.ok(classes.includes("order-last") && classes.includes("border-l") && !classes.includes("border-r"));
    assert.ok(classOf(out, "sidebar-collapse-button").split(" ").includes("self-start"));
  });

  test("inset makes the page a card and the header follows its corners", async () => {
    const out = html(h(m.AppShell, null, h(m.Sidebar, { variant: "inset" }), h(m.AppShellBody, null, h(m.AppShellHeader))));
    const body = await css(classOf(out, "app-shell-body"));
    const inset = ":has([data-slot=sidebar][data-variant=inset])>";
    const declares = (rules, text) => rules.some(([selector, decls]) => selector.startsWith(inset) && decls.includes(text));
    assert.ok(declares(body, "border-radius") && declares(body, "border-width") && declares(body, "margin-top"));
    assert.ok(body.some(([s, d]) => s.includes("[data-side=left]") && d.includes("margin-right")));
    assert.ok(body.some(([s, d]) => s.includes("[data-side=right]") && d.includes("margin-left")));
    assert.ok(declares(await css(classOf(out, "app-shell-header")), "border-top-left-radius: inherit"));
    const shellCss = await css(classOf(out, "app-shell"));
    assert.ok(shellCss.some(([s, d]) => s.includes("[data-variant=inset]") && d.includes("--orbit-sidebar-inset")));
  });
});

describe("actions, skeleton and rail", () => {
  test("an action sits beside the item, not inside it", () => {
    const out = html(
      shell({}, {}, h(m.SidebarItemRow, null, h(m.SidebarItem, null, "Orders"), h(m.SidebarItemAction, { "aria-label": "New order" }, "+")))
    );
    assert.match(out, /Orders<\/span><\/button><button[^>]*aria-label="New order"[^>]*>\+<\/button><\/div>/);
  });

  test("the row keeps room for the action, but not in the folded rail", async () => {
    const row = (props) => classOf(html(shell(props, {}, h(m.SidebarItemRow, null, h(m.SidebarItem, null, "Orders")))), "sidebar-item-row");
    const room = (rules) => rules.filter(([, d]) => d.includes("padding-right"));
    assert.equal(room(await css(row({}))).length, 4);
    assert.equal(room(await css(row({ defaultCollapsed: true }))).length, 0);
  });

  test("showOnHover hides it for a mouse only, until the row is hovered or focused", async () => {
    const rules = await css(classOf(html(shell({}, {}, h(m.SidebarItemRow, null, h(m.SidebarItemAction, { showOnHover: true })))), "sidebar-item-action"));
    const shown = rules.filter(([, d]) => d === "opacity: 1").map(([s]) => s);
    assert.ok(shown.some((s) => s.includes(":hover")) && shown.some((s) => s.includes(":focus-within")) && shown.some((s) => s.includes("[data-popup-open]")));
    const always = classOf(html(shell({}, {}, h(m.SidebarItemRow, null, h(m.SidebarItemAction)))), "sidebar-item-action");
    assert.doesNotMatch(always, /opacity-0/);
  });

  test("a group's action stays out of the group's name", () => {
    const out = html(
      shell({}, {}, h(m.SidebarGroup, null, h(m.SidebarGroupLabel, null, "Projects"), h(m.SidebarGroupAction, { "aria-label": "New project" }, "+")))
    );
    const id = out.match(/role="group"[^>]*aria-labelledby="([^"]+)"/)[1];
    assert.match(out, new RegExp(`<div id="${id}"[^>]*>Projects</div><button`));
  });

  test("the skeleton is hidden from screen readers, and only a square when folded", () => {
    const count = (out) => out.match(/data-slot="skeleton"/g).length;
    const out = html(shell({}, {}, h(m.SidebarItemSkeleton, { labelWidth: "60%" })));
    assert.match(out, /<div aria-hidden="true" data-slot="sidebar-item-skeleton"/);
    assert.match(out, /style="width:60%"/);
    assert.equal(count(out), 2);
    assert.equal(count(html(shell({}, {}, h(m.SidebarItemSkeleton, { icon: false })))), 1);
    assert.equal(count(html(shell({ defaultCollapsed: true }, {}, h(m.SidebarItemSkeleton, { icon: false })))), 1);
  });

  test("the rail folds the sidebar with a click and stays out of the tab order", async () => {
    await mount(h(m.AppShell, null, h(m.Sidebar, null, h(m.SidebarRail))));
    const rail = slot("sidebar-rail");
    assert.equal(rail.getAttribute("tabindex"), "-1");
    assert.equal(rail.getAttribute("aria-label"), "Collapse sidebar");
    await click(rail);
    assert.equal(slot("sidebar").getAttribute("data-collapsed"), "true");
    assert.equal(rail.getAttribute("aria-label"), "Expand sidebar");
  });
});
