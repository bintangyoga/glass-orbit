// Tests for DatePicker, ColorPicker, Calendar and Popover. There is no jsdom in this
// repo, so the behaviour tests run react-dom on the small stand-in DOM below.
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
let date, color, calendar, popover, field;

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

before(async () => {
  server = await createServer({
    root,
    configFile: path.join(root, "vite.config.ts"),
    logLevel: "error",
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  [date, color, calendar, popover, field] = await Promise.all(
    ["date-picker", "color-picker", "calendar", "popover", "field"].map((name) => server.ssrLoadModule(`@registry/${name}`))
  );
});
after(() => server?.close());
afterEach(async () => {
  desktop = false;
  for (const unmount of mounted) await unmount();
});

describe("calendar", () => {
  const caption = () => slot("calendar-caption").textContent;

  test("shows the month of a value that changes from outside", async () => {
    const months = [];
    const at = (value) => h(calendar.Calendar, { value, locale: "en-US", onMonthChange: (m) => months.push(m.getMonth() + 1) });
    const app = await mount(at(day(2026, 1, 10)));
    assert.equal(caption(), "January 2026");
    await app.render(at(day(2026, 5, 20)));
    assert.equal(caption(), "May 2026");
    assert.deepEqual(months, [5]);
    assert.equal(document.querySelector('[tabindex="0"]').getAttribute("data-day"), "2026-05-20");
    // The same day in a new Date object leaves the month alone, and so does clearing.
    await fire(document.querySelector('[aria-label="Next month"]'), "click");
    await app.render(at(day(2026, 5, 20)));
    assert.equal(caption(), "June 2026");
    await app.render(at(null));
    assert.equal(caption(), "June 2026");
    await app.unmount();
  });

  test("server HTML from another month hydrates without a mismatch, then shows this month", async () => {
    const RealDate = Date;
    const element = h(calendar.Calendar, {});
    globalThis.Date = class extends RealDate {
      constructor(...args) { super(...(args.length ? args : [2031, 6, 31])); }
    };
    const july = renderToString(element);
    globalThis.Date = RealDate;
    assert.match(july, /invisible/);
    assert.deepEqual(await hydrate(element, july), []);
    assert.equal(caption(), new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(new Date()));
    assert.doesNotMatch(slot("calendar").getAttribute("class"), /invisible/);
  });

  test("a known month is in the server HTML", () => {
    const out = renderToString(h(calendar.Calendar, { defaultMonth: day(2026, 3, 1), locale: "id-ID" }));
    assert.match(out, /Maret 2026/);
    assert.doesNotMatch(out, /invisible/);
  });
});

describe("date picker", () => {
  const picker = (props, trigger, ...children) =>
    h(date.DatePicker, { locale: "en-US", ...props }, h(date.DatePickerTrigger, trigger), ...children);

  test("the trigger's name has the label and the date", async () => {
    const value = day(2026, 12, 8);
    const cases = [
      picker({ value }, { "aria-label": "Expiry" }),
      h(field.Field, null, h(field.FieldLabel, null, "Expiry"), picker({ value }, {})),
      h("div", null, h("label", { htmlFor: "exp" }, "Expiry"), picker({ value }, { id: "exp" })),
    ];
    for (const element of cases) {
      const app = await mount(element);
      assert.equal(nameOf(slot("date-picker-trigger")), "Expiry Dec 8, 2026");
      await app.unmount();
    }
  });

  test("takes invalid, hint and disabled from the Field", async () => {
    const inField = (props) =>
      h(field.Field, props, h(field.FieldLabel, null, "Expiry"), picker({ name: "expiry" }, {},
        h(date.DatePickerPresets, null, h(date.DatePickerPreset, { date: null }, "None"))),
        h(field.FieldDescription, null, "Hint"));
    const app = await mount(inField({ invalid: true }));
    const trigger = slot("date-picker-trigger");
    assert.equal(trigger.getAttribute("aria-invalid"), "true");
    assert.equal(document.getElementById(trigger.getAttribute("aria-describedby")).textContent, "Hint");
    assert.equal(document.querySelector("label").getAttribute("for"), trigger.id);
    assert.equal(trigger.disabled, false);
    await app.render(inField({ disabled: true }));
    assert.equal(trigger.disabled, true);
    assert.equal(slot("date-picker-preset").disabled, true);
    assert.equal(document.querySelector('input[name="expiry"]').disabled, true);
    await app.unmount();
  });

  test("the hidden input is not sent while the picker or its trigger is disabled", async () => {
    for (const [props, trigger] of [[{ disabled: true }, {}], [{}, { disabled: true }]]) {
      const app = await mount(picker({ name: "d", value: day(2026, 1, 2), ...props }, trigger));
      const input = document.querySelector('input[name="d"]');
      assert.equal(input.value, "2026-01-02");
      assert.equal(input.disabled, true);
      assert.equal(slot("date-picker-trigger").disabled, true);
      await app.unmount();
    }
  });

  test("required gives forms an input they check, which hands focus to the trigger", async () => {
    const app = await mount(picker({ name: "d", required: true }, {}));
    const input = document.querySelector('input[name="d"]');
    assert.equal(input.type, "text");
    assert.equal(input.validity.valueMissing, true);
    await React.act(async () => input.focus());
    assert.equal(document.activeElement, slot("date-picker-trigger"));
    await app.unmount();
  });

  test("hydrates in a browser with another language, then shows the date in it", async () => {
    const element = h(date.DatePicker, { value: day(2026, 12, 8) }, h(date.DatePickerTrigger));
    const html = renderToString(element);
    const Real = Intl.DateTimeFormat;
    Intl.DateTimeFormat = class extends Real {
      constructor(locale, options) { super(locale ?? "id-ID", options); }
    };
    try {
      assert.deepEqual(await hydrate(element, html), []);
      assert.equal(slot("date-picker-trigger").textContent, "8 Des 2026");
    } finally {
      Intl.DateTimeFormat = Real;
    }
  });

  test("presets wrap and are 44px tall on phones", () => {
    const out = renderToString(picker({}, {}, h(date.DatePickerPresets, null, h(date.DatePickerPreset, { date: null }, "None"))));
    assert.match(out, /flex-wrap/);
    assert.doesNotMatch(out, /overflow-x-auto/);
    assert.match(out, /h-11 shrink-0[^"]*md:h-8/);
  });

  const open = (props, content, ...children) =>
    picker({ defaultOpen: true, ...props }, { "aria-label": "Expiry" }, h(date.DatePickerContent, content, ...children));

  test("the open panel is named by its title, or by the trigger", async () => {
    for (const [content, name] of [[{ title: "Expiry date" }, "Expiry date"], [{}, "Expiry"], [{ "aria-label": "Mine" }, "Mine"]]) {
      for (desktop of [false, true]) {
        const app = await mount(open({}, content, h(date.DatePickerCalendar)));
        assert.equal(nameOf(slot("date-picker-content")), name);
        await app.unmount();
      }
    }
    desktop = false;
  });

  test("with confirm, a preset moves the calendar to its month", async () => {
    const app = await mount(open({ confirm: true, value: day(2026, 1, 10) }, {},
      h(date.DatePickerPresets, null, h(date.DatePickerPreset, { date: day(2026, 9, 5) }, "Later")), h(date.DatePickerCalendar)));
    assert.equal(slot("calendar-caption").textContent, "January 2026");
    await fire(slot("date-picker-preset"), "click");
    assert.equal(slot("calendar-caption").textContent, "September 2026");
    await app.unmount();
  });
});

describe("color picker", () => {
  test("both triggers say the colour", async () => {
    let app = await mount(h(field.Field, null, h(field.FieldLabel, null, "Brand"),
      h(color.ColorPicker, { value: "#3087ed" }, h(color.ColorPickerTrigger))));
    assert.equal(nameOf(slot("color-picker-trigger")), "Brand #3087ED");
    await app.unmount();
    const swatch = (props) => renderToString(h(color.ColorPicker, { value: "#3087ed" }, h(color.ColorPickerSwatchTrigger, props)));
    assert.match(swatch({}), /aria-label="Pick a colour, #3087ED"/);
    assert.match(swatch({ "aria-label": "Accent" }), /aria-label="Accent, #3087ED"/);
    assert.match(swatch({ "aria-label": "Accent", rainbow: true }), /aria-label="Accent"/);
  });

  test("swatches take a name, fall back to the hex and are 44px to tap on phones", () => {
    const out = renderToString(h(color.ColorPicker, { inline: true },
      h(color.ColorPickerSwatches, { colors: [{ color: "#3087ed", label: "Ocean" }, "#e11d48"] })));
    assert.match(out, /aria-label="Ocean"/);
    assert.match(out, /aria-label="#E11D48"/);
    assert.match(out, /size-9[^"]*after:-inset-1/);
  });

  test("labels replaces the built-in words, a part's own label wins", () => {
    const out = renderToString(h(color.ColorPicker, {
      inline: true, value: "#ff0000",
      labels: { area: "Saturasi", areaValue: (s, v) => `S ${s} V ${v}`, hueValue: (d) => `${d} derajat`, hex: "Heks", swatches: "Pilihan", switchFormat: (f) => `Tampilkan ${f}` },
    }, h(color.ColorPickerArea), h(color.ColorPickerHue, { label: "Rona" }), h(color.ColorPickerInput), h(color.ColorPickerSwatches, { colors: [] })));
    for (const word of ["Saturasi", "S 100 V 100", "0 derajat", "Heks", "Pilihan", "Tampilkan RGB", "Rona", "2D slider"]) {
      assert.ok(out.includes(`="${word}"`), word);
    }
  });

  test("takes invalid and disabled from the Field, and is not sent while disabled", async () => {
    const at = (fieldProps, props, trigger) => h(field.Field, fieldProps,
      h(color.ColorPicker, { name: "c", ...props }, h(color.ColorPickerTrigger, trigger)));
    const app = await mount(at({ invalid: true }));
    const trigger = slot("color-picker-trigger");
    const input = document.querySelector('input[name="c"]');
    assert.equal(trigger.getAttribute("aria-invalid"), "true");
    assert.equal(input.disabled, false);
    for (const args of [[{ disabled: true }], [{}, { disabled: true }], [{}, {}, { disabled: true }]]) {
      await app.render(at(...args));
      assert.equal(trigger.disabled, true);
      assert.equal(input.disabled, true);
    }
    await app.unmount();
  });

  test("the open panel is named", async () => {
    for (const [content, name] of [[{ title: "Brand colour" }, "Brand colour"], [{}, "Pick a colour"]]) {
      const app = await mount(h(color.ColorPicker, { defaultOpen: true }, h(color.ColorPickerTrigger), h(color.ColorPickerContent, content)));
      assert.equal(nameOf(slot("color-picker-content")), name);
      await app.unmount();
    }
  });
});

describe("popover", () => {
  const sheet = (props, content) =>
    h(popover.Popover, { defaultOpen: true, ...props }, h(popover.PopoverTrigger, null, "Open"),
      h(popover.PopoverContent, content, h(popover.PopoverHeader, null, h(popover.PopoverTitle, null, "Filter")), "Body"));
  const pull = async (node, distance, ms) => {
    await fire(node, "pointerdown", { clientY: 0, timeStamp: 1 });
    await fire(node, "pointermove", { clientY: distance, timeStamp: ms });
    const during = slot("popover-content").style.transform;
    await fire(node, "pointerup", { clientY: distance, timeStamp: ms });
    return during;
  };

  test("pulling the grab bar or header down far or fast closes the sheet", async () => {
    for (const [part, distance, ms, closes] of [
      ["popover-handle", 200, 2000, true],
      ["popover-handle", 40, 50, true],
      ["popover-header", 200, 2000, true],
      ["popover-handle", 40, 2000, false],
    ]) {
      const changes = [];
      const app = await mount(sheet({ onOpenChange: (next) => changes.push(next) }));
      assert.equal(await pull(slot(part), distance, ms), `translate3d(0, ${distance}px, 0)`);
      assert.deepEqual(changes, closes ? [false] : []);
      await app.unmount();
    }
  });

  test("swipeToClose={false} and the desktop panel don't move", async () => {
    let app = await mount(sheet({}, { swipeToClose: false }));
    assert.equal(await pull(slot("popover-handle"), 200, 2000), undefined);
    await app.unmount();
    desktop = true;
    app = await mount(sheet({}));
    assert.equal(await pull(slot("popover-header"), 200, 2000), undefined);
    await app.unmount();
    desktop = false;
  });

  test("the sheet sits on top of the on-screen keyboard", async () => {
    for (const layout of ["responsive", "sheet"]) {
      const app = await mount(sheet({}, { layout }));
      assert.match(slot("popover-content").parentNode.getAttribute("class"), /!bottom-\[var\(--orbit-keyboard-inset,0px\)\]/);
      await app.unmount();
    }
  });
});
