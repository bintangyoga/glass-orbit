// Tests for RangeCalendar, DateRangePicker and MonthPicker. There is no jsdom in this repo,
// so the behaviour tests run react-dom on the small stand-in DOM below (as in t2-pickers).
import { after, afterEach, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import * as React from "react";
import { renderToString } from "react-dom/server";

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
const { createRoot, hydrateRoot } = await import("react-dom/client");
let server;
let range, monthPicker, calendar, field;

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
/** Puts server HTML in the page and hydrates it. Returns what React complained about. */
async function hydrate(element, html) {
  const container = document.body.appendChild(document.createElement("div"));
  const text = (s) => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  let at = container;
  for (const [token, comment, close, tag, attrs, self] of html.matchAll(/<!--(.*?)-->|<(\/?)(\w+)([^>]*?)(\/?)>|[^<]+/g)) {
    if (comment !== undefined) at.appendChild(document.createComment(comment));
    else if (!tag) at.appendChild(document.createTextNode(text(token)));
    else if (close) at = at.parentNode;
    else {
      const ns = tag === "svg" ? "http://www.w3.org/2000/svg" : at.namespaceURI;
      const el = at.appendChild(ns === HTML ? document.createElement(tag) : document.createElementNS(ns, tag));
      for (const [, name, value] of attrs.matchAll(/([\w-]+)="([^"]*)"/g)) el.setAttribute(name, text(value));
      if (!self) at = el;
    }
  }
  const problems = [];
  const { error } = console;
  console.error = (...args) => problems.push(args.join(" "));
  let app;
  try {
    await React.act(async () => {
      app = hydrateRoot(container, element, { onRecoverableError: (e) => problems.push(`${e.message} ${e.cause?.message ?? ""}`) });
    });
    await settle();
  } finally {
    console.error = error;
  }
  const unmount = async () => {
    mounted.delete(unmount);
    await React.act(async () => app.unmount());
    container.remove();
  };
  mounted.add(unmount);
  return problems;
}
const slot = (name, from = document) => from.querySelector(`[data-slot="${name}"]`);
const fire = async (node, type, extra) => {
  await React.act(async () => void node.dispatchEvent(fakeEvent(type, extra)));
  await settle();
};
/** Accessible name from aria-labelledby / aria-label, as text. */
const nameOf = (node, chasing = false) => {
  const ids = !chasing && node.getAttribute("aria-labelledby");
  if (ids) return ids.split(" ").map((id) => nameOf(document.getElementById(id), true)).join(" ");
  return node.getAttribute("aria-label") ?? node.labels[0]?.textContent ?? node.textContent;
};
const day = (y, m, d) => new Date(y, m - 1, d);
const press = (key) => fire(document.activeElement, "keydown", { key });
const dayButton = (key) => document.querySelector(`[data-day="${key}"]`);
const monthButton = (key) => document.querySelector(`[data-month="${key}"]`);
const captions = () => document.querySelectorAll('[data-slot="calendar-caption"]').map((n) => n.textContent);
const keyOf = (d) => d && calendar.toKey(d);
const keysOf = (r) => [keyOf(r.from), keyOf(r.to)];

before(async () => {
  server = await createServer({
    root,
    configFile: path.join(root, "vite.config.ts"),
    logLevel: "error",
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  [range, monthPicker, calendar, field] = await Promise.all(
    ["date-range-picker", "month-picker", "calendar", "field"].map((name) => server.ssrLoadModule(`@registry/${name}`))
  );
});
after(() => server?.close());
afterEach(async () => {
  desktop = false;
  for (const unmount of mounted) await unmount();
});

describe("range helpers", () => {
  const r = (from, to) => ({ from, to });

  test("a press sets the start, then the end, then begins again; before the start it moves the start", () => {
    const { pickRangeDay } = calendar;
    let now = pickRangeDay(r(null, null), day(2026, 12, 8));
    assert.deepEqual(keysOf(now), ["2026-12-08", null]);
    now = pickRangeDay(now, day(2026, 12, 5));
    assert.deepEqual(keysOf(now), ["2026-12-05", null]);
    now = pickRangeDay(now, day(2026, 12, 9));
    assert.deepEqual(keysOf(now), ["2026-12-05", "2026-12-09"]);
    now = pickRangeDay(now, day(2026, 12, 7));
    assert.deepEqual(keysOf(now), ["2026-12-07", null]);
    assert.deepEqual(keysOf(pickRangeDay(now, day(2026, 12, 7))), ["2026-12-07", "2026-12-07"]);
  });

  test("a range can't cross a disabled day, min or max, and keeps to its length", () => {
    const { isRangeAllowed, canPickRangeDay } = calendar;
    const rules = { disabled: (d) => keyOf(d) === "2026-12-21", min: day(2026, 12, 7), max: day(2026, 12, 28) };
    assert.equal(isRangeAllowed(r(day(2026, 12, 9), day(2026, 12, 20)), rules), true);
    assert.equal(isRangeAllowed(r(day(2026, 12, 9), day(2026, 12, 22)), rules), false);
    assert.equal(isRangeAllowed(r(day(2026, 12, 6), day(2026, 12, 8)), rules), false);
    assert.equal(isRangeAllowed(r(day(2026, 12, 25), day(2026, 12, 29)), rules), false);
    assert.equal(isRangeAllowed(r(day(2026, 12, 9), null), rules), false);
    const picking = r(day(2026, 12, 9), null);
    assert.equal(canPickRangeDay(day(2026, 12, 20), picking, rules), true);
    assert.equal(canPickRangeDay(day(2026, 12, 22), picking, rules), false);
    assert.equal(canPickRangeDay(day(2026, 12, 7), picking, rules), true);
    const length = { minDays: 3, maxDays: 5, max: day(2026, 12, 28) };
    for (const [d, ok] of [[9, false], [10, false], [11, true], [13, true], [14, false]]) {
      assert.equal(canPickRangeDay(day(2026, 12, d), picking, length), ok, String(d));
    }
    // A start with no room for the shortest range is off.
    assert.equal(canPickRangeDay(day(2026, 12, 26), r(null, null), length), true);
    assert.equal(canPickRangeDay(day(2026, 12, 27), r(null, null), length), false);
  });

  test("days are counted across a clock change, and ranges are put in order", () => {
    assert.equal(calendar.countDays(day(2026, 3, 1), day(2026, 4, 1)), 32);
    assert.equal(calendar.countDays(day(2026, 11, 18), day(2026, 12, 9)), 22);
    assert.deepEqual(keysOf(calendar.normalizeRange(r(day(2026, 5, 9), day(2026, 5, 2)))), ["2026-05-02", "2026-05-09"]);
    assert.deepEqual(keysOf(calendar.normalizeRange(r(null, day(2026, 5, 2)))), [null, null]);
  });

  test("the first month: the end with one month, the start with two, no month past max", () => {
    const at = (...args) => keyOf(calendar.firstMonthFor(...args));
    const today = day(2026, 12, 16);
    const across = r(day(2026, 11, 18), day(2026, 12, 9));
    assert.equal(at(across, 1, {}, today), "2026-12-01");
    assert.equal(at(across, 2, {}, today), "2026-11-01");
    const none = r(null, null);
    assert.equal(at(none, 2, {}, today), "2026-12-01");
    assert.equal(at(none, 2, { max: today }, today), "2026-11-01");
    assert.equal(at(none, 2, { max: today, min: day(2026, 12, 3) }, today), "2026-12-01");
    assert.equal(at(none, 1, { min: day(2027, 3, 3) }, today), "2027-03-01");
    assert.equal(at(r(day(2026, 1, 5), day(2026, 12, 9)), 2, { max: today }, today), "2026-01-01");
  });
});

describe("range calendar", () => {
  const cal = (props) => h(calendar.RangeCalendar, { locale: "en-GB", ...props });
  const bands = () =>
    document.querySelectorAll('[data-slot="range-calendar-band"]').map((n) => ({
      key: n.parentNode.querySelector("[data-day]").getAttribute("data-day").slice(5),
      cls: n.getAttribute("class"),
      preview: n.hasAttribute("data-preview"),
    }));

  test("draws the ends, the band and the words for a range over two months", () => {
    const out = renderToString(cal({ value: { from: day(2026, 11, 18), to: day(2026, 12, 9) }, numberOfMonths: 2 }));
    assert.match(out, /November 2026.*December 2026/s);
    assert.match(out, /aria-label="Wednesday,? 18 November 2026, start of range"/);
    assert.match(out, /aria-label="Wednesday,? 9 December 2026, end of range"/);
    assert.equal(out.match(/aria-selected="true"/g).length, 22);
    // No day twice.
    const days = out.match(/data-day="[^"]+"/g);
    assert.equal(new Set(days).size, 61);
    assert.equal(days.length, 61);
    assert.equal(out.match(/tabindex="0"/gi).length, 1);
  });

  test("the band is round at the week's edge and flat at the month's", async () => {
    await mount(cal({ value: { from: day(2026, 11, 18), to: day(2026, 12, 9) }, numberOfMonths: 2 }));
    const at = (key) => bands().find((b) => b.key === key)?.cls ?? "";
    assert.match(at("11-18"), /left-1\/2/);
    assert.match(at("11-22"), /rounded-r-full/);
    assert.match(at("11-23"), /rounded-l-full/);
    assert.match(at("11-30"), /rounded-l-full/);
    assert.doesNotMatch(at("11-30"), /rounded-r-full/);
    assert.doesNotMatch(at("12-01"), /rounded/);
    assert.match(at("12-09"), /right-1\/2/);
  });

  test("a one-day range is a circle without a band", () => {
    const one = day(2026, 12, 16);
    const out = renderToString(cal({ value: { from: one, to: one } }));
    assert.match(out, /start and end of range/);
    assert.doesNotMatch(out, /range-calendar-band/);
  });

  test("shows a preview up to the pointer or focus, until the end is picked", async () => {
    const picked = [];
    const off = (d) => keyOf(d) === "2026-12-21";
    await mount(cal({ defaultMonth: day(2026, 12, 1), disabled: off, onValueChange: (r) => picked.push(keysOf(r)) }));
    await fire(dayButton("2026-12-09"), "click");
    assert.deepEqual(bands(), []);
    await fire(dayButton("2026-12-18"), "pointerover", { relatedTarget: null });
    assert.equal(bands().length, 10);
    assert.ok(bands().every((b) => b.preview));
    assert.equal(dayButton("2026-12-18").hasAttribute("data-preview"), true);
    assert.equal(dayButton("2026-12-10").parentNode.getAttribute("aria-selected"), null);
    // Past the disabled day: nothing to preview, nothing to pick.
    await fire(dayButton("2026-12-18"), "pointerout", { relatedTarget: dayButton("2026-12-23") });
    assert.deepEqual(bands(), []);
    assert.equal(dayButton("2026-12-23").getAttribute("aria-disabled"), "true");
    assert.equal(dayButton("2026-12-23").hasAttribute("data-disabled"), true);
    await fire(dayButton("2026-12-23"), "click");
    await fire(dayButton("2026-12-18"), "click");
    assert.deepEqual(picked, [["2026-12-09", null], ["2026-12-09", "2026-12-18"]]);
    assert.ok(bands().length === 10 && bands().every((b) => !b.preview));
    // With the range done, later days can start a new one again.
    assert.equal(dayButton("2026-12-23").getAttribute("aria-disabled"), null);
  });

  test("the keyboard walks from one month into the next and stops at max", async () => {
    await mount(cal({ defaultMonth: day(2026, 11, 1), numberOfMonths: 2, max: day(2027, 1, 2) }));
    await React.act(async () => dayButton("2026-11-01").focus());
    const at = async (key, extra) => {
      await fire(document.activeElement, "keydown", { key, ...extra });
      return document.activeElement.getAttribute("data-day");
    };
    assert.equal(await at("PageDown"), "2026-12-01");
    assert.deepEqual(captions(), ["November 2026", "December 2026"]);
    assert.equal(await at("ArrowLeft"), "2026-11-30");
    assert.equal(await at("End"), "2026-12-06");
    assert.equal(await at("ArrowDown"), "2026-12-13");
    assert.equal(await at("PageDown"), "2027-01-02");
    assert.deepEqual(captions(), ["December 2026", "January 2027"]);
    assert.equal(await at("PageUp", { shiftKey: true }), "2026-01-02");
    assert.deepEqual(captions(), ["January 2026", "February 2026"]);
  });

  test("the month buttons keep focus when the months change", async () => {
    for (const numberOfMonths of [1, 2]) {
      const app = await mount(cal({ defaultMonth: day(2026, 11, 1), numberOfMonths }));
      const next = document.querySelector('[aria-label="Next month"]');
      await fire(next, "click");
      assert.equal(captions()[0], "December 2026");
      assert.equal(document.querySelector('[aria-label="Next month"]'), next);
      await app.unmount();
    }
  });

  test("follows a range from outside, but not its own presses", async () => {
    const seen = [];
    const at = (value) => cal({ value, onMonthChange: (m) => seen.push(keyOf(m)) });
    const app = await mount(at({ from: day(2026, 1, 5), to: null }));
    await fire(document.querySelector('[aria-label="Next month"]'), "click");
    assert.deepEqual(captions(), ["February 2026"]);
    await app.render(at({ from: day(2026, 1, 5), to: day(2026, 8, 9) }));
    assert.deepEqual(captions(), ["August 2026"]);
    assert.deepEqual(seen, ["2026-02-01", "2026-08-01"]);
    await app.unmount();
    await mount(cal({ defaultValue: { from: day(2026, 1, 5), to: null } }));
    await fire(document.querySelector('[aria-label="Next month"]'), "click");
    await fire(dayButton("2026-02-03"), "click");
    assert.deepEqual(captions(), ["February 2026"]);
  });

  test("a start in the second month leaves the months where they are", async () => {
    const now = new Date();
    await mount(cal({ numberOfMonths: 2 }));
    const before = captions();
    const button = dayButton(keyOf(new Date(now.getFullYear(), now.getMonth() + 1, 10)));
    await fire(button, "click");
    assert.deepEqual(captions(), before);
    assert.ok(button.isConnected);
  });

  test("month names are Gregorian, as the grid is, also where another calendar is usual", () => {
    const options = { month: "long", year: "numeric", timeZone: "UTC" };
    const october = new Date(Date.UTC(2026, 9, 15));
    const gregorian = new Intl.DateTimeFormat("fa-IR", { ...options, calendar: "gregory" }).format(october);
    assert.equal(calendar.dateFormat("fa-IR", options).format(october), gregorian);
    assert.equal(calendar.dateFormat("th-TH", options).resolvedOptions().calendar, "buddhist");
  });

  test("server HTML from another month hydrates without a mismatch", async () => {
    const RealDate = Date;
    const element = h(calendar.RangeCalendar, { numberOfMonths: 2 });
    globalThis.Date = class extends RealDate {
      constructor(...args) { super(...(args.length ? args : [2031, 6, 31])); }
    };
    const july = renderToString(element);
    globalThis.Date = RealDate;
    assert.match(july, /invisible/);
    assert.deepEqual(await hydrate(element, july), []);
    assert.equal(captions()[0], new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(new Date()));
  });
});

describe("date range picker", () => {
  const value = () => ({ from: day(2026, 11, 18), to: day(2026, 12, 9) });
  const picker = (props, trigger, ...children) =>
    h(range.DateRangePicker, { locale: "en-GB", ...props }, h(range.DateRangePickerTrigger, trigger), ...children);
  const panel = (props, { content, calendar: cal, presets = [], footer } = {}) =>
    picker({ defaultOpen: true, ...props }, { "aria-label": "Period" },
      h(range.DateRangePickerContent, { title: "Reporting period", ...content },
        h(range.DateRangePickerPresets, null, presets.map(([name, r]) => h(range.DateRangePickerPreset, { key: name, range: r }, name))),
        h(range.DateRangePickerCalendar, cal),
        h(range.DateRangePickerFooter, footer)));
  const trigger = () => slot("date-range-picker-trigger");
  const apply = () => slot("date-range-picker-apply");
  const summaries = () => document.querySelectorAll('[data-slot="date-range-picker-summary"]').map((n) => n.textContent);

  test("shows the range, one day, an open range or the placeholder", () => {
    const text = (v, props) => renderToString(picker({ value: v, ...props }, {}));
    assert.match(text(value()), /18 Nov – 9 Dec 2026/);
    assert.match(text({ from: day(2026, 12, 16), to: day(2026, 12, 16) }), />16 Dec 2026</);
    assert.match(text({ from: day(2026, 11, 18), to: null }), /18 Nov 2026 – …/);
    assert.match(text(null), /data-placeholder=""[^>]*>Pick a period/);
    assert.match(text(value(), { locale: "id-ID" }), /18 Nov – 9 Des 2026/);
  });

  test("name posts from and to in two hidden inputs, also in server HTML; nothing while disabled", async () => {
    const out = renderToString(picker({ name: "leave", value: value() }, {}));
    assert.match(out, /<input type="hidden" name="leave\.from" value="2026-11-18"\/>/);
    assert.match(out, /<input type="hidden" name="leave\.to" value="2026-12-09"\/>/);
    for (const element of [
      picker({ name: "leave", value: value(), disabled: true }, {}),
      picker({ name: "leave", value: value() }, { disabled: true }),
      h(field.Field, { disabled: true }, picker({ name: "leave", value: value() }, {})),
    ]) {
      const app = await mount(element);
      assert.equal(document.querySelector('input[name="leave.from"]').disabled, true);
      assert.equal(document.querySelector('input[name="leave.to"]').disabled, true);
      assert.equal(trigger().disabled, true);
      await app.unmount();
    }
  });

  test("takes label, hint, invalid and required from the Field", async () => {
    const at = (v) => h(field.Field, { invalid: true }, h(field.FieldLabel, null, "Leave"),
      picker({ name: "leave", required: true, value: v }, {}), h(field.FieldDescription, null, "Hint"));
    const app = await mount(at(value()));
    assert.equal(nameOf(trigger()), "Leave 18 Nov – 9 Dec 2026");
    assert.equal(trigger().getAttribute("aria-invalid"), "true");
    assert.equal(document.getElementById(trigger().getAttribute("aria-describedby")).textContent, "Hint");
    const check = document.querySelectorAll("input").find((n) => n.required);
    assert.equal(check.name, "");
    assert.equal(check.validity.valid, true);
    await app.render(at({ from: day(2026, 11, 18), to: null }));
    assert.equal(check.validity.valueMissing, true);
    await React.act(async () => check.focus());
    assert.equal(document.activeElement, trigger());
  });

  test("hydrates in a browser with another language, then shows the range in it", async () => {
    const element = h(range.DateRangePicker, { value: value() }, h(range.DateRangePickerTrigger));
    const html = renderToString(element);
    const Real = Intl.DateTimeFormat;
    Intl.DateTimeFormat = class extends Real {
      constructor(locale, options) { super(locale ?? "id-ID", options); }
    };
    try {
      assert.deepEqual(await hydrate(element, html), []);
      assert.equal(trigger().textContent, "18 Nov – 9 Des 2026");
    } finally {
      Intl.DateTimeFormat = Real;
    }
  });

  test("keeps a draft until Apply, and Cancel drops it", async () => {
    const saved = [];
    const opens = [];
    await mount(panel({ defaultValue: value(), onValueChange: (r) => saved.push(keysOf(r)), onOpenChange: (o) => opens.push(o) }));
    assert.deepEqual(captions(), ["December 2026"]);
    assert.deepEqual(summaries(), ["18 Nov – 9 Dec 2026 · 22 days", "18 Nov – 9 Dec 2026  22 days"]);
    await fire(dayButton("2026-12-14"), "click");
    assert.equal(apply().disabled, true);
    assert.equal(summaries()[0], "14 Dec – pick an end date");
    assert.equal(trigger().textContent, "14 Dec 2026 – …");
    await fire(slot("date-range-picker-cancel"), "click");
    assert.equal(trigger().textContent, "18 Nov – 9 Dec 2026");
    assert.deepEqual([saved, opens], [[], [false]]);

    await fire(trigger(), "click");
    assert.equal(summaries()[0], "18 Nov – 9 Dec 2026 · 22 days");
    await fire(dayButton("2026-12-14"), "click");
    await fire(dayButton("2026-12-12"), "click");
    await fire(dayButton("2026-12-12"), "click");
    assert.equal(summaries()[0], "12 Dec 2026 · 1 day");
    assert.equal(apply().disabled, false);
    await fire(apply(), "click");
    assert.deepEqual([saved, opens], [[["2026-12-12", "2026-12-12"]], [false, true, false]]);
    assert.equal(trigger().textContent, "12 Dec 2026");
  });

  test("a controlled `open` also starts from the saved range", async () => {
    const at = (open) => panel({ value: value(), open });
    const app = await mount(at(true));
    await fire(dayButton("2026-12-14"), "click");
    await app.render(at(false));
    await app.render(at(true));
    assert.equal(summaries()[0], "18 Nov – 9 Dec 2026 · 22 days");
  });

  test("a quick pick marks a range, moves the calendar and is off when it breaks a limit", async () => {
    const saved = [];
    const presets = [
      ["March", { from: day(2026, 3, 2), to: day(2026, 3, 8) }],
      ["Too late", { from: day(2026, 12, 20), to: day(2026, 12, 26) }],
      ["Too long", { from: day(2026, 3, 2), to: day(2026, 6, 8) }],
    ];
    const inline = () => false; // a new function on every render must not loop
    await mount(panel({ defaultValue: value(), onValueChange: (r) => saved.push(keysOf(r)) },
      { presets, calendar: { max: day(2026, 12, 22), maxDays: 30, disabled: (d) => inline(d) } }));
    const [march, late, long] = document.querySelectorAll('[data-slot="date-range-picker-preset"]');
    assert.deepEqual([march.disabled, late.disabled, long.disabled], [false, true, true]);
    await fire(march, "click");
    assert.equal(march.getAttribute("aria-pressed"), "true");
    assert.deepEqual(captions(), ["March 2026"]);
    assert.deepEqual(saved, []);
    await fire(apply(), "click");
    assert.deepEqual(saved, [["2026-03-02", "2026-03-08"]]);
  });

  test("an inline `disabled` in a component of your own that reads the draft settles", async () => {
    let renders = 0;
    const Days = () => {
      range.useDateRangePicker();
      renders += 1;
      if (renders > 50) throw new Error("renders forever");
      return h(range.DateRangePickerCalendar, { disabled: (date) => date.getDay() === 0 });
    };
    await mount(picker({ defaultOpen: true }, { "aria-label": "Period" }, h(range.DateRangePickerContent, { title: "Period" }, h(Days))));
    assert.ok(renders < 10, `${renders} renders`);
  });

  test("Apply is off for a saved range outside the limits", async () => {
    await mount(panel({ value: value() }, { calendar: { maxDays: 14 } }));
    assert.equal(apply().disabled, true);
  });

  test("two months from 768px up, one in a sheet", async () => {
    desktop = true;
    let app = await mount(panel({ value: value() }));
    assert.deepEqual(captions(), ["November 2026", "December 2026"]);
    await app.unmount();
    app = await mount(panel({ value: value() }, { content: { layout: "sheet" } }));
    assert.deepEqual(captions(), ["December 2026"]);
    await app.unmount();
  });

  test("the panel is named by its title, or by the trigger", async () => {
    for (const [content, name] of [[{}, "Reporting period"], [{ title: undefined }, "Period"], [{ title: undefined, "aria-label": "Mine" }, "Mine"]]) {
      const app = await mount(panel({}, { content }));
      assert.equal(nameOf(slot("date-range-picker-content")), name);
      await app.unmount();
    }
  });

  test("labels replaces the built-in words, glass={false} is solid", async () => {
    const app = await mount(panel({ glass: false, labels: { pickStart: "Mulai", pickEnd: (s) => `${s}, lalu akhir`, days: (n) => `${n} hari` } },
      { calendar: { defaultMonth: day(2026, 12, 1), labels: { rangeStart: "awal" } }, footer: { applyLabel: "Terapkan", cancelLabel: "Batal" } }));
    assert.equal(summaries()[0], "Mulai");
    await fire(dayButton("2026-12-08"), "click");
    assert.equal(summaries()[0], "8 Dec, lalu akhir");
    assert.match(dayButton("2026-12-08").getAttribute("aria-label"), /, awal$/);
    await fire(dayButton("2026-12-09"), "click");
    assert.equal(summaries()[0], "8 – 9 Dec 2026 · 2 hari");
    assert.equal(apply().textContent, "Terapkan");
    assert.equal(slot("date-range-picker-cancel").textContent, "Batal");
    assert.doesNotMatch(trigger().getAttribute("class"), /backdrop-blur/);
    assert.doesNotMatch(slot("date-range-picker-content").getAttribute("class"), /backdrop-blur/);
    await app.unmount();
  });
});

describe("month picker", () => {
  const { MonthGrid, MonthPicker, MonthPickerTrigger, MonthPickerContent, MonthPickerGrid, MonthPickerFooter } =
    new Proxy({}, { get: (_, name) => (props) => h(monthPicker[name], props) });
  const picker = (props, trigger, ...children) =>
    h(MonthPicker, { locale: "en-GB", ...props }, h(MonthPickerTrigger, trigger), ...children);
  const caption = () => slot("month-grid-caption").textContent;

  test("the grid reads full names, marks the value and the limits", () => {
    const out = renderToString(h(MonthGrid, {
      value: day(2026, 10, 20), min: day(2026, 4, 9), max: day(2026, 12, 2), locale: "en-GB", disabled: (m) => m.getMonth() === 6,
    }));
    assert.match(out, /role="grid" aria-label="2026"/);
    assert.match(out, /aria-label="October 2026"/);
    assert.equal(out.match(/role="gridcell"/g).length, 12);
    assert.equal(out.match(/role="row"/g).length, 4);
    assert.equal(out.match(/aria-selected="true"/g).length, 1);
    // January to March and July.
    assert.equal(out.match(/aria-disabled="true"/g).length, 6);
    assert.match(out, /aria-label="Previous year" aria-disabled="true"/);
    assert.match(out, /aria-label="Next year" aria-disabled="true"/);
    assert.equal(out.match(/tabindex="0"/gi).length, 1);
    assert.match(out, /data-month="2026-10"[^>]*tabindex="0"/i);
  });

  test("the keyboard moves by month, row and year, and stops at the limits", async () => {
    const at = async (key) => {
      await press(key);
      return document.activeElement.getAttribute("data-month");
    };
    for (desktop of [false, true]) {
      const app = await mount(h(MonthGrid, { defaultValue: day(2026, 10, 1), max: day(2027, 2, 1) }));
      await React.act(async () => monthButton("2026-10").focus());
      assert.equal(await at("ArrowUp"), desktop ? "2026-06" : "2026-07");
      assert.equal(await at("Home"), "2026-01");
      assert.equal(await at("ArrowLeft"), "2025-12");
      assert.equal(caption(), "2025");
      assert.equal(await at("PageDown"), "2026-12");
      assert.equal(await at("ArrowDown"), "2027-02");
      assert.equal(await at("End"), "2027-02");
      await app.unmount();
    }
  });

  test("the year buttons only change what is shown; a value from outside moves the year", async () => {
    const picked = [];
    const at = (value) => h(MonthGrid, { value, onValueChange: (m) => picked.push(keyOf(m)) });
    const app = await mount(at(day(2026, 10, 20)));
    await fire(document.querySelector('[aria-label="Next year"]'), "click");
    assert.equal(caption(), "2027");
    assert.deepEqual(picked, []);
    await fire(monthButton("2027-03"), "click");
    assert.deepEqual(picked, ["2027-03-01"]);
    await app.render(at(day(2024, 2, 29)));
    assert.equal(caption(), "2024");
  });

  test("server HTML from another year hydrates without a mismatch", async () => {
    const RealDate = Date;
    const element = h(MonthGrid, {});
    globalThis.Date = class extends RealDate {
      constructor(...args) { super(...(args.length ? args : [2031, 6, 31])); }
    };
    const html = renderToString(element);
    globalThis.Date = RealDate;
    assert.match(html, /invisible/);
    assert.deepEqual(await hydrate(element, html), []);
    assert.equal(caption(), String(new Date().getFullYear()));
  });

  test("the field shows the month, shorter when small, and posts YYYY-MM", () => {
    const value = day(2026, 10, 20);
    assert.match(renderToString(picker({ value }, {})), />October 2026</);
    assert.match(renderToString(picker({ value }, { size: "sm" })), />Oct 2026</);
    assert.match(renderToString(picker({}, { size: "sm" })), /data-placeholder=""[^>]*>Pick a month/);
    const out = renderToString(picker({ value, name: "bill" }, {}));
    assert.match(out, /<input type="hidden" name="bill" value="2026-10"\/>/);
    const off = renderToString(picker({ value, name: "bill", disabled: true }, {}));
    assert.match(off.match(/<input[^>]*name="bill"[^>]*>/)[0], /disabled=""/);
    assert.equal(out.match(/name="bill"/g).length, 1);
  });

  test("a press saves the 1st and closes; required and the Field work", async () => {
    const saved = [];
    await mount(h(field.Field, { invalid: true }, h(field.FieldLabel, null, "Billing month"),
      picker({ name: "bill", required: true, defaultOpen: true, onValueChange: (m) => saved.push(keyOf(m)) }, {},
        h(MonthPickerContent, { title: "Billing month" }, h(MonthPickerGrid, { defaultYear: 2026 })))));
    const trigger = slot("month-picker-trigger");
    assert.equal(trigger.getAttribute("aria-invalid"), "true");
    const check = document.querySelectorAll("input").find((n) => n.required);
    assert.equal(check.validity.valueMissing, true);
    assert.equal(check.name, "");
    await fire(monthButton("2026-05"), "click");
    assert.deepEqual(saved, ["2026-05-01"]);
    assert.equal(trigger.getAttribute("aria-expanded"), "false");
    assert.equal(nameOf(trigger), "Billing month May 2026");
    assert.equal(check.validity.valid, true);
    assert.equal(document.querySelector('input[name="bill"]').value, "2026-05");
  });

  test("with confirm a press only marks the month until Apply", async () => {
    const saved = [];
    await mount(picker({ confirm: true, defaultOpen: true, onValueChange: (m) => saved.push(keyOf(m)) }, { "aria-label": "Month" },
      h(MonthPickerContent, {}, h(MonthPickerGrid, { defaultYear: 2026 }), h(MonthPickerFooter, { applyLabel: "Simpan" }))));
    await fire(monthButton("2026-05"), "click");
    assert.equal(monthButton("2026-05").hasAttribute("data-selected"), true);
    assert.deepEqual(saved, []);
    await fire(slot("date-picker-apply"), "click");
    assert.deepEqual(saved, ["2026-05-01"]);
  });
});
