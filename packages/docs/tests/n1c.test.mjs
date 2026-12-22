// Tests for DescriptionList, List, Breadcrumb and PageHeader. The DOM below is the small
// stand-in of t2-pickers.test.mjs: just enough for react-dom and Base UI.
import { after, afterEach, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

// ── A DOM just big enough for react-dom and Base UI ──
const HTML = "http://www.w3.org/1999/xhtml";
let desktop = false;

class FakeNode {
  constructor(type, name) {
    Object.assign(this, { nodeType: type, nodeName: name, parentNode: null, childNodes: [], listeners: [] });
  }
  get ownerDocument() { return this === document ? null : document; }
  get parentElement() { return this.parentNode?.nodeType === 1 ? this.parentNode : null; }
  get firstChild() { return this.childNodes[0] ?? null; }
  get lastChild() { return this.childNodes.at(-1) ?? null; }
  get nextSibling() { return this.parentNode?.childNodes[this.parentNode.childNodes.indexOf(this) + 1] ?? null; }
  get previousSibling() { return this.parentNode?.childNodes[this.parentNode.childNodes.indexOf(this) - 1] ?? null; }
  get children() { return this.childNodes.filter((n) => n.nodeType === 1); }
  get isConnected() { return document.contains(this); }
  get nodeValue() { return this.data ?? null; }
  set nodeValue(text) { this.data = text; }
  get textContent() { return this.nodeType === 3 ? this.data : this.childNodes.map((n) => n.textContent).join(""); }
  set textContent(text) {
    this.childNodes.slice().forEach((n) => this.removeChild(n));
    if (text) this.appendChild(document.createTextNode(text));
  }
  insertBefore(node, ref) {
    node.parentNode?.removeChild(node);
    this.childNodes.splice(ref ? this.childNodes.indexOf(ref) : this.childNodes.length, 0, node);
    node.parentNode = this;
    return node;
  }
  appendChild(node) { return this.insertBefore(node, null); }
  removeChild(node) {
    this.childNodes.splice(this.childNodes.indexOf(node), 1);
    node.parentNode = null;
    return node;
  }
  remove() { this.parentNode?.removeChild(this); }
  contains(node) {
    for (let n = node; n; n = n.parentNode) if (n === this) return true;
    return false;
  }
  getRootNode() { return this.parentNode ? this.parentNode.getRootNode() : this; }
  compareDocumentPosition() { return 4; }
  addEventListener(type, fn, options) {
    const capture = typeof options === "boolean" ? options : !!options?.capture;
    this.listeners.push({ type, fn, capture });
  }
  removeEventListener(type, fn) { this.listeners = this.listeners.filter((l) => l.type !== type || l.fn !== fn); }
  dispatchEvent(event) {
    const chain = [];
    for (let n = this; n; n = n.parentNode) chain.push(n);
    chain.push(window);
    event.target = this;
    event.composedPath = () => chain;
    const run = (node, capture) => {
      event.currentTarget = node;
      for (const l of node.listeners.slice()) {
        if (event.stopped || l.type !== event.type || l.capture !== capture) continue;
        typeof l.fn === "function" ? l.fn.call(node, event) : l.fn.handleEvent(event);
      }
    };
    chain.slice().reverse().forEach((n) => run(n, true));
    (event.bubbles === false ? [this] : chain).forEach((n) => run(n, false));
    return !event.defaultPrevented;
  }
}

class HTMLElement extends FakeNode {
  constructor(tag, ns = HTML) {
    super(1, ns === HTML ? tag.toUpperCase() : tag);
    this.namespaceURI = ns;
    this.attrs = new Map();
    this.captured = new Set();
    this.style = {
      setProperty(key, value) { this[key] = value; },
      removeProperty(key) { delete this[key]; },
      getPropertyValue(key) { return this[key] ?? ""; },
    };
  }
  get tagName() { return this.nodeName; }
  get localName() { return this.nodeName.toLowerCase(); }
  key(name) { return this.namespaceURI === HTML ? name.toLowerCase() : name; }
  get id() { return this.getAttribute("id") ?? ""; }
  set id(value) { this.setAttribute("id", value); }
  get attributes() { return [...this.attrs].map(([name, value]) => ({ name, value })); }
  get dataset() {
    return Object.fromEntries([...this.attrs].filter(([k]) => k.startsWith("data-")).map(([k, v]) => [k.slice(5), v]));
  }
  get labels() {
    return document.querySelectorAll("label").filter((l) => l.getAttribute("for") === this.id);
  }
  get disabled() { return this.hasAttribute("disabled"); }
  get offsetHeight() { return 400; }
  get offsetWidth() { return 300; }
  get tabIndex() { return Number(this.getAttribute("tabindex") ?? 0); }
  getAttribute(name) { return this.attrs.get(this.key(name)) ?? null; }
  hasAttribute(name) { return this.attrs.has(this.key(name)); }
  setAttribute(name, value) { this.attrs.set(this.key(name), String(value)); }
  removeAttribute(name) { this.attrs.delete(this.key(name)); }
  getBoundingClientRect() { return { x: 0, y: 0, top: 0, left: 0, right: 300, bottom: 400, width: 300, height: 400 }; }
  getClientRects() { return [this.getBoundingClientRect()]; }
  getAnimations() { return []; }
  setPointerCapture(id) { this.captured.add(id); }
  focus() {
    if (this.disabled || document.activeElement === this) return;
    const from = document.activeElement;
    document.activeElement = this;
    from?.dispatchEvent(fakeEvent("focusout", { relatedTarget: this }));
    this.dispatchEvent(fakeEvent("focusin", { relatedTarget: from }));
  }
  blur() {}
  // Tag names, #id and [attr="value"], split by commas: all the tests and Base UI need here.
  matches(selector) {
    return selector.split(",").some((part) => {
      const s = part.trim();
      const tag = s.match(/^[a-z]+/i)?.[0];
      const attrs = [...s.matchAll(/\[([\w-]+)(?:="([^"]*)")?\]/g)];
      if (!tag && !attrs.length) return false;
      return (!tag || this.localName === tag) && attrs.every(([, k, v]) => (v === undefined ? this.hasAttribute(k) : this.getAttribute(k) === v));
    });
  }
  closest(selector) {
    for (let n = this; n?.nodeType === 1; n = n.parentNode) if (n.matches(selector)) return n;
    return null;
  }
  querySelectorAll(selector) {
    return this.children.flatMap((c) => [...(c.matches(selector) ? [c] : []), ...c.querySelectorAll(selector)]);
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }
}
class HTMLInputElement extends HTMLElement {
  #value = "";
  get value() { return this.#value; }
  set value(value) { this.#value = String(value); }
  get type() { return this.getAttribute("type") ?? "text"; }
  set type(value) { this.setAttribute("type", value); }
  get name() { return this.getAttribute("name") ?? ""; }
  set name(value) { this.setAttribute("name", value); }
  get required() { return this.hasAttribute("required"); }
  get willValidate() { return this.type !== "hidden" && !this.disabled; }
  get validity() {
    const valueMissing = this.willValidate && this.required && !this.value;
    return { valueMissing, valid: !valueMissing };
  }
  get validationMessage() { return this.validity.valid ? "" : "Please fill out this field."; }
  setCustomValidity() {}
}

const fakeEvent = (type, extra = {}) => ({
  type, bubbles: true, cancelable: true, timeStamp: 0, button: 0, buttons: 1, detail: 1, pointerId: 1, pointerType: "touch",
  defaultPrevented: false,
  preventDefault() { this.defaultPrevented = true; },
  stopPropagation() { this.stopped = true; },
  ...extra,
});

const document = new HTMLElement("#document");
Object.assign(document, {
  nodeType: 9,
  activeElement: null,
  oninput: null,
  createElement: (tag) => (tag === "input" ? new HTMLInputElement(tag) : new HTMLElement(tag)),
  createElementNS: (ns, tag) => new HTMLElement(tag, ns),
  createTextNode: (data) => Object.assign(new FakeNode(3, "#text"), { data }),
  createComment: (data) => Object.assign(new FakeNode(8, "#comment"), { data }),
  getElementById: (id) => document.querySelectorAll("[id]").find((el) => el.id === id) ?? null,
});
document.documentElement = document.appendChild(new HTMLElement("html"));
document.body = document.documentElement.appendChild(new HTMLElement("body"));
const window = Object.assign(new FakeNode(0, "window"), {
  document, HTMLElement, Element: HTMLElement, Node: FakeNode, HTMLInputElement,
  HTMLIFrameElement: class {}, ShadowRoot: class {}, KeyboardEvent: class {}, PointerEvent: class {}, MouseEvent: class {}, FocusEvent: class {},
  innerWidth: 390, innerHeight: 800, devicePixelRatio: 1, scrollX: 0, scrollY: 0, scrollTo() {},
  getComputedStyle: (el) => new Proxy(el.style, { get: (style, key) => style[key] ?? "" }),
  matchMedia: () => ({ get matches() { return desktop; }, addEventListener() {}, removeEventListener() {} }),
  getSelection: () => null,
  requestAnimationFrame: (fn) => setTimeout(() => fn(Date.now()), 0),
  cancelAnimationFrame: clearTimeout,
  setTimeout, clearTimeout,
  ResizeObserver: class { observe() {} unobserve() {} disconnect() {} },
  IntersectionObserver: class { observe() {} disconnect() {} },
  MutationObserver: class { observe() {} disconnect() {} },
});
window.window = window;
window.addEventListener = FakeNode.prototype.addEventListener;
document.defaultView = window;
for (const key of ["document", "window", "HTMLElement", "Element", "Node", "HTMLInputElement", "ShadowRoot", "KeyboardEvent", "PointerEvent", "MouseEvent", "FocusEvent", "getComputedStyle",
  "matchMedia", "requestAnimationFrame", "cancelAnimationFrame", "ResizeObserver", "IntersectionObserver", "MutationObserver"]) {
  globalThis[key] = window[key];
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// ── Helpers ──
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const h = React.createElement;
const html = (element) => renderToStaticMarkup(element);
const { createRoot } = await import("react-dom/client");
let server;
const ui = (name) => server.ssrLoadModule(`@registry/${name}`);

const settle = () => React.act(() => new Promise((resolve) => setTimeout(resolve, 20)));
const mounted = new Set();
async function mount(element) {
  const container = document.body.appendChild(document.createElement("div"));
  const app = createRoot(container);
  mounted.add(async () => {
    await React.act(async () => app.unmount());
    container.remove();
  });
  await React.act(async () => app.render(element));
  await settle();
  return container;
}
const slot = (name, from = document) => from.querySelector(`[data-slot="${name}"]`);
const slots = (name, from = document) => from.querySelectorAll(`[data-slot="${name}"]`);
const fire = async (node, type, extra) => {
  const event = fakeEvent(type, extra);
  await React.act(async () => void node.dispatchEvent(event));
  await settle();
  return event;
};
/** Accessible name from aria-labelledby, aria-label or the text, without what is aria-hidden. */
const nameOf = (node, chasing = false) => {
  const ids = !chasing && node.getAttribute("aria-labelledby");
  if (ids) return ids.split(" ").map((id) => nameOf(document.getElementById(id), true)).join(" ");
  const read = (n) => (n.nodeType === 3 ? n.data : n.nodeType === 1 && n.getAttribute("aria-hidden") === "true" ? "" : n.childNodes.map(read).join(""));
  return node.getAttribute("aria-label") ?? read(node);
};
const INTERACTIVE = "a,button,input,select,textarea";
/** Links and buttons that sit inside another link or button. There must be none. */
const nested = (from) => from.querySelectorAll(INTERACTIVE).filter((el) => el.querySelectorAll(INTERACTIVE).length > 0);
/** The element of a slot in server HTML. */
const tag = (markup, name) => markup.match(new RegExp(`<[^>]*data-slot="${name}"[^>]*>`))?.[0];
const classOf = (markup, name) => tag(markup, name).match(/class="([^"]*)"/)[1].split(" ");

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
after(() => server?.close());
afterEach(async () => {
  desktop = false;
  for (const unmount of mounted) await unmount();
  mounted.clear();
});

describe("description-list", () => {
  test("an empty array shows the dash", async () => {
    const d = await ui("description-list");
    const out = html(h(d.DescriptionList, null, h(d.DescriptionItem, null, h(d.DescriptionTerm, null, "Tags"), h(d.DescriptionDetails, null, []))));
    assert.match(out, /data-slot="description-empty"/);
  });

  const pair = (dl, term, details, item) =>
    h(dl.DescriptionItem, { key: term, ...item }, h(dl.DescriptionTerm, null, term), h(dl.DescriptionDetails, details));
  /** Puts a clipboard in place for one run. */
  const withClipboard = async (writeText, run) => {
    const before = Object.getOwnPropertyDescriptor(globalThis, "navigator");
    Object.defineProperty(globalThis, "navigator", { value: { userAgent: "", clipboard: { writeText } }, configurable: true });
    try {
      await run();
    } finally {
      if (before) Object.defineProperty(globalThis, "navigator", before);
      else delete globalThis.navigator;
    }
  };

  test("is a dl with a div per pair, a dt and a dd", async () => {
    const dl = await ui("description-list");
    const out = html(h(dl.DescriptionList, null, pair(dl, "Customer", { children: "Maya" })));
    assert.match(out, /^<dl [^>]*><div [^>]*><dt [^>]*><span [^>]*>Customer<\/span><\/dt><dd [^>]*>Maya<\/dd><\/div><\/dl>$/);
  });

  test("an empty value is a dash that reads as words", async () => {
    const dl = await ui("description-list");
    const value = (details, list) => html(h(dl.DescriptionList, list, pair(dl, "Company", details))).match(/<dd[^>]*>(.*)<\/dd>/)[1];
    for (const children of [null, undefined, "", false]) {
      assert.match(value({ children }), /^<span aria-hidden="true"[^>]*>–<\/span><span class="sr-only">Not set<\/span>$/);
    }
    assert.match(value({ copyValue: "" }), /Not set/);
    assert.doesNotMatch(value({ copyValue: "" }), /<button/);
    assert.match(value({}, { emptyLabel: "Belum diisi" }), />Belum diisi</);
    assert.match(value({ emptyLabel: "None" }, { emptyLabel: "Belum diisi" }), />None</);
    assert.equal(value({ children: 0 }), "0", "zero is a value");
  });

  test("copies the value, says so for 2 seconds, and is named after its term", async (t) => {
    const dl = await ui("description-list");
    const copied = [];
    await withClipboard(async (text) => void copied.push(text), async () => {
      const out = await mount(
        h(dl.DescriptionList, null, pair(dl, "Order ID", { copyValue: "ORD-8F2K-1042" }), pair(dl, "Link", { copyValue: "https://x.test", children: "Open" }))
      );
      const [button, second] = slots("description-copy", out);
      assert.equal(nameOf(button), "Copy Order ID");
      assert.equal(nameOf(second), "Copy Link");
      assert.equal(slots("description-details", out)[0].textContent, "ORD-8F2K-1042");
      assert.equal(slots("description-details", out)[1].textContent, "Open");
      const status = out.querySelector('[role="status"]');
      assert.equal(status.textContent, "");

      t.mock.timers.enable({ apis: ["setTimeout"] });
      await React.act(async () => void button.dispatchEvent(fakeEvent("click")));
      assert.deepEqual(copied, ["ORD-8F2K-1042"]);
      assert.equal(status.textContent, "Copied");
      assert.equal(button.getAttribute("data-state"), "copied");
      await React.act(async () => t.mock.timers.tick(1999));
      assert.equal(status.textContent, "Copied");
      await React.act(async () => t.mock.timers.tick(1));
      assert.equal(status.textContent, "");
      assert.equal(button.getAttribute("data-state"), "idle");
      t.mock.timers.reset();
    });
  });

  test("says when copying is not possible, in your words", async () => {
    const dl = await ui("description-list");
    await withClipboard(() => Promise.reject(new Error("denied")), async () => {
      const labels = { copy: "Salin", copyFailed: "Gagal menyalin" };
      const out = await mount(h(dl.DescriptionList, { labels }, pair(dl, "Kode", { copyValue: "A1" })));
      assert.equal(nameOf(slot("description-copy", out)), "Salin Kode");
      await fire(slot("description-copy", out), "click");
      assert.equal(out.querySelector('[role="status"]').textContent, "Gagal menyalin");
    });
  });

  test("the copy button takes taps on 44px on phones without a taller row", async () => {
    const dl = await ui("description-list");
    const classes = classOf(html(h(dl.DescriptionList, null, pair(dl, "ID", { copyValue: "1" }))), "description-copy");
    for (const name of ["size-7", "-my-1", "after:-inset-2", "md:after:hidden"]) assert.ok(classes.includes(name), name);
    assert.equal(28 + 2 * 8, 44);
  });

  test("layouts: a label column, two pairs side by side, and totals on one line", async () => {
    const dl = await ui("description-list");
    const item = (list, props) => classOf(html(h(dl.DescriptionList, list, pair(dl, "A", { children: "1" }, props))), "description-item");
    assert.ok(item().includes("md:grid") && !item().includes("grid"), "stacked on phones");
    assert.ok(item({ layout: "grid" }, { span: "full" }).includes("md:col-span-2"));
    assert.ok(!item({ layout: "grid" }).includes("md:col-span-2"));
    const end = { align: "end" };
    assert.ok(item(end).includes("flex") && !item(end).includes("font-semibold"));
    assert.ok(item(end, { total: true }).includes("font-semibold"));
    assert.match(tag(html(h(dl.DescriptionList, { layout: "grid", align: "end" })), "description-list"), /data-align="start"/);
  });
});

describe("list", () => {
  const row = (l, item, ...extra) =>
    h(l.Item, { key: "row", ...item }, h(l.ItemMedia, null, h("svg")), h(l.ItemContent, null, h(l.ItemTitle, null, "Mug set"), h(l.ItemDescription, null, "2 items")), ...extra);
  const link = { render: h("a", { href: "/orders/1" }) };

  test("is a ul of li rows, named by the group's label", async () => {
    const l = await ui("list");
    const out = await mount(h(l.ListGroup, null, h(l.ListLabel, { action: h("a", { href: "/orders" }, "View all") }, "Recent orders"), h(l.List, null, row(l))));
    const list = slot("list", out);
    assert.equal(list.localName, "ul");
    assert.equal(list.getAttribute("role"), "list");
    assert.equal(nameOf(list), "Recent orders");
    assert.equal(slot("list-label", out).localName, "h3");
    assert.equal(slot("list-label", out).querySelector("a"), null, "the action is not in the heading");
    assert.deepEqual(list.children.map((el) => el.localName), ["li"]);
    assert.match(html(h(l.ListLabel, { render: h("h2") }, "Team")), /<h2[^>]*>Team<\/h2>/);
    assert.match(html(h(l.ListGroup, null, h(l.List, { "aria-label": "Team" }))), /<ul(?![^>]*aria-labelledby)[^>]*aria-label="Team"/);
  });

  test("a link row: one link with the title as its name, beside the actions", async () => {
    const l = await ui("list");
    const out = await mount(h(l.List, null, row(l, link, h(l.ItemActions, null, h("button", null, "More")))));
    const anchor = out.querySelector("a");
    assert.equal(nameOf(anchor), "Mug set");
    assert.equal(anchor.getAttribute("href"), "/orders/1");
    assert.equal(anchor.getAttribute("type"), null);
    assert.equal(document.getElementById(anchor.getAttribute("aria-describedby")).textContent, "2 items");
    assert.deepEqual(nested(out), []);
    assert.deepEqual(out.querySelectorAll(INTERACTIVE).map((el) => el.localName), ["a", "button"], "tab order: the row, then its actions");
    assert.ok(slot("item-chevron", out));
  });

  test("the link covers the row and the actions sit above it", async () => {
    const l = await ui("list");
    const out = html(h(l.List, null, row(l, link, h(l.ItemActions))));
    const target = classOf(out, "item-target");
    for (const name of ["after:absolute", "after:inset-0", "after:z-[1]"]) assert.ok(target.includes(name), name);
    assert.ok(!target.includes("relative") && !classOf(out, "item-title").includes("relative"), "the area belongs to the row");
    assert.ok(classOf(out, "item").includes("relative") && classOf(out, "item").includes("isolate"));
    assert.ok(classOf(out, "item-actions").includes("z-[2]"));
  });

  test("a click row is a button, a plain row has nothing to press", async () => {
    const l = await ui("list");
    let clicks = 0;
    const out = await mount(h(l.List, null, row(l, { onClick: () => clicks++, selected: false })));
    const button = out.querySelector("button");
    assert.equal(button.getAttribute("type"), "button");
    assert.equal(button.getAttribute("aria-pressed"), "false");
    assert.equal(slot("item-chevron", out), null);
    await fire(button, "click");
    assert.equal(clicks, 1);

    const still = html(h(l.List, null, row(l)));
    assert.doesNotMatch(still, /<a |<button|item-chevron|:hover/);
    assert.match(html(h(l.List, null, row(l, { onClick() {} }))), /<button(?![^>]*aria-pressed)/);
  });

  test("selected: a check, and aria-pressed, aria-current or words", async () => {
    const l = await ui("list");
    const out = (props) => html(h(l.List, null, row(l, { selected: true, ...props })));
    assert.match(out({ onClick() {} }), /<button[^>]*aria-pressed="true"/);
    assert.match(out(link), /<a [^>]*aria-current="true"/);
    assert.match(out({ render: h("a", { href: "/", "aria-current": "page" }) }), /<a [^>]*aria-current="page"/);
    assert.match(out({ selectedLabel: "Dipilih" }), /<span class="sr-only">Dipilih<\/span>/);
    for (const props of [{ onClick() {} }, link, {}]) {
      assert.ok(tag(out(props), "item-check"));
      assert.equal(tag(out(props), "item-chevron"), undefined);
    }
    assert.doesNotMatch(out(link), /sr-only/);
  });

  test("chevron can be hidden or added", async () => {
    const l = await ui("list");
    const has = (props) => html(h(l.List, null, row(l, props))).includes("item-chevron");
    assert.equal(has({ ...link, chevron: false }), false);
    assert.equal(has({ onClick() {}, chevron: true }), true);
  });

  test("disabled rows leave the tab order and can't be followed", async () => {
    const l = await ui("list");
    let clicks = 0;
    const onClick = () => clicks++;
    const button = html(h(l.List, null, row(l, { onClick, disabled: true })));
    assert.match(button, /<button[^>]* disabled=""/);

    const out = await mount(h(l.List, null, row(l, { render: h("a", { href: "/orders/1", onClick }), disabled: true, onClick })));
    const anchor = out.querySelector("a");
    assert.equal(anchor.getAttribute("href"), null);
    assert.equal(anchor.getAttribute("role"), "link");
    assert.equal(anchor.getAttribute("aria-disabled"), "true");
    assert.equal(anchor.getAttribute("tabindex"), "-1");
    const event = await fire(anchor, "click");
    assert.ok(event.defaultPrevented);
    assert.equal(clicks, 0);
  });

  test("works with a router's Link, also when disabled", async () => {
    const l = await ui("list");
    let props;
    const Link = ({ to, ...rest }) => ((props = rest), h("a", { href: to, ...rest }));
    const out = (item) => html(h(l.List, null, row(l, { render: h(Link, { to: "/orders/1" }), ...item })));
    assert.match(out(), /<a href="\/orders\/1"[^>]*>Mug set<\/a>/);
    assert.match(out({ disabled: true }), /tabindex="-1"/i);
    let stopped = false;
    props.onClick({ preventDefault: () => (stopped = true) });
    assert.ok(stopped);
  });

  test("titles can be headings, with the link inside", async () => {
    const l = await ui("list");
    const out = html(h(l.List, null, h(l.Item, link, h(l.ItemTitle, { render: h("h4") }, "Orders"))));
    assert.match(out, /<h4[^>]*><a [^>]*>Orders<\/a><\/h4>/);
  });

  test("icons and initials are hidden from screen readers, pictures are not", async () => {
    const l = await ui("list");
    const media = (props, child) => tag(html(h(l.ItemMedia, props, child)), "item-media");
    assert.match(media({}, h("svg")), /aria-hidden="true"/);
    assert.match(media({ variant: "avatar" }, "MC"), /aria-hidden="true"/);
    assert.doesNotMatch(media({ variant: "avatar" }, h("img", { alt: "Maya" })), /aria-hidden/);
    assert.doesNotMatch(media({ variant: "image" }, h("img", { alt: "" })), /aria-hidden/);
  });

  test("glass={false} is solid, plain has no surface", async () => {
    const l = await ui("list");
    const list = (props) => classOf(html(h(l.List, props)), "list");
    assert.ok(list().includes("backdrop-blur-xl"));
    for (const props of [{ glass: false }, { variant: "solid" }]) {
      assert.ok(list(props).includes("bg-[var(--orbit-card)]") && !list(props).includes("backdrop-blur-xl"));
    }
    assert.ok(!list({ variant: "plain" }).some((name) => name.startsWith("bg-") || name === "border"));
  });
});

describe("breadcrumb", () => {
  test("levels in fragments have keys of their own", async () => {
    const { Breadcrumb, BreadcrumbItem } = await ui("breadcrumb");
    const items = (...names) => h(React.Fragment, null, ...names.map((name) => h(BreadcrumbItem, { href: `/${name}` }, name)));
    const errors = [];
    const { error } = console;
    console.error = (...args) => errors.push(args.join(" "));
    try {
      const out = html(h(Breadcrumb, null, h(BreadcrumbItem, { href: "/" }, "Home"), items("a", "b"), items("c")));
      assert.deepEqual([...out.matchAll(/<a data-slot="breadcrumb-link" href="([^"]+)"/g)].map((m) => m[1]), ["/", "/a", "/b"]);
      assert.deepEqual(errors, []);
    } finally {
      console.error = error;
    }
  });

  test("an item from a server component without a link is no way back", async () => {
    const { Breadcrumb, BreadcrumbItem } = await ui("breadcrumb");
    const lazy = { $$typeof: Symbol.for("react.lazy"), _payload: BreadcrumbItem, _init: (type) => type };
    const out = html(h(Breadcrumb, null, h(lazy, { href: "/" }, "Home"), h(lazy, null, "Group"), h(lazy, null, "Now")));
    assert.match(tag(out, "breadcrumb-back-link"), /href="\/"/);
  });

  const trail = (b, names, props) =>
    h(b.Breadcrumb, props, names.map((name, i) => h(b.BreadcrumbItem, { key: name, href: i < names.length - 1 ? `/${name.toLowerCase()}` : undefined }, name)));
  const DEEP = ["Home", "Catalog", "Kitchen", "Tableware", "Mugs", "Ceramic mug set"];
  /** The trail as the eye sees it at one width: names, and "…" where levels are folded. */
  const shown = (out, wide) =>
    slot("breadcrumb-list", out).children
      .filter((li) => !li.getAttribute("class").split(" ").includes(wide ? "md:hidden" : "max-md:hidden"))
      .map((li) => (li.getAttribute("data-slot") === "breadcrumb-more" ? "…" : li.textContent));

  test("which levels fold", async () => {
    const { foldLevels } = await ui("breadcrumb");
    assert.equal(foldLevels(4, 4), null);
    assert.deepEqual(foldLevels(5, 4), { start: 1, end: 3 });
    assert.deepEqual(foldLevels(6, 4), { start: 1, end: 4 });
    assert.deepEqual(foldLevels(6, 5), { start: 1, end: 3 });
    assert.deepEqual(foldLevels(6, 3), { start: 1, end: 5 });
    assert.equal(foldLevels(2, 1), null);
    assert.equal(foldLevels(0, 4), null);
  });

  test("a nav with a list; the last level is the page, as text", async () => {
    const b = await ui("breadcrumb");
    const out = await mount(trail(b, ["Home", "Orders", "Order #1042"]));
    const nav = slot("breadcrumb", out);
    assert.equal(nav.localName, "nav");
    assert.equal(nav.getAttribute("aria-label"), "Breadcrumb");
    const page = slot("breadcrumb-page", out);
    assert.equal(page.localName, "span");
    assert.equal(page.getAttribute("aria-current"), "page");
    assert.deepEqual(slots("breadcrumb-link", out).map((a) => a.getAttribute("href")), ["/home", "/orders"]);
    assert.equal(slots("breadcrumb-separator", out).length, 2);
    assert.ok(slots("breadcrumb-separator", out).every((svg) => svg.getAttribute("aria-hidden") === "true"));
    assert.match(html(h(b.Breadcrumb, null, h(b.BreadcrumbItem, { href: "/x", onClick() {} }, "X"))), /<span[^>]*aria-current="page"[^>]*>X<\/span>/);
  });

  test("on phones: one back link to the last link, and nothing without one", async () => {
    const b = await ui("breadcrumb");
    const out = await mount(trail(b, ["Home", "Orders", "Order #1042"]));
    const back = slot("breadcrumb-back-link", out);
    assert.equal(back.getAttribute("href"), "/orders");
    assert.equal(nameOf(back), "Back to Orders");
    assert.ok(slot("breadcrumb-list", out).getAttribute("class").includes("max-md:hidden"));
    assert.ok(slot("breadcrumb-back", out).getAttribute("class").includes("md:hidden"));

    const { Breadcrumb, BreadcrumbItem } = b;
    const skip = html(h(Breadcrumb, { labels: { back: "Kembali ke" } }, h(BreadcrumbItem, { href: "/" , "aria-label": "Home" }, h("svg")), h(BreadcrumbItem, null, "Group"), h(BreadcrumbItem, null, "Page")));
    assert.match(tag(skip, "breadcrumb-back-link"), /href="\/"[^>]*aria-label="Kembali ke Home"/, "past a level without a link");
    const alone = html(h(Breadcrumb, null, h(BreadcrumbItem, null, "Home")));
    assert.equal(tag(alone, "breadcrumb-back-link"), undefined);
    assert.ok(classOf(alone, "breadcrumb").includes("max-md:hidden"));
    assert.doesNotThrow(() => html(h(Breadcrumb)));
  });

  test("more than maxItems levels fold into a named button", async () => {
    const b = await ui("breadcrumb");
    const out = await mount(trail(b, DEEP));
    assert.deepEqual(shown(out, true), ["Home", "…", "Mugs", "Ceramic mug set"]);
    assert.equal(nameOf(slot("breadcrumb-ellipsis", out)), "Show 3 more levels");
    const five = await mount(trail(b, DEEP, { maxItems: 5 }));
    assert.deepEqual(shown(five, true), ["Home", "…", "Tableware", "Mugs", "Ceramic mug set"]);
    const all = await mount(trail(b, DEEP, { maxItems: 6 }));
    assert.deepEqual(shown(all, true), DEEP);
    assert.match(html(trail(b, DEEP, { labels: { more: (n) => `${n} tingkat lagi` } })), /aria-label="3 tingkat lagi"/);
  });

  test('layout="trail" on phones: the first level, "…" and the last two', async () => {
    const b = await ui("breadcrumb");
    const four = await mount(trail(b, DEEP.slice(0, 4), { layout: "trail" }));
    assert.deepEqual(shown(four, false), ["Home", "…", "Kitchen", "Tableware"]);
    assert.deepEqual(shown(four, true), DEEP.slice(0, 4));
    assert.equal(nameOf(slot("breadcrumb-ellipsis", four)), "Show 1 more level");
    assert.equal(slot("breadcrumb-back-link", four), null);

    const wide = await mount(trail(b, DEEP, { layout: "trail", maxItems: 5 }));
    assert.deepEqual(shown(wide, false), ["Home", "…", "Mugs", "Ceramic mug set"]);
    assert.deepEqual(shown(wide, true), ["Home", "…", "Tableware", "Mugs", "Ceramic mug set"]);
    const same = await mount(trail(b, DEEP, { layout: "trail" }));
    assert.equal(slots("breadcrumb-ellipsis", same).length, 1, "one button when both widths fold the same");
    const three = await mount(trail(b, DEEP.slice(0, 3), { layout: "trail" }));
    assert.deepEqual(shown(three, false), DEEP.slice(0, 3));
  });

  test("the menu lists the hidden levels as links, in both forms", async () => {
    const b = await ui("breadcrumb");
    const Link = ({ to, ...rest }) => h("a", { href: to, ...rest });
    for (desktop of [false, true]) {
      const out = await mount(
        h(b.Breadcrumb, { layout: "trail" },
          h(b.BreadcrumbItem, { href: "/" }, "Home"),
          h(b.BreadcrumbItem, { href: "/catalog" }, "Catalog"),
          h(b.BreadcrumbItem, { render: h(Link, { to: "/kitchen" }) }, "Kitchen"),
          h(b.BreadcrumbItem, null, "Group"),
          h(b.BreadcrumbItem, { href: "/mugs" }, "Mugs"),
          h(b.BreadcrumbItem, null, "Mug"))
      );
      const trigger = slot("breadcrumb-ellipsis", out);
      await fire(trigger, "click", { detail: 0 });
      const items = slots("dropdown-menu-item");
      assert.deepEqual(items.map((item) => item.textContent), ["Catalog", "Kitchen", "Group"], `desktop: ${desktop}`);
      assert.deepEqual(items.map((item) => item.getAttribute("href")), ["/catalog", "/kitchen", null]);
      assert.ok(items.every((item) => item.getAttribute("role") === "menuitem"));
      assert.equal(items[2].getAttribute("aria-disabled") ?? String(items[2].disabled), "true");
      assert.equal(slot("dropdown-menu-content").getAttribute("aria-label"), "More levels");
      for (const unmount of mounted) await unmount();
      mounted.clear();
    }
  });

  test("a name over 32 characters is cut, with its full text kept", async () => {
    const b = await ui("breadcrumb");
    const page = (name) => html(trail(b, ["Home", name])).match(/<span[^>]*breadcrumb-page[^>]*>[^<]*/)[0];
    const long = "Hand-thrown ceramic mug set with a wooden tray";
    assert.ok(page(long).includes(`title="${long}"`) && page(long).endsWith(long) && page(long).includes("max-w-[28ch]"));
    assert.doesNotMatch(page("x".repeat(32)), /title=|max-w/);
    assert.match(page("x".repeat(33)), /title=/);
  });

  test("levels can come in a fragment or a component of your own", async () => {
    const b = await ui("breadcrumb");
    const Level = ({ to, name }) => h(b.BreadcrumbItem, { href: to }, name);
    const out = await mount(h(b.Breadcrumb, null, h(React.Fragment, null, h(b.BreadcrumbItem, { href: "/" }, "Home"), false, h(Level, { to: "/orders", name: "Orders" })), h(b.BreadcrumbItem, null, "Page")));
    assert.deepEqual(shown(out, true), ["Home", "Orders", "Page"]);
    assert.equal(nameOf(slot("breadcrumb-back-link", out)), "Back to Orders");
  });
});

describe("page-header", () => {
  test("a header with an h1; the badge is beside it, not in it", async () => {
    const p = await ui("page-header");
    const { Badge } = await ui("badge");
    const out = await mount(
      h(p.PageHeader, null,
        h(p.PageHeaderContent, null, h(p.PageHeaderTitle, { badge: h(Badge, null, "Paid") }, "Order #1042"), h(p.PageHeaderDescription, null, "Placed on 14 March")),
        h(p.PageHeaderActions, null, h("button", null, "Fulfil")))
    );
    assert.equal(slot("page-header", out).localName, "header");
    const title = slot("page-header-title", out);
    assert.equal(title.localName, "h1");
    assert.equal(title.textContent, "Order #1042");
    assert.equal(title.nextSibling, slot("badge", out));
  });

  test("render sets the heading level and keeps the look", async () => {
    const p = await ui("page-header");
    const out = html(h(p.PageHeaderTitle, { render: h("h2"), id: "title", className: "text-3xl" }, "Orders"));
    assert.match(out, /<h2[^>]*id="title"[^>]*>Orders<\/h2>/);
    const classes = classOf(out, "page-header-title");
    assert.ok(classes.includes("text-3xl") && !classes.includes("text-[22px]") && classes.includes("font-semibold"));
  });

  test("on phones buttons share the row and an icon button keeps its size", async () => {
    const p = await ui("page-header");
    const { Button } = await ui("button");
    const out = html(h(p.PageHeaderActions, null, h(Button, null, "Add"), h(Button, { size: "icon", "aria-label": "More" })));
    assert.ok(classOf(out, "page-header-actions").includes("max-md:[&amp;&gt;:not([data-size=icon])]:flex-1"));
    assert.match(out, /data-size="icon"[^>]*aria-label="More"|aria-label="More"[^>]*data-size="icon"/);
  });

  test("the breadcrumb comes first in the page and in the tab order", async () => {
    const p = await ui("page-header");
    const { Breadcrumb, BreadcrumbItem } = await ui("breadcrumb");
    const out = await mount(
      h(p.PageHeader, null,
        h(Breadcrumb, null, h(BreadcrumbItem, { href: "/orders" }, "Orders"), h(BreadcrumbItem, null, "Order #1042")),
        h(p.PageHeaderContent, null, h(p.PageHeaderTitle, null, "Order #1042")),
        h(p.PageHeaderActions, null, h("button", null, "Fulfil")))
    );
    assert.deepEqual(slot("page-header", out).children.map((el) => el.getAttribute("data-slot")), ["breadcrumb", "page-header-content", "page-header-actions"]);
    assert.equal(out.querySelectorAll(INTERACTIVE).at(-1).localName, "button");
  });
});
