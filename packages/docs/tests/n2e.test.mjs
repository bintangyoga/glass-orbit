// Tests for the Dialog drawer and Stepper. There is no jsdom in this repo, so the
// behaviour tests run react-dom on the small stand-in DOM below (as in t2-pickers).
import { after, afterEach, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import postcss from "postcss";
import tailwindcss from "tailwindcss";
import { createServer } from "vite";
import * as React from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";

// ── A DOM just big enough for react-dom and Base UI ──
const HTML = "http://www.w3.org/1999/xhtml";
let desktop = false;
const mediaListeners = new Set();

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
  scrollIntoView() {}
  // Tag names, #id and [attr="value"], split by commas: all the tests and Base UI need here.
  matches(selector) {
    return selector.split(",").some((part) => {
      const s = part.trim();
      const tag = s.match(/^[a-z][a-z0-9]*/i)?.[0];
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
  matchMedia: () => ({
    get matches() { return desktop; },
    addEventListener: (_, fn) => mediaListeners.add(fn),
    removeEventListener: (_, fn) => mediaListeners.delete(fn),
  }),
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
const { createRoot } = await import("react-dom/client");
let server;
let dialog, stepper;

const settle = () => React.act(() => new Promise((resolve) => setTimeout(resolve, 20)));
const mounted = new Set();
async function mount(element) {
  const container = document.body.appendChild(document.createElement("div"));
  const app = createRoot(container);
  const render = async (next) => {
    await React.act(async () => app.render(next));
    await settle();
  };
  const unmount = async () => {
    mounted.delete(unmount);
    await React.act(async () => app.unmount());
    container.remove();
  };
  mounted.add(unmount);
  await render(element);
  return { container, render, unmount };
}
const slot = (name, from = document) => from.querySelector(`[data-slot="${name}"]`);
const slots = (name, from = document) => from.querySelectorAll(`[data-slot="${name}"]`);
const fire = async (node, type, extra) => {
  await React.act(async () => void node.dispatchEvent(fakeEvent(type, extra)));
  await settle();
};
const setDesktop = async (value) => {
  desktop = value;
  await React.act(async () => mediaListeners.forEach((fn) => fn()));
  await settle();
};
const classes = (node) => (node.getAttribute("class") ?? "").split(/\s+/);

/** The CSS rules Tailwind makes of a class string, as [selector, declarations, media]. */
async function rules(className) {
  const config = { content: [{ raw: className, extension: "html" }], corePlugins: { preflight: false } };
  const { root: css } = await postcss([tailwindcss(config)]).process("@tailwind utilities;", { from: undefined });
  const found = [];
  css.walkRules((rule) => {
    const media = [];
    for (let at = rule.parent; at?.type === "atrule"; at = at.parent) media.unshift(`@${at.name} ${at.params}`);
    found.push([rule.selector.replace(/\\/g, ""), rule.nodes.map(String).join("; "), media.join(" ")]);
  });
  return found;
}
const MD = "(min-width: 768px)";

before(async () => {
  server = await createServer({
    root,
    configFile: path.join(root, "vite.config.ts"),
    logLevel: "error",
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  [dialog, stepper] = await Promise.all(["dialog", "stepper"].map((name) => server.ssrLoadModule(`@registry/${name}`)));
});
after(() => server?.close());
afterEach(async () => {
  for (const unmount of mounted) await unmount();
  desktop = false;
});

describe("dialog drawer", () => {
  const DRAWER = { layout: "drawer" };
  const drawer = (root, content, ...children) =>
    h(dialog.Dialog, { defaultOpen: true, ...root },
      h(dialog.DialogContent, { ...DRAWER, ...content }, h(dialog.DialogTitle, null, "Order 1042"), ...children));

  test("below 768px it has exactly the sheet's classes", () => {
    const base = (props) => dialog.dialogContentVariants(props).split(/\s+/).filter((cls) => !/(^|:)md:/.test(cls)).sort();
    for (const size of ["sm", "default", "lg"]) {
      for (const side of ["left", "right"]) assert.deepEqual(base({ ...DRAWER, size, side }), base({ layout: "sheet", size }));
    }
  });

  test("side and size do nothing on the other layouts", () => {
    for (const layout of ["responsive", "sheet", "modal"]) {
      const plain = dialog.dialogContentVariants({ layout });
      assert.equal(dialog.dialogContentVariants({ layout, side: "left" }), plain);
      assert.doesNotMatch(plain, /starting-style|animate-none|420|26\.25/);
    }
  });

  test("from 768px up it is a full-height panel on its edge, 320, 420 or 600px wide", async () => {
    const widths = { sm: "20rem", default: "26.25rem", lg: "37.5rem" };
    for (const [size, width] of Object.entries(widths)) {
      const css = (await rules(dialog.dialogContentVariants({ ...DRAWER, size }))).filter(([, , media]) => media.includes(MD));
      const has = (text) => assert.ok(css.some(([, body]) => body.includes(text)), `${size}: ${text}`);
      has(`width: calc(${width} + var(--orbit-sheet-overscroll,0px))`);
      has("max-width: calc(100vw - 4rem + var(--orbit-sheet-overscroll,0px))");
      has("top: 0px");
      has("max-height: none");
      has("left: auto");
    }
    const left = (await rules(dialog.dialogContentVariants({ ...DRAWER, side: "left" }))).map(([, body]) => body);
    assert.ok(left.includes("right: auto"));
    assert.ok(left.some((body) => body.includes("translate3d(-100%,0,0)")));
  });

  test("slides with a transition, with no new CSS in the app's motion styles", async () => {
    const css = await rules(dialog.dialogContentVariants(DRAWER));
    // The sheet keyframes of any motion.css are off from 768px up
    assert.ok(css.some(([, body, media]) => body === "animation: none !important" && media.includes(MD)));
    const moving = css.filter(([selector, body]) => /starting-style|ending-style/.test(selector) || body.startsWith("transition: transform"));
    assert.equal(moving.length, 4);
    // With reduced motion it appears in place
    for (const [, , media] of moving) assert.match(media, /prefers-reduced-motion: no-preference/);
  });

  test("the overlay is half as strong, without blur; other layouts keep theirs", async () => {
    let app = await mount(drawer());
    const css = await rules(slot("dialog-overlay").getAttribute("class"));
    const wide = css.filter(([, , media]) => media.includes(MD)).map(([, body]) => body);
    assert.ok(wide.some((body) => /background-color: var\(--orbit-drawer-overlay,\s*color-mix\(in srgb,\s*var\(--orbit-overlay,.*50%/.test(body)));
    assert.ok(wide.some((body) => body.includes("backdrop-filter: none")));
    assert.ok(!wide.includes("display: none"));
    await app.unmount();
    app = await mount(h(dialog.Dialog, { defaultOpen: true }, h(dialog.DialogContent, null, "x")));
    assert.doesNotMatch(slot("dialog-overlay").getAttribute("class"), /md:/);
    await app.unmount();
  });

  test("modal={false} leaves the page usable on desktop and is a modal sheet on phones", async () => {
    const outside = document.body.appendChild(document.createElement("button"));
    const closed = [];
    const app = await mount(drawer({ modal: false, onOpenChange: (open) => closed.push(open) }));
    const internalBackdrop = () => document.querySelectorAll('[role="presentation"]').filter((n) => !n.hasAttribute("data-slot"));
    assert.ok(classes(slot("dialog-overlay")).includes("md:hidden"));
    assert.equal(internalBackdrop().length, 1, "modal on a phone");
    await setDesktop(true);
    assert.equal(internalBackdrop().length, 0, "not modal on desktop");
    await fire(outside, "pointerdown", { pointerType: "mouse" });
    await fire(outside, "mousedown");
    await fire(outside, "click");
    assert.deepEqual(closed, []);
    assert.ok(slot("dialog-content"));
    await app.unmount();
    outside.remove();
  });

  test("modal={false} on another layout goes to Base UI as it is", async () => {
    const app = await mount(h(dialog.Dialog, { defaultOpen: true, modal: false }, h(dialog.DialogContent, null, "x")));
    assert.equal(document.querySelectorAll('[role="presentation"]').length, 1, "the overlay only");
    assert.doesNotMatch(slot("dialog-overlay").getAttribute("class"), /md:hidden/);
    await app.unmount();
  });

  test("the footer sits at the bottom, also in a form; the handle is for phones", async () => {
    const app = await mount(drawer({}, {}, h("form", null, h(dialog.DialogBody, null, "x"), h(dialog.DialogFooter, null, "y"))));
    assert.ok(classes(slot("dialog-footer")).includes("md:mt-auto"));
    assert.ok(classes(slot("dialog-handle")).includes("md:hidden"));
    assert.equal(slot("dialog-content").getAttribute("data-side"), "right");
    const css = await rules(slot("dialog-content").getAttribute("class"));
    for (const [end, body] of [[">*:has(>[data-slot=dialog-footer])", "flex-grow: 1"], [">*:has(>[data-slot=dialog-body])", "min-height: 0px"]]) {
      assert.ok(css.some(([selector, declarations]) => selector.endsWith(end) && declarations.includes(body)), `${end} ${body}`);
    }
    await app.unmount();
  });
});

describe("stepper", () => {
  const names = { account: "Account", shop: "Shop details", shipping: "Shipping", review: "Review" };
  const S = (name, props, ...children) => h(stepper[name], props, ...children);
  const list = (own = {}, props = {}) =>
    S("StepperList", props, Object.entries(names).map(([value, title]) =>
      S("StepperItem", { key: value, value, ...own[value] },
        S("StepperTitle", null, title), S("StepperDescription", null, own[value]?.hint ?? `About ${title}`))));
  const actions = (next = {}) => S("StepperActions", null, S("StepperBack"), S("StepperNext", next));
  const panels = (fields = {}) => Object.keys(names).map((value) => S("StepperPanel", { key: value, value }, fields[value] ?? `Panel ${value}`));
  const text = (name) => slot(name)?.textContent;
  const click = (node) => fire(node, "click");

  test("the status comes from the place, or from the step itself", () => {
    const { stepperStatus } = stepper;
    assert.deepEqual([0, 1, 2].map((i) => stepperStatus(i, 1)), ["done", "current", "upcoming"]);
    assert.equal(stepperStatus(1, 1, "error"), "error");
  });

  test("which steps can be pressed", () => {
    const can = (options, step = {}) => [0, 1, 2].map((i) => stepper.canGoToStep(step, i, 1, options));
    assert.deepEqual(can({ interactive: true, linear: true }), [true, false, false]);
    assert.deepEqual(can({ interactive: true, linear: false }), [true, false, true]);
    assert.deepEqual(can({ interactive: false, linear: false }), [false, false, false]);
    assert.deepEqual(can({ interactive: true, linear: false }, { disabled: true }), [false, false, false]);
    assert.deepEqual(can({ interactive: true, linear: true }, { status: "done" }), [true, false, true]);
  });

  test("server HTML: a labelled nav, an ordered list, the current step and the phone form", () => {
    const out = renderToStaticMarkup(S("Stepper", { value: "shop" }, h("section", null, list({}, { "aria-label": "Open a shop" })), panels()));
    assert.match(out, /<nav[^>]*aria-label="Open a shop"/);
    assert.match(out, /<ol[^>]*data-slot="stepper-steps"/);
    assert.equal(out.match(/aria-current="step"/g).length, 1);
    assert.match(out, /data-status="current"[^>]*aria-current="step"/);
    assert.match(out, /Done: <\/span>.*?Account/);
    assert.match(out, /Upcoming: <\/span>.*?Shipping/);
    assert.match(out, /Step 2 of 4/);
    assert.match(out, /Next: Shipping/);
    assert.match(out, /aria-valuenow="50"/);
    // Only the current panel, named by its step's title
    assert.match(out, /Panel shop/);
    assert.doesNotMatch(out, /Panel account/);
    const id = out.match(/role="group"[^>]*aria-labelledby="([^"]+)"/)[1];
    assert.match(out, new RegExp(`id="${id}"[^>]*>Shop details<`));
    // No onValueChange: nothing to press
    assert.doesNotMatch(out, /<button/);
  });

  test("an error step says so in words, on phones too", () => {
    const out = renderToStaticMarkup(S("Stepper", { value: "shop" }, list({ shop: { status: "error", hint: "2 fields to fix" } })));
    assert.match(out, /Error: <\/span>.*?Shop details/);
    assert.match(out, /Step 2 of 4, 2 fields to fix/);
  });

  test("the last step done finishes it", () => {
    const out = renderToStaticMarkup(S("Stepper", { value: "review" }, list({ review: { status: "done" } })));
    assert.equal(out.match(/data-status="done"/g).length, 4);
    assert.doesNotMatch(out, /aria-current/);
    assert.match(out, /aria-valuenow="100"/);
    assert.doesNotMatch(out, /Next:/);
  });

  test("the row needs a wide screen and a wide container", async () => {
    const out = renderToStaticMarkup(S("Stepper", { value: "shop" }, list()));
    const css = await rules(out.match(/data-slot="stepper-steps" class="([^"]+)"/)[1].replace(/&gt;/g, ">"));
    assert.deepEqual(css.map(([, body]) => body), ["display: none", "display: flex"]);
    assert.match(css[1][2], /min-width: 768px/);
    assert.match(css[1][2], /@container \(min-width:\s*36rem\)/);
  });

  test("a list inside your own component still reports its steps", async () => {
    const Own = () => list();
    const app = await mount(S("Stepper", { value: "shop" }, h(Own)));
    assert.match(text("stepper-summary"), /Step 2 of 4/);
    await app.unmount();
  });

  test("Back and Next move, skip disabled steps and focus the new panel", async () => {
    const seen = [];
    const app = await mount(S("Stepper", { defaultValue: "account", onValueChange: (v) => seen.push(v) }, list({ shop: { disabled: true } }), panels(), actions()));
    const button = (name) => document.querySelectorAll("button").find((b) => b.textContent === name);
    assert.ok(!button("Back"), "no Back on the first step");
    await click(button("Next"));
    assert.equal(text("stepper-panel"), "Panel shipping");
    assert.ok(document.activeElement === slot("stepper-panel"));
    await click(button("Back"));
    assert.equal(text("stepper-panel"), "Panel account");
    assert.deepEqual(seen, ["shipping", "account"]);
    await app.unmount();
  });

  test("focus goes to the heading of the new step", async () => {
    const app = await mount(S("Stepper", { defaultValue: "account" }, list(), panels({ shop: h("h2", null, "Shop") }), actions()));
    await click(document.querySelectorAll("button").find((b) => b.textContent === "Next"));
    assert.ok(document.activeElement === document.querySelector("h2"));
    await app.unmount();
  });

  test("Next with a mistake stays and focuses the first wrong field, once", async () => {
    let render;
    const Form = () => {
      const [wrong, setWrong] = React.useState(false);
      render = setWrong;
      return S("Stepper", { defaultValue: "shop" }, list(),
        panels({ shop: h("div", null, h("input", { id: "ok" }), h("input", { id: "bad", "aria-invalid": wrong })) }),
        actions({ onClick: (event) => { setWrong(true); event.preventDefault(); } }));
    };
    const app = await mount(h(Form));
    await click(document.querySelectorAll("button").find((b) => b.textContent === "Next"));
    assert.ok(document.getElementById("ok"), "still on the step");
    assert.equal(document.activeElement.id, "bad");
    // Later renders leave focus alone
    document.getElementById("ok").focus();
    await React.act(async () => render(false));
    await React.act(async () => render(true));
    assert.equal(document.activeElement.id, "ok");
    await app.unmount();
  });

  test("a submit button leaves the step to the form; the last step completes", async () => {
    const seen = [];
    const element = (value, next, props) => S("Stepper", { value, onValueChange: (v) => seen.push(v), ...props }, list(), actions(next));
    let app = await mount(element("shop", { type: "submit" }));
    await click(document.querySelectorAll("button").find((b) => b.textContent === "Next"));
    assert.deepEqual(seen, []);
    await app.unmount();
    app = await mount(element("review", {}, { onComplete: () => seen.push("complete") }));
    await click(document.querySelectorAll("button").find((b) => b.textContent === "Finish"));
    assert.deepEqual(seen, ["complete"]);
    await app.unmount();
  });

  test("the title opens a sheet with every step; a pick goes there and focuses it", async () => {
    const app = await mount(S("Stepper", { defaultValue: "shop" }, list(), panels()));
    await click(slot("stepper-trigger"));
    const rows = slots("stepper-sheet-item");
    assert.deepEqual(rows.map((row) => row.textContent), [
      "AccountDone", "2Shop detailsYou are here", "3ShippingOpens after step 2", "4ReviewOpens after step 3",
    ]);
    assert.deepEqual(rows.map((row) => row.querySelectorAll("button").length), [1, 0, 0, 0]);
    assert.equal(rows[1].getAttribute("aria-current"), "step");
    await click(rows[0].querySelector("button"));
    assert.ok(!slot("dialog-content"));
    assert.equal(text("stepper-panel"), "Panel account");
    assert.ok(document.activeElement === slot("stepper-panel"));
    // On the first step there is nowhere to go, so the title is plain text
    assert.ok(!slot("stepper-trigger"));
    await app.unmount();
  });

  test("the sheet closes with its animation, also when the first step is picked", async () => {
    const app = await mount(S("Stepper", { defaultValue: "shipping" }, list(), panels()));
    await click(slot("stepper-trigger"));
    const { getAnimations } = HTMLElement.prototype;
    let finish;
    const finished = new Promise((resolve) => (finish = resolve));
    HTMLElement.prototype.getAnimations = function () {
      return this.getAttribute("data-slot") === "dialog-content" ? [{ finished, playState: "running", pending: false }] : [];
    };
    try {
      await click(slots("stepper-sheet-item")[0].querySelector("button"));
      assert.ok(slot("dialog-content")?.hasAttribute("data-closed"));
    } finally {
      HTMLElement.prototype.getAnimations = getAnimations;
      finish();
      await app.unmount();
    }
  });

  test("Next is a new button when its type changes, so the press that shows the last step can't send the form", async () => {
    const element = (value) => S("Stepper", { value }, list(), actions({ type: value === "review" ? "submit" : "button" }));
    const app = await mount(element("shipping"));
    const next = document.querySelectorAll("button").find((b) => b.textContent === "Next");
    await app.render(element("review"));
    assert.ok(!next.isConnected);
    await app.unmount();
  });

  test("keepMounted hides a panel, whatever its display class", () => {
    const out = renderToString(S("Stepper", { value: "shop" }, list(), S("StepperPanel", { value: "account", keepMounted: true, className: "grid" }, "A")));
    assert.match(out, /hidden=""[^>]*data-slot="stepper-panel"[^>]*!hidden/);
  });

  test("labels replace every built-in word", () => {
    const labels = {
      steps: "Langkah", step: (n, t) => `Langkah ${n} dari ${t}`, upNext: (title) => ["Lalu: ", title], allSteps: "Semua",
      done: "Selesai", current: "Sekarang", upcoming: "Nanti", back: "Kembali", next: "Lanjut",
    };
    const out = renderToStaticMarkup(S("Stepper", { defaultValue: "shop", labels }, list(), actions()));
    assert.match(out, /aria-label="Langkah"/);
    assert.match(out, /Langkah 2 dari 4/);
    assert.match(out, /Kembali/);
    assert.match(out, /Lanjut/);
    assert.doesNotMatch(out, /Step|Next|Back|Done|Current|Upcoming|All steps/);
  });

  test("the phone bar is fixed above the keyboard and leaves room at the end", async () => {
    const out = renderToStaticMarkup(S("Stepper", { defaultValue: "shop" }, list(), actions()));
    assert.match(out, /data-slot="stepper-actions-spacer"/);
    assert.match(out, /max-md:fixed[^"]*--orbit-keyboard-inset/);
    const still = renderToStaticMarkup(S("Stepper", { defaultValue: "shop" }, list(), S("StepperActions", { position: "static" })));
    assert.doesNotMatch(still, /max-md:fixed|spacer/);
  });
});
