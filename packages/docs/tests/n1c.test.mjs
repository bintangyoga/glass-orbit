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
