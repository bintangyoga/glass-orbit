// Tests for TimeField and NumberField. There is no jsdom in this repo, so the
// behaviour tests run react-dom on the small stand-in DOM below (as in t2-pickers).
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
let touch = false;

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
  blur() {
    if (document.activeElement !== this) return;
    document.activeElement = document.body;
    this.dispatchEvent(fakeEvent("focusout", { relatedTarget: null }));
  }
  // Tag names, #id and [attr="value"], split by commas: all the tests and Base UI need here.
  matches(selector) {
    return selector.split(",").some((part) => {
      const s = part.trim();
      const tag = s.match(/^[a-z]+/i)?.[0];
      const attrs = [...s.matchAll(/\[([\w-]+)(?:="?([^"\]]*)"?)?\]/g)];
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
  selectionStart = 0;
  selectionEnd = 0;
  setSelectionRange(start, end) { Object.assign(this, { selectionStart: start, selectionEnd: end }); }
  #value = "";
  get value() { return this.#value; }
  set value(value) { this.#value = String(value); }
  get type() { return this.getAttribute("type") ?? "text"; }
  set type(value) { this.setAttribute("type", value); }
  get name() { return this.getAttribute("name") ?? ""; }
  set name(value) { this.setAttribute("name", value); }
  get autofocus() { return this.hasAttribute("autofocus"); }
  get required() { return this.hasAttribute("required"); }
  get willValidate() { return this.type !== "hidden" && !this.disabled; }
  get validity() {
    const valueMissing = this.willValidate && this.required && !this.value;
    const customError = this.willValidate && !!this.custom;
    return { valueMissing, customError, valid: !valueMissing && !customError };
  }
  get validationMessage() { return this.validity.valid ? "" : this.custom || "Please fill out this field."; }
  setCustomValidity(message) { this.custom = message; }
  get form() { return this.closest("form"); }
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
  matchMedia: (query) => ({ get matches() { return query.includes("coarse") ? touch : desktop; }, addEventListener() {}, removeEventListener() {} }),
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
const { createPortal } = await import("react-dom");
let server;
let time, number, date, field;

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
/** A form reset, and the moment after it. */
const reset = () => fire(document.querySelector("form"), "reset");
const nameOf = (node, chasing = false) => {
  const ids = !chasing && node.getAttribute("aria-labelledby");
  if (ids) return ids.split(" ").map((id) => nameOf(document.getElementById(id), true)).join(" ");
  return node.getAttribute("aria-label") ?? node.labels[0]?.textContent ?? node.textContent;
};
/** Like fire, and gives the event back. */
const send = async (node, type) => {
  const event = fakeEvent(type);
  await React.act(async () => void node.dispatchEvent(event));
  await settle();
  return event;
};
const press = (key, node = document.activeElement) => fire(node, "keydown", { key });
const type = async (keys) => {
  for (const key of keys) await press(key);
};

before(async () => {
  server = await createServer({
    root,
    configFile: path.join(root, "vite.config.ts"),
    logLevel: "error",
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  [time, number, date, field] = await Promise.all(
    ["time-field", "number-field", "date-picker", "field"].map((name) => server.ssrLoadModule(`@registry/${name}`))
  );
});
after(() => server?.close());
afterEach(async () => {
  desktop = false;
  touch = false;
  for (const unmount of mounted) await unmount();
});

describe("time field: reading times", () => {
  test("parseTime takes what people write and paste", () => {
    const cases = {
      "9:30 pm": "21:30", "9:30\u202fPM": "21:30", "09:30": "09:30", "0930": "09:30", "930": "09:30", "9.30": "09:30", "21:30:15": "21:30",
      "12 am": "00:00", "12:15 p.m.": "12:15", "7p": "19:00", " 7 ": "07:00",
      "": null, "24:00": null, "9:60": null, "13:00 pm": null, "9:3": null, "soon": null,
    };
    for (const [text, expected] of Object.entries(cases)) assert.equal(time.parseTime(text), expected, text);
  });

  test("isTimeInRange includes both ends and can run past midnight", () => {
    assert.equal(time.isTimeInRange("09:00", "09:00", "17:00"), true);
    assert.equal(time.isTimeInRange("17:01", "09:00", "17:00"), false);
    assert.equal(time.isTimeInRange("08:59", "09:00"), false);
    assert.equal(time.isTimeInRange("01:00", "22:00", "04:00"), true);
    assert.equal(time.isTimeInRange("12:00", "22:00", "04:00"), false);
  });

  test("timeOptions goes from min to max by step", () => {
    assert.deepEqual(time.timeOptions("08:30", "10:00", 30), ["08:30", "09:00", "09:30", "10:00"]);
    assert.deepEqual(time.timeOptions("23:00", "00:30", 45), ["23:00", "23:45", "00:30"]);
    assert.equal(time.timeOptions().length, 48);
    assert.equal(time.timeOptions("10:00", "10:02", 0).length, 3);
  });

  test("localeHourCycle follows the locale", () => {
    assert.equal(time.localeHourCycle("en-US"), 12);
    assert.equal(time.localeHourCycle("id-ID"), 24);
  });
});

describe("time field", () => {
  const parts = () => document.querySelectorAll('[role="spinbutton"]');
  const shown = () => parts().map((part) => part.textContent).join(" ");
  const input = () => document.querySelector("input");
  const at = (index) => React.act(async () => parts()[index].focus());
  const leave = async () => {
    await React.act(async () => document.activeElement.blur());
    await settle();
  };
  const app = async (props = {}, children) => {
    const changes = [];
    const onValueChange = (value) => changes.push(value);
    const view = await mount(h(time.TimeField, { hourCycle: 24, "aria-label": "Opens", onValueChange, ...props }, children));
    return { ...view, changes };
  };

  test("phones, and the server, get a real time input with the form value", async () => {
    const element = h("form", null, h(time.TimeField, { name: "at", defaultValue: "09:30:00", min: "08:00", max: "17:00", required: true, "aria-label": "Opens" }));
    const html = renderToString(element);
    assert.equal(html.match(/<input/g).length, 1);
    const tag = html.match(/<input[^>]*>/)[0];
    for (const bit of ['type="time"', 'name="at"', 'value="09:30"', 'min="08:00"', 'max="17:00"', 'required=""', 'aria-label="Opens"']) assert.ok(tag.includes(bit), bit);
    assert.doesNotMatch(html, /role="spinbutton"/);
    // tailwind-merge must not take the border colour for a width and drop `border`
    assert.match(html, /class="[^"]* border [^"]*border-\[color:color-mix\([^\]]*var\(--orbit-field-border/);
    assert.match(html, /h-11/);
    assert.match(html, /text-\[17px\]/);
  });

  test("the server HTML hydrates on a desktop, then turns into typed parts", async () => {
    desktop = true;
    const element = h(time.TimeField, { defaultValue: "21:05", locale: "en-US", name: "at", "aria-label": "Opens" }, h(time.TimeFieldInput), h(time.TimeFieldList));
    desktop = false;
    const html = renderToString(element);
    desktop = true;
    assert.deepEqual(await hydrate(element, html), []);
    assert.equal(shown(), "09 05 PM");
    assert.equal(document.querySelectorAll('input[name="at"]').length, 1);
    assert.equal(input().value, "21:05");
  });

  test("a touch tablet keeps the device's picker, and no list button", async () => {
    desktop = true;
    touch = true;
    await app({}, [h(time.TimeFieldInput, { key: 1 }), h(time.TimeFieldList, { key: 2 })]);
    assert.equal(parts().length, 0);
    assert.equal(slot("time-field-native").type, "time");
    assert.equal(slot("time-field-list-trigger"), null);
  });

  test("the device's input gives HH:mm, and null when it is emptied", async () => {
    const { changes } = await app({ defaultValue: "09:30" });
    const change = async (value) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input(), value);
      await fire(input(), "input");
    };
    await change("10:15");
    await change("");
    assert.deepEqual(changes, ["10:15", null]);
    assert.ok(input().hasAttribute("data-empty"));
  });

  test("typing 0930 fills the parts and moves on", async () => {
    desktop = true;
    const { changes } = await app();
    assert.equal(shown(), "-- --");
    await at(0);
    await press("0");
    assert.equal(shown(), "0– --");
    await press("9");
    assert.equal(document.activeElement, parts()[1]);
    await press("3");
    assert.equal(shown(), "09 3–");
    assert.deepEqual(changes, []);
    await press("0");
    assert.deepEqual(changes, ["09:30"]);
    assert.equal(input().value, "09:30");
  });

  test("a digit that cannot start a longer number moves on at once", async () => {
    desktop = true;
    const { changes } = await app();
    await at(0);
    await type("97");
    assert.deepEqual(changes, ["09:07"]);
  });

  test("one digit counts when the part loses focus", async () => {
    desktop = true;
    const { changes } = await app();
    await at(0);
    await type("1:5");
    assert.equal(shown(), "01 5–");
    await leave();
    assert.deepEqual(changes, ["01:05"]);
  });

  test("12 hours: AM and PM are a part, 0 is 12, and A and P set it from anywhere", async () => {
    desktop = true;
    const { changes } = await app({ hourCycle: 12, locale: "en-US" });
    await at(0);
    await type("1230");
    assert.equal(document.activeElement, parts()[2]);
    assert.deepEqual(changes, []);
    await press("a");
    assert.deepEqual(changes, ["00:30"]);
    await at(0);
    await press("p");
    assert.equal(changes.at(-1), "12:30");
    await press("9");
    assert.equal(changes.at(-1), "21:30");
    await at(2);
    await press("ArrowUp");
    assert.equal(changes.at(-1), "09:30");
  });

  test("Up and Down change a part and wrap; minutes follow step", async () => {
    desktop = true;
    const { changes } = await app({ defaultValue: "23:10", step: 90 });
    await at(0);
    await press("ArrowUp");
    await press("ArrowDown");
    await press("ArrowRight");
    await press("ArrowUp");
    await press("ArrowUp");
    await press("ArrowDown");
    assert.deepEqual(changes, ["00:10", "23:10", "23:30", "23:00", "23:30"]);
    await press("ArrowLeft");
    await press("Home");
    assert.equal(changes.at(-1), "00:30");
  });

  test("Backspace clears a part, then goes back", async () => {
    desktop = true;
    const { changes } = await app({ defaultValue: "09:30" });
    await at(1);
    await press("Backspace");
    assert.deepEqual(changes, [null]);
    assert.equal(shown(), "09 --");
    assert.equal(document.activeElement, parts()[1]);
    await press("Backspace");
    assert.equal(document.activeElement, parts()[0]);
    assert.equal(shown(), "09 --");
  });

  test("pasting a time fills all of it", async () => {
    desktop = true;
    const { changes } = await app();
    await at(0);
    const paste = (text) => fire(parts()[0], "paste", { clipboardData: { getData: () => text } });
    await paste("9:30 pm");
    await paste("no time");
    assert.deepEqual(changes, ["21:30"]);
  });

  test("each part says its name and value", async () => {
    desktop = true;
    await app({ defaultValue: "09:30" });
    const said = () => parts().map((p) => [p.getAttribute("aria-label"), p.getAttribute("aria-valuenow"), p.getAttribute("aria-valuetext"), p.getAttribute("aria-valuemax")]);
    assert.deepEqual(said(), [["hours", "9", "09", "23"], ["minutes", "30", "30", "59"]]);
    await at(1);
    await press("Delete");
    assert.deepEqual(said()[1], ["minutes", null, "empty", "59"]);
    assert.equal(nameOf(slot("time-field-input")), "Opens");
  });

  test("min and max mark it invalid only after it loses focus", async () => {
    desktop = true;
    const { changes } = await app({ min: "09:00", max: "17:00", defaultValue: "10:15" });
    const invalid = () => parts().map((p) => p.getAttribute("aria-invalid"));
    await at(0);
    await type("08");
    assert.deepEqual(changes, ["08:15"]);
    assert.deepEqual(invalid(), [null, null]);
    await leave();
    assert.deepEqual(invalid(), ["true", "true"]);
    await at(0);
    await type("12");
    assert.deepEqual(invalid(), [null, null]);
    await leave();
    assert.deepEqual(invalid(), [null, null]);
  });

  test("a half filled time is invalid after it loses focus", async () => {
    desktop = true;
    await app();
    await at(0);
    await type("09");
    assert.equal(slot("time-field").hasAttribute("data-invalid"), false);
    await leave();
    assert.equal(slot("time-field").hasAttribute("data-invalid"), true);
  });

  test("a half filled time stops the form, until it is filled in, emptied or disabled", async () => {
    desktop = true;
    const element = (props) => h("form", null, h(time.TimeField, { hourCycle: 24, "aria-label": "Opens", labels: { incomplete: "Lengkapi jamnya" }, ...props }));
    const view = await mount(element());
    await at(0);
    await type("09");
    await leave();
    assert.equal(input().validationMessage, "Lengkapi jamnya");
    // The browser focuses the input it complains about
    await React.act(async () => input().focus());
    assert.equal(document.activeElement, parts()[1]);
    await type("30");
    assert.deepEqual([input().value, input().validity.valid], ["09:30", true]);
    await press("Backspace");
    assert.equal(input().validity.valid, false);
    await view.render(element({ disabled: true }));
    assert.equal(input().custom, "");
    await view.render(element());
    assert.equal(input().validity.valid, false);
    await at(0);
    await press("Backspace");
    assert.deepEqual([shown(), input().validity.valid], ["-- --", true]);
  });

  test("a Field shows the half filled message, and no longer once the last digit counts on blur", async () => {
    desktop = true;
    const { Field: FieldPrimitive } = await import("@base-ui/react/field");
    await mount(h(field.Field, { validationMode: "onBlur" }, h(time.TimeField, { hourCycle: 24, "aria-label": "Opens" }), h(FieldPrimitive.Error, { "data-slot": "error" })));
    await at(0);
    await type("09");
    await leave();
    assert.equal(slot("error").textContent, "Fill in the whole time.");
    await at(1);
    await press("5");
    await leave();
    assert.equal(shown(), "09 05");
    assert.equal(slot("error"), null);
  });

  test("a form reset brings the first time back, and empties a half filled one", async () => {
    desktop = true;
    const { unmount } = await mount(h("form", null, h(time.TimeField, { hourCycle: 24, defaultValue: "09:30" })));
    await at(0);
    await type("11");
    assert.equal(shown(), "11 30");
    await reset();
    assert.deepEqual([shown(), input().value], ["09 30", "09:30"]);
    await unmount();
    await mount(h("form", null, h(time.TimeField, { hourCycle: 24, value: null })));
    await at(0);
    await type("11");
    await leave();
    await reset();
    assert.equal(shown(), "-- --");
    assert.equal(slot("time-field").hasAttribute("data-invalid"), false);
  });

  test("controlled: follows the value, and keeps it when the parent does", async () => {
    desktop = true;
    const changes = [];
    const element = (value) => h(time.TimeField, { hourCycle: 24, value, onValueChange: (next) => changes.push(next) });
    const view = await mount(element("09:30"));
    await at(0);
    await press("ArrowUp");
    assert.deepEqual(changes, ["10:30"]);
    assert.equal(shown(), "09 30");
    await press("Backspace");
    assert.equal(shown(), "-- 30");
    await leave();
    assert.equal(shown(), "09 30");
    await view.render(element("18:00"));
    assert.equal(shown(), "18 00");
    await view.render(element(null));
    assert.equal(shown(), "-- --");
  });

  test("the Field gives it a label, a hint, invalid and disabled, in both forms", async () => {
    for (desktop of [false, true]) {
      const element = (props) =>
        h(field.Field, props, h(field.FieldLabel, null, "Opens at"), h(time.TimeField, { hourCycle: 24, name: "at", defaultValue: "09:30" }), h(field.FieldDescription, null, "Type 0930"));
      const view = await mount(element({ invalid: true }));
      const control = desktop ? slot("time-field-input") : input();
      assert.equal(nameOf(control), "Opens at");
      assert.equal(document.getElementById(control.getAttribute("aria-describedby")).textContent, "Type 0930");
      assert.equal(document.querySelector("label").getAttribute("for"), input().id);
      assert.equal((desktop ? parts()[0] : input()).getAttribute("aria-invalid"), "true");
      await view.render(element({ disabled: true }));
      assert.equal(input().disabled, true);
      assert.ok(slot("time-field").hasAttribute("data-disabled"));
      if (desktop) assert.equal(parts()[0].getAttribute("tabindex"), null);
      await view.unmount();
    }
  });

  test("the label's input hands focus to the first empty part", async () => {
    desktop = true;
    await app({ required: true });
    assert.equal(input().validity.valueMissing, true);
    await React.act(async () => input().focus());
    assert.equal(document.activeElement, parts()[0]);
  });

  test("next to a DatePicker in one Field, each has its own name and id", async () => {
    desktop = true;
    await mount(
      h(field.Field, null, h(field.FieldLabel, null, "Starts"),
        h(date.DatePicker, { locale: "en-US", value: new Date(2026, 11, 16) }, h(date.DatePickerTrigger, { id: "d", "aria-label": "Starts, date" })),
        h(time.TimeField, { id: "t", "aria-label": "Starts, time", hourCycle: 24, defaultValue: "09:30" }))
    );
    assert.equal(slot("date-picker-trigger").id, "d");
    assert.equal(document.querySelector('input[type="time"]').id, "t");
    assert.equal(nameOf(slot("time-field-input")), "Starts, time");
    assert.equal(document.querySelectorAll('[id="d"]').length, 1);
  });

  test("the list opens from its button at the picked time, and a pick saves and closes", async () => {
    desktop = true;
    const { changes } = await app({ defaultValue: "09:30", min: "08:30", max: "11:00", step: 30, hourCycle: 12, locale: "en-US" },
      [h(time.TimeFieldInput, { key: 1 }), h(time.TimeFieldList, { key: 2 })]);
    const trigger = slot("time-field-list-trigger");
    assert.equal(nameOf(trigger), "Choose a time");
    await at(0);
    assert.equal(slot("time-field-list"), null);
    await fire(trigger, "click");
    const options = document.querySelectorAll('[role="option"]');
    assert.deepEqual(options.map((o) => o.textContent), ["08:30 AM", "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM"]);
    assert.deepEqual(options.map((o) => o.getAttribute("aria-selected")), ["false", "false", "true", "false", "false", "false"]);
    assert.equal(document.activeElement, options[2]);
    await press("ArrowDown");
    assert.equal(document.activeElement, options[3]);
    await type("11");
    assert.equal(document.activeElement, options[5]);
    await press("Home");
    await press("Enter");
    assert.deepEqual(changes, ["08:30"]);
    assert.equal(trigger.hasAttribute("data-popup-open"), false);
    assert.equal(shown(), "08 30 AM");
  });

  test("read only and disabled fields do not change", async () => {
    desktop = true;
    for (const props of [{ readOnly: true }, { disabled: true }]) {
      const { changes, unmount } = await app({ defaultValue: "09:30", ...props });
      await press("ArrowUp", parts()[0]);
      await press("Backspace", parts()[0]);
      assert.deepEqual(changes, [], JSON.stringify(props));
      await unmount();
    }
  });

  test("labels replace every built-in word, glass={false} is marked on the field", async () => {
    desktop = true;
    await app({ hourCycle: 12, glass: false, defaultValue: "21:30", labels: { hour: "jam", minute: "menit", period: "pagi atau malam", list: "Pilih jam", am: "pagi", pm: "malam" } },
      [h(time.TimeFieldInput, { key: 1 }), h(time.TimeFieldList, { key: 2 })]);
    assert.deepEqual(parts().map((p) => p.getAttribute("aria-label")), ["jam", "menit", "pagi atau malam"]);
    assert.equal(shown(), "09 30 malam");
    assert.equal(nameOf(slot("time-field-list-trigger")), "Pilih jam");
    assert.equal(slot("time-field").getAttribute("data-orbit-glass"), "off");
  });
});

describe("number field", () => {
  const box = () => slot("number-field-input");
  const minus = () => slot("number-field-decrement");
  const plus = () => slot("number-field-increment");
  const write = async (text) => {
    await React.act(async () => box().focus());
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(box(), text);
    await fire(box(), "input");
  };
  const leave = async () => {
    await React.act(async () => document.activeElement.blur());
    await settle();
  };
  const app = async (props = {}, children) => {
    const changes = [];
    const view = await mount(h(number.NumberField, { locale: "en-US", "aria-label": "Amount", onValueChange: (value) => changes.push(value), ...props }, children));
    return { ...view, changes };
  };
  const off = (button) => button.getAttribute("aria-disabled") === "true" || button.disabled;

  test("the short form draws minus, the number, the unit and plus, and posts the plain number", () => {
    const html = renderToString(h(number.NumberField, { name: "weight", defaultValue: 1250.5, step: 0.5, min: 0, unit: "kg", locale: "id-ID", "aria-label": "Weight" }));
    assert.deepEqual([...html.matchAll(/data-slot="(number-field[^"]*)"/g)].map((m) => m[1]),
      ["number-field", "number-field-decrement", "number-field-value", "number-field-input", "number-field-unit", "number-field-increment"]);
    assert.match(html, /role="group"/);
    assert.match(html, /aria-label="Decrease"/);
    assert.match(html, /aria-label="Increase"/);
    const inputs = html.match(/<input[^>]*>/g);
    assert.ok(inputs[0].includes('value="1.250,5"') && inputs[0].includes('aria-label="Weight"') && !inputs[0].includes("name="));
    assert.ok(inputs[1].includes('name="weight"') && inputs[1].includes('value="1250.5"'));
    // tailwind-merge must not take the border colour for a width and drop the border
    assert.match(html, /tabular-nums[^"]*border-\[color:color-mix\([^\]]*var\(--orbit-field-border/);
    assert.match(html.match(/<div[^>]*data-slot="number-field"[^>]*>/)[0], / border /);
    assert.match(html.match(/<button[^>]*decrement[^>]*>/)[0], / border-e/);
  });

  test("44px on phones in every size; sm is compact from md up only", () => {
    const at = (size) => renderToString(h(number.NumberField, { size })).match(/class="([^"]*)"/)[1].split(" ");
    for (const size of ["sm", undefined]) {
      assert.ok(at(size).includes("h-11"));
      assert.ok(at(size).includes("[--orbit-step:2.75rem]"));
    }
    assert.ok(at("sm").includes("md:h-8") && at("sm").includes("md:[--orbit-step:1.75rem]"));
  });

  test("the keyboard has decimals when the step does", () => {
    const mode = (props) => renderToString(h(number.NumberField, props)).match(/inputMode="(\w+)"/i)[1];
    assert.equal(mode({ step: 1 }), "numeric");
    assert.equal(mode({ step: 0.5 }), "decimal");
    assert.equal(mode({ format: { maximumFractionDigits: 2 } }), "decimal");
    assert.equal(number.hasDecimals("any"), true);
    assert.equal(number.hasDecimals(), false);
  });

  test("buttons add and take a step and are off at the limits", async () => {
    const { changes } = await app({ defaultValue: 9, min: 8, max: 10 });
    assert.deepEqual([off(minus()), off(plus())], [false, false]);
    await fire(plus(), "click", { detail: 0 });
    assert.deepEqual([off(minus()), off(plus())], [false, true]);
    await fire(plus(), "click", { detail: 0 });
    await fire(minus(), "click", { detail: 0 });
    await fire(minus(), "click", { detail: 0 });
    assert.deepEqual([off(minus()), off(plus())], [true, false]);
    assert.deepEqual(changes, [10, 9, 8]);
    assert.equal(minus().getAttribute("tabindex"), "-1");
  });

  test("Up, Down, Shift, Alt, Home and End", async () => {
    const { changes } = await app({ defaultValue: 4, min: 0, max: 50 });
    await React.act(async () => box().focus());
    const key = (name, extra) => fire(box(), "keydown", { key: name, ...extra });
    await key("ArrowUp");
    await key("ArrowUp", { shiftKey: true });
    await key("ArrowDown", { altKey: true });
    await key("End");
    await key("Home");
    assert.deepEqual(changes, [5, 15, 14, 50, 0]);
  });

  test("id-ID reads a comma as the decimal mark", async () => {
    const { changes } = await app({ locale: "id-ID", step: 0.5 });
    await write("2,5");
    await leave();
    assert.equal(changes.at(-1), 2.5);
    assert.equal(box().value, "2,5");
    await write("1.250,5");
    await leave();
    assert.equal(changes.at(-1), 1250.5);
  });

  test("a typed number is pulled back to the limit", async () => {
    const { changes } = await app({ max: 36 });
    await write("48");
    await leave();
    assert.equal(changes.at(-1), 36);
    assert.equal(box().value, "36");
    assert.equal(box().getAttribute("aria-invalid"), null);
  });

  test("allowOutOfRange keeps it and marks it invalid after it loses focus", async () => {
    const { changes } = await app({ max: 36, allowOutOfRange: true });
    await write("48");
    assert.equal(box().getAttribute("aria-invalid"), null);
    await leave();
    assert.equal(changes.at(-1), 48);
    assert.equal(box().getAttribute("aria-invalid"), "true");
    assert.deepEqual([off(minus()), off(plus())], [false, true]);
    await write("30");
    assert.equal(box().getAttribute("aria-invalid"), null);
  });

  test("the unit is the input's description, next to the Field's hint", async () => {
    await mount(h(field.Field, { invalid: true }, h(field.FieldLabel, null, "Weight"), h(number.NumberField, { unit: "kg", defaultValue: 2 }), h(field.FieldDescription, null, "Steps of 1")));
    assert.equal(document.querySelector("label").getAttribute("for"), box().id);
    assert.equal(nameOf(box()), "Weight");
    assert.equal(box().getAttribute("aria-invalid"), "true");
    const said = box().getAttribute("aria-describedby").split(" ").map((id) => document.getElementById(id).textContent);
    assert.deepEqual(said.sort(), ["Steps of 1", "kg"]);
  });

  test("a disabled Field turns off the input, the buttons and the form value", async () => {
    await mount(h(field.Field, { disabled: true }, h(number.NumberField, { name: "n", defaultValue: 2 })));
    assert.ok(slot("number-field").hasAttribute("data-disabled"));
    assert.equal(box().disabled, true);
    assert.equal(document.querySelector('input[name="n"]').disabled, true);
    assert.deepEqual([off(minus()), off(plus())], [true, true]);
  });

  test("a press beside the number focuses it", async () => {
    await app({ unit: "pcs", defaultValue: 4 });
    await fire(slot("number-field-unit"), "click");
    assert.equal(document.activeElement, box());
  });

  test("a press beside the number puts the cursor after it", async () => {
    await app({ defaultValue: 250 });
    await fire(slot("number-field-value"), "click");
    assert.deepEqual([box().selectionStart, box().selectionEnd], [3, 3]);
  });

  test("a press in a popup opened from the unit leaves the focus alone", async () => {
    await app({ defaultValue: 2, unit: createPortal(h("p", { "data-slot": "popup" }, "Help"), document.body) });
    assert.equal((await send(slot("popup"), "mousedown")).defaultPrevented, false);
    await send(slot("popup"), "click");
    assert.notEqual(document.activeElement, box());
  });

  test("a form reset brings the first number back; a cancelled change is not kept", async () => {
    await mount(h("form", null, h(number.NumberField, { name: "n", defaultValue: 4, max: 6, onValueChange: (value, details) => value === 6 && details.cancel() })));
    await fire(plus(), "click", { detail: 0 });
    await fire(plus(), "click", { detail: 0 });
    assert.equal(box().value, "5");
    await reset();
    assert.deepEqual([box().value, document.querySelector('input[name="n"]').value], ["4", "4"]);
  });

  test("parts by hand, labels and glass", async () => {
    const { NumberFieldDecrement, NumberFieldInput, NumberFieldUnit, NumberFieldIncrement } = number;
    await app({ glass: false, defaultValue: 2.5, labels: { decrease: "Kurangi", increase: "Tambah", roleDescription: "Isian angka" } }, [
      h(NumberFieldDecrement, { key: 1 }), h(NumberFieldInput, { key: 2, className: "mine" }), h(NumberFieldUnit, { key: 3, id: "u" }, "kg"), h(NumberFieldIncrement, { key: 4 }),
    ]);
    assert.equal(nameOf(minus()), "Kurangi");
    assert.equal(nameOf(plus()), "Tambah");
    assert.equal(box().getAttribute("aria-roledescription"), "Isian angka");
    assert.equal(box().getAttribute("aria-describedby"), "u");
    assert.equal(nameOf(box()), "Amount");
    assert.match(box().getAttribute("class"), /mine/);
    assert.equal(slot("number-field").getAttribute("data-orbit-glass"), "off");
  });

  test("server HTML in another locale hydrates without a mismatch", async () => {
    const at = (locale) => h(number.NumberField, { defaultValue: 1250, unit: "pcs", locale, "aria-label": "Amount" });
    assert.deepEqual(await hydrate(at("id-ID"), renderToString(at("en-US"))), []);
  });
});

describe("currency input: typed decimals", () => {
  let currency;
  before(async () => {
    currency = await server.ssrLoadModule("@registry/currency-input");
  });
  const input = () => slot("currency-input").querySelector("input");
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  const mountInput = async (props) => {
    const changes = [];
    await mount(h(currency.CurrencyInput, { "aria-label": "Price", name: "price", onValueChange: (next) => changes.push(next), ...props }));
    await React.act(async () => input().focus());
    return changes;
  };
  const edit = async (text, caret, extra) => {
    setValue.call(input(), text);
    input().setSelectionRange(caret, caret);
    await fire(input(), "input", extra);
  };
  /** Types at the cursor, one key at a time, the way a browser does. */
  const write = async (keys) => {
    for (const key of keys) {
      const { value, selectionStart: at, selectionEnd: end } = input();
      await edit(value.slice(0, at) + key + value.slice(end), at + 1, { inputType: "insertText", data: key });
    }
  };
  const backspace = async () => {
    const { value, selectionStart: at } = input();
    await edit(value.slice(0, at - 1) + value.slice(at), at - 1, { inputType: "deleteContentBackward" });
  };
  const at = (index) => input().setSelectionRange(index, index);
  const posted = () => document.querySelector('input[name="price"]').value;

  test("the decimals show while typing, never join the amount, and go on blur", async () => {
    for (const [locale, keys, shown, left] of [["id-ID", "1250,505", "1.250,50", "1.250"], ["en-US", "1250.505", "1,250.50", "1,250"]]) {
      const changes = await mountInput({ locale });
      await write(keys);
      assert.equal(input().value, shown);
      assert.equal(input().selectionStart, shown.length);
      assert.equal(posted(), "1250");
      assert.deepEqual(changes, [1, 12, 125, 1250]);
      await fire(input(), "focusout");
      assert.equal(input().value, left);
      assert.deepEqual(changes, [1, 12, 125, 1250]);
      for (const unmount of mounted) await unmount();
    }
  });

  test("the grouping mark stays grouping, also when typed by hand", async () => {
    await mountInput();
    await write("1.250.000");
    assert.deepEqual([input().value, posted()], ["1.250.000", "1250000"]);
    // A comma in the middle of the number is not the start of decimals
    at(3);
    await write(",");
    assert.deepEqual([input().value, posted()], ["1.250.000", "1250000"]);
  });

  test("deleting the mark takes the decimals with it", async () => {
    await mountInput();
    await write("1250,50");
    at(6);
    await backspace();
    assert.deepEqual([input().value, posted(), input().selectionStart], ["1.250", "1250", 5]);
  });

  test("the number can be changed while decimals show", async () => {
    await mountInput();
    await write("1250,5");
    at(5);
    await write("7");
    assert.deepEqual([input().value, posted(), input().selectionStart], ["12.507,5", "12507", 6]);
    at(8);
    await backspace();
    await backspace();
    await write("8");
    assert.deepEqual([input().value, posted()], ["125.078", "125078"]);
  });

  test("a paste over everything, and a value set from outside, start without decimals", async () => {
    await mountInput();
    await write("12,5");
    input().setSelectionRange(0, 4);
    await fire(input(), "paste");
    await edit("Rp 2.000,75", 11, { inputType: "insertFromPaste" });
    assert.deepEqual([input().value, posted()], ["2.000", "2000"]);
    for (const unmount of mounted) await unmount();

    const at = (value) => h(currency.CurrencyInput, { "aria-label": "Price", name: "price", value });
    const app = await mount(at(12));
    await React.act(async () => input().focus());
    input().setSelectionRange(2, 2);
    await write(",5");
    assert.equal(input().value, "12,5");
    await app.render(at(40));
    assert.deepEqual([input().value, posted()], ["40", "40"]);
  });
});
