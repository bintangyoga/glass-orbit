// Tests for ToggleGroup, Chip, MultiSelect and TagInput. There is no jsdom in this repo, so
// the behaviour tests run react-dom on the small stand-in DOM below (see t2-pickers.test.mjs).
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
  toggleAttribute(name, on) { on ? this.setAttribute(name, "") : this.removeAttribute(name); }
  scrollIntoView() {}
  setSelectionRange() {}
  click() { this.dispatchEvent(fakeEvent("click")); }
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
  get form() { return this.closest("form"); }
  get selectionStart() { return this.#value.length; }
  get selectionEnd() { return this.#value.length; }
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
globalThis.NodeFilter = { SHOW_TEXT: 4 };
document.createTreeWalker = () => ({ nextNode: () => null, lastChild: () => null });
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// ── Helpers ──
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const h = React.createElement;
const { createRoot } = await import("react-dom/client");
let server;
let toggle, chip, multi, tag, field;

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
const html = (element) => renderToStaticMarkup(element);
const slots = (name, from = document) => from.querySelectorAll(`[data-slot="${name}"]`);
const slot = (name, from) => slots(name, from)[0] ?? null;
const fire = async (node, type, extra) => {
  const event = fakeEvent(type, extra);
  await React.act(async () => void node.dispatchEvent(event));
  await settle();
  return event;
};
const click = (node) => fire(node, "click");
const press = (node, key, extra) => fire(node, "keydown", { key, ...extra });
/** Types into a controlled input the way a browser does. */
const type = async (input, value) => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, value);
  return fire(input, "input", { inputType: "insertText" });
};
/** Whether a key pressed on `node` gets as far as the document, where a Dialog listens for Escape. */
const reachesDocument = async (node, key) => {
  let heard = false;
  const listen = () => (heard = true);
  document.addEventListener("keydown", listen);
  await press(node, key);
  document.removeEventListener("keydown", listen);
  return heard;
};
const texts = (name) => slots(name).map((node) => node.textContent);

before(async () => {
  server = await createServer({
    root,
    configFile: path.join(root, "vite.config.ts"),
    logLevel: "error",
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  [toggle, chip, multi, tag, field] = await Promise.all(
    ["toggle-group", "chip", "multi-select", "tag-input", "field"].map((name) => server.ssrLoadModule(`@registry/${name}`))
  );
});
after(() => server?.close());
afterEach(async () => {
  desktop = false;
  for (const unmount of mounted) await unmount();
});

describe("toggle group", () => {
  const group = (props, ...items) =>
    h(toggle.ToggleGroup, { "aria-label": "View", ...props }, ...(items.length ? items : ["grid", "list", "map"].map((value) => h(toggle.ToggleGroupItem, { key: value, value }, value))));
  const pressed = () => slots("toggle-group-item").map((item) => item.getAttribute("aria-pressed") === "true");

  test("is a named group of buttons that say whether they are pressed", () => {
    const out = html(group({ defaultValue: "list" }));
    assert.match(out, /role="group"/);
    assert.match(out, /aria-label="View"/);
    assert.deepEqual([...out.matchAll(/aria-pressed="(\w+)"/g)].map((m) => m[1]), ["false", "true", "false"]);
  });

  test("one choice: gives a string, and the item that is on stays on", async () => {
    const seen = [];
    await mount(group({ defaultValue: "grid", onValueChange: (value) => seen.push(value) }));
    const [grid, list] = slots("toggle-group-item");
    await click(grid);
    assert.deepEqual([seen, pressed()], [[], [true, false, false]]);
    await click(list);
    assert.deepEqual([seen, pressed()], [["list"], [false, true, false]]);
  });

  test("allowEmpty turns it off and gives null", async () => {
    const seen = [];
    await mount(group({ allowEmpty: true, defaultValue: "grid", onValueChange: (value) => seen.push(value) }));
    await click(slot("toggle-group-item"));
    assert.deepEqual([seen, pressed()], [[null], [false, false, false]]);
  });

  test("multiple gives a list, and a controlled group follows its value", async () => {
    const seen = [];
    const at = (value) => group({ multiple: true, value, onValueChange: (next) => seen.push(next) });
    const app = await mount(at(["grid"]));
    await click(slots("toggle-group-item")[2]);
    assert.deepEqual([seen, pressed()], [[["grid", "map"]], [true, false, false]]);
    await app.render(at(["grid", "map"]));
    assert.deepEqual(pressed(), [true, false, true]);
  });

  test("44px tall on phones; an icon with an aria-label is square, an icon with text is not", () => {
    const icon = h("svg", { key: "i" });
    const classes = (item) => /<button[^>]*class="([^"]*)"/.exec(html(group({}, item)))[1].split(" ");
    const square = classes(h(toggle.ToggleGroupItem, { value: "a", "aria-label": "Left" }, icon));
    const wide = classes(h(toggle.ToggleGroupItem, { value: "a" }, icon, "Left"));
    assert.ok(["h-11", "w-12", "md:h-10", "md:w-10"].every((name) => square.includes(name)), square.join(" "));
    assert.ok(wide.includes("h-11") && !wide.includes("w-12"));
  });

  test("glass={false} marks the strip, fullWidth shares the row", () => {
    const out = html(group({ glass: false, fullWidth: true }));
    assert.match(out, /data-orbit-glass="off"/);
    assert.equal(out.match(/flex-1/g).length, 3);
  });

  test("a strip wider than the screen scrolls; fullWidth cuts its text short instead", () => {
    const icon = h("svg", { key: "i" });
    const item = h(toggle.ToggleGroupItem, { value: "a" }, icon, " Gallery ", 12);
    const strip = html(group({}, item));
    assert.match(strip, /^<div[^>]*overflow-x-auto/);
    assert.doesNotMatch(strip, /<span/);
    const full = html(group({ fullWidth: true }, item));
    assert.doesNotMatch(full, /overflow-x-auto/);
    assert.match(full, /<svg><\/svg><span class="min-w-0 truncate"> Gallery 12<\/span><\/button>/);
    // Rounded and joined at the start and the end, also from right to left
    assert.match(strip, /first:rounded-s-\[/);
    assert.match(strip, /last:rounded-e-\[/);
    assert.doesNotMatch(strip, /-ml-px|rounded-[lr]-/);
  });
});

describe("chip", () => {
  test("filter chips: several can be on, and the count is part of the name", async () => {
    const seen = [];
    await mount(
      h(chip.ChipGroup, { "aria-label": "Status", defaultValue: ["open"], onValueChange: (value) => seen.push(value) },
        h(chip.Chip, { value: "open", count: 12 }, "Open"), h(chip.Chip, { value: "done", count: 48 }, "Done"))
    );
    const [open, done] = slots("chip");
    assert.equal(open.textContent, "Open, 12");
    await click(done);
    await click(open);
    assert.deepEqual(seen, [["open", "done"], ["done"]]);
    assert.equal(open.getAttribute("aria-pressed"), "false");
  });

  test("knows which sides of the row have more", () => {
    const at = (scrollLeft, rtl) => chip.hiddenSides({ scrollLeft, scrollWidth: 500, clientWidth: 300 }, rtl);
    assert.deepEqual(at(0), { left: false, right: true });
    assert.deepEqual(at(80), { left: true, right: true });
    assert.deepEqual(at(199.5), { left: true, right: false });
    assert.deepEqual(at(0, true), { left: true, right: false });
    assert.deepEqual(at(-200, true), { left: false, right: true });
    assert.deepEqual(chip.hiddenSides({ scrollLeft: 0, scrollWidth: 300, clientWidth: 300 }), { left: false, right: false });
  });

  test("the row fades only on a side that has more, and never when it wraps", async () => {
    const row = (scroll) => h(chip.ChipGroup, { "aria-label": "Status", scroll }, h(chip.Chip, { value: "a" }, "A"));
    const app = await mount(row(true));
    const node = slot("chip-group");
    Object.assign(node, { scrollLeft: 0, scrollWidth: 500, clientWidth: 300 });
    await fire(node, "scroll");
    assert.deepEqual([node.hasAttribute("data-more-left"), node.hasAttribute("data-more-right")], [false, true]);
    node.scrollLeft = 200;
    await fire(node, "scroll");
    assert.deepEqual([node.hasAttribute("data-more-left"), node.hasAttribute("data-more-right")], [true, false]);
    await app.render(row(false));
    assert.equal(node.hasAttribute("data-more-left"), false);
    assert.doesNotMatch(node.getAttribute("class"), /mask-image|overflow-x/);
  });

  const Removable = ({ start }) => {
    const [names, setNames] = React.useState(start);
    return h(chip.ChipList, { "aria-label": "Applied" }, names.map((name) =>
      h(chip.RemovableChip, { key: name, label: name, onRemove: () => setNames((all) => all.filter((n) => n !== name)) })));
  };

  test("a removable chip is not a toggle; its button is named after it", () => {
    const out = html(h(chip.RemovableChip, { label: "Lamp", onRemove() {} }));
    assert.match(out, /^<span/);
    assert.match(out, /<button[^>]*aria-label="Remove Lamp"/);
    assert.doesNotMatch(out, /aria-pressed/);
    assert.match(html(h(chip.RemovableChip, { label: "Lampu", removeLabel: "Hapus Lampu", onRemove() {} })), /aria-label="Hapus Lampu"/);
  });

  test("a long label is cut short instead of running off the row", () => {
    const out = html(h(chip.RemovableChip, { label: "x".repeat(200), onRemove() {} }));
    assert.match(out, /^<span[^>]*class="[^"]*max-w-full/);
    assert.match(out, /data-slot="chip-label" class="min-w-0 truncate"/);
  });

  test("after a removal the focus goes to the next chip, the one before, then the row", async () => {
    await mount(h(Removable, { start: ["a", "b", "c"] }));
    const take = async (index) => {
      const button = slots("chip-remove")[index];
      button.focus();
      await click(button);
      return document.activeElement.getAttribute("aria-label");
    };
    assert.equal(await take(1), "Remove c");
    assert.equal(await take(1), "Remove a");
    assert.equal(await take(0), "Applied");
  });
});

describe("tag input", () => {
  const box = () => slot("tag-input-box");

  test("splits text and tells why a word was not added", () => {
    assert.deepEqual(tag.splitTags(" linen, oak\n\nwool ,", [",", "\n"]), ["linen", "oak", "wool"]);
    assert.deepEqual(tag.addTags(["oak"], ["Oak", "wool", "wool", "ash"], { max: 2 }), {
      tags: ["oak", "wool"],
      rejected: [{ tag: "Oak", reason: "duplicate" }, { tag: "wool", reason: "duplicate" }, { tag: "ash", reason: "limit" }],
    });
    assert.deepEqual(tag.addTags(["oak"], ["oak"], { allowDuplicates: true }).tags, ["oak", "oak"]);
    assert.deepEqual(tag.addTags([], ["x"], { validate: () => "Too short" }).rejected, [{ tag: "x", reason: "invalid", message: "Too short" }]);
  });

  test("Enter and a comma add, and Enter never submits the form", async () => {
    const seen = [];
    await mount(h(tag.TagInput, { "aria-label": "Tags", onValueChange: (value) => seen.push(value) }));
    await type(box(), "linen");
    assert.equal((await press(box(), "Enter")).defaultPrevented, true);
    await type(box(), "oak,");
    await type(box(), "wool, si");
    assert.deepEqual(seen, [["linen"], ["linen", "oak"], ["linen", "oak", "wool"]]);
    assert.equal(box().value, "si");
    assert.deepEqual(texts("chip-label"), ["linen", "oak", "wool"]);
    assert.equal((await press(box(), "Enter")).defaultPrevented, true);
    assert.equal((await press(box(), "Enter")).defaultPrevented, true);
  });

  test("a word being composed is left alone", async () => {
    await mount(h(tag.TagInput, { "aria-label": "Tags" }));
    await type(box(), "にほん");
    await press(box(), "Enter", { isComposing: true });
    // Safari
    await press(box(), "Enter", { isComposing: false, keyCode: 229 });
    assert.deepEqual(texts("chip-label"), []);
    await press(box(), "Enter", { keyCode: 13 });
    assert.deepEqual(texts("chip-label"), ["にほん"]);
  });

  test("a pasted list becomes several tags; one word is pasted as usual", async () => {
    await mount(h(tag.TagInput, { "aria-label": "Tags", defaultValue: ["oak"] }));
    const paste = (text) => fire(box(), "paste", { clipboardData: { getData: () => text } });
    assert.equal((await paste("linen")).defaultPrevented, false);
    assert.equal((await paste("linen\noak, wool\tash")).defaultPrevented, true);
    assert.deepEqual(texts("chip-label"), ["oak", "linen", "wool", "ash"]);
    assert.equal(slot("tag-input-error").textContent, "“oak” is already in the list.");
    assert.equal(box().value, "");
  });

  test("words a paste left in the box can be corrected one letter at a time", async () => {
    const seen = [];
    const validate = (word) => (/^\S+@\S+\.\S+$/.test(word) ? null : "Not an address");
    await mount(h(tag.TagInput, { "aria-label": "E-mail", splitOn: [",", " "], validate, onValueChange: (value) => seen.push(value) }));
    await fire(box(), "paste", { clipboardData: { getData: () => "sam@company, dewi@shop" } });
    assert.equal(box().value, "sam@company, dewi@shop");
    for (const text of ["sam@company., dewi@shop", "sam@company.c, dewi@shop", "sam@company.co, dewi@shop"]) {
      await type(box(), text);
      assert.equal(box().value, text);
    }
    assert.deepEqual(seen, []);
    await type(box(), "sam@company.co,, dewi@shop");
    assert.deepEqual([seen, box().value], [[["sam@company.co"]], "dewi@shop"]);
  });

  test("Escape on a tag goes back to the box and stays in the field", async () => {
    await mount(h(tag.TagInput, { "aria-label": "Tags", defaultValue: ["a"] }));
    await React.act(async () => slot("chip-remove").focus());
    assert.equal(await reachesDocument(slot("chip-remove"), "Escape"), false);
    assert.equal(document.activeElement, box());
    assert.equal(await reachesDocument(box(), "Escape"), true);
  });

  test("a form reset brings the first tags back and empties the box", async () => {
    await mount(h("form", null, h(tag.TagInput, { "aria-label": "Tags", defaultValue: ["a", "b"] })));
    await click(slot("chip-remove"));
    await type(box(), "B");
    await press(box(), "Enter");
    assert.ok(slot("tag-input-error"));
    await fire(document.querySelector("form"), "reset");
    assert.deepEqual([texts("chip-label"), box().value, slots("tag-input-error").length], [["a", "b"], "", 0]);
  });

  test("a tag that is already there is flagged until the word changes", async () => {
    await mount(h(tag.TagInput, { "aria-label": "Tags", defaultValue: ["ceramic"] }));
    await type(box(), "Ceramic");
    await press(box(), "Enter");
    assert.equal(slot("tag-input-error").getAttribute("role"), "alert");
    assert.equal(box().getAttribute("aria-invalid"), "true");
    assert.equal(box().getAttribute("aria-errormessage"), slot("tag-input-error").id);
    assert.equal(box().value, "Ceramic");
    await type(box(), "Ceramics");
    assert.equal(slot("tag-input-error"), null);
    assert.equal(box().getAttribute("aria-invalid"), null);
  });

  test("Backspace in an empty box goes to the last tag, and there takes it off", async () => {
    await mount(h(tag.TagInput, { "aria-label": "Tags", defaultValue: ["a", "b", "c"] }));
    await React.act(async () => box().focus());
    await press(box(), "Backspace", { repeat: true });
    assert.equal(document.activeElement, box());
    await press(box(), "Backspace");
    assert.equal(document.activeElement.getAttribute("aria-label"), "Remove c");
    await press(document.activeElement, "Backspace");
    assert.deepEqual(texts("chip-label"), ["a", "b"]);
    assert.equal(document.activeElement.getAttribute("aria-label"), "Remove b");
    await press(document.activeElement, "ArrowLeft");
    assert.equal(document.activeElement.getAttribute("aria-label"), "Remove a");
    await press(document.activeElement, "Delete");
    await press(document.activeElement, "Delete");
    assert.deepEqual(texts("chip-label"), []);
    assert.equal(document.activeElement, box());
  });

  test("a form gets every tag, and never the word in the box", async () => {
    const posted = (out) => [...out.matchAll(/<input[^>]*>/g)].map(([t]) => t).filter((t) => /name="tags"/.test(t)).map((t) => /value="([^"]*)"/.exec(t)[1]);
    assert.deepEqual(posted(html(h(tag.TagInput, { name: "tags", value: ["a", "b"] }))), ["a", "b"]);
    assert.deepEqual(posted(html(h(field.Field, { name: "tags" }, h(tag.TagInput, { value: ["a"] })))), ["a"]);
    assert.deepEqual(posted(html(h(tag.TagInput, { name: "tags" }))), []);
  });

  test("takes its label, hint, invalid and disabled from the Field", async () => {
    const inField = (props) =>
      h(field.Field, props, h(field.FieldLabel, null, "Tags"), h(tag.TagInput, { defaultValue: ["a"] }), h(field.FieldDescription, null, "Hint"));
    const app = await mount(inField({ invalid: true }));
    assert.equal(document.querySelector("label").getAttribute("for"), box().id);
    assert.equal(document.getElementById(box().getAttribute("aria-describedby")).textContent, "Hint");
    assert.equal(box().getAttribute("aria-invalid"), "true");
    await app.render(inField({ disabled: true }));
    assert.equal(box().disabled, true);
    assert.equal(slot("chip-remove").disabled, true);
  });
});

describe("multi select", () => {
  const ROOMS = ["Kitchen", "Garden", "Lighting", "Bedroom"];
  const select = (props, fieldProps, contentProps) =>
    h(multi.MultiSelect, { items: ROOMS, ...props },
      h(multi.MultiSelectField, { "aria-label": "Rooms", placeholder: "Choose rooms", ...fieldProps }),
      h(multi.MultiSelectContent, { title: "Rooms", searchPlaceholder: "Search rooms", ...contentProps },
        h(multi.MultiSelectEmpty, null, (query) => `No room matches “${query}”.`),
        h(multi.MultiSelectList, null, (item) => h(multi.MultiSelectItem, { key: item, value: item }, item))));
  const trigger = () => slot("multi-select-trigger");
  const option = (name) => slots("multi-select-item").find((node) => node.textContent === name);

  test("counts the chips that fit on one line", () => {
    assert.equal(multi.countThatFits([80, 80, 80], 248, 4, 30), 3);
    assert.equal(multi.countThatFits([80, 80, 80], 247, 4, 30), 2);
    assert.equal(multi.countThatFits([80, 80, 80], 150, 4, 30), 1);
    assert.equal(multi.countThatFits([200, 80], 100, 4, 30), 1);
    assert.equal(multi.countThatFits([], 100, 4, 30), 0);
  });

  test("the server shows every chip, next to the button and never in it", () => {
    const out = html(select({ defaultValue: ["Kitchen", "Garden"] }));
    const button = /<button[^>]*data-slot="multi-select-trigger".*?<\/button>/.exec(out)[0];
    assert.match(button, /role="combobox"/);
    assert.match(button, /Kitchen, Garden/);
    assert.doesNotMatch(button.slice(1), /<button/);
    assert.equal(out.match(/data-slot="multi-select-chip"/g).length, 2);
    assert.match(html(select({})), /Choose rooms/);
  });

  test("a form gets the value or id of every item", () => {
    const items = [{ id: "a", name: "Red" }, { id: "b", name: "Blue" }];
    const out = html(select({ items, defaultValue: items, name: "colour", itemToStringLabel: (item) => item.name }));
    const posted = [...out.matchAll(/<input[^>]*>/g)].map(([t]) => t).filter((t) => /name="colour"/.test(t));
    assert.deepEqual(posted.map((t) => /value="([^"]*)"/.exec(t)[1]), ["a", "b"]);
  });

  test("takes its label, invalid and disabled from the Field", async () => {
    const inField = (props) => h(field.Field, props, h(field.FieldLabel, null, "Rooms"), select({ defaultValue: ["Kitchen"] }, { "aria-label": undefined }));
    const app = await mount(inField({ invalid: true }));
    assert.equal(document.querySelector("label").getAttribute("for"), trigger().id);
    assert.ok(trigger().hasAttribute("data-invalid"));
    await app.render(inField({ disabled: true }));
    assert.equal(trigger().disabled, true);
  });

  test("shows +N for what does not fit, and wrap shows all", async () => {
    desktop = true;
    const value = ["Kitchen", "Garden", "Lighting"];
    const app = await mount(select({ value }));
    const row = slot("multi-select-chips");
    // 300px per chip in the stand-in DOM: two of three fit in 1000px, less the +3
    row.clientWidth = 1000;
    await app.render(select({ value: [...value, "Bedroom"] }));
    assert.deepEqual([texts("multi-select-chip").length, slot("multi-select-more").textContent], [2, "+2"]);
    await app.render(select({ value }, { overflow: "wrap" }));
    assert.equal(slots("multi-select-chip").length, 3);
    assert.equal(slot("multi-select-more"), null);
  });

  test("desktop: Left goes to the chips, Backspace takes one off and says so, Right goes back", async () => {
    desktop = true;
    const seen = [];
    await mount(select({ defaultValue: ["Kitchen", "Garden"], onValueChange: (value) => seen.push(value) }, { overflow: "wrap" }));
    trigger().focus();
    await press(trigger(), "ArrowLeft");
    assert.equal(document.activeElement.textContent, "Garden");
    await press(document.activeElement, "ArrowRight");
    assert.equal(document.activeElement, trigger());
    await press(trigger(), "ArrowLeft");
    await press(document.activeElement, "Backspace");
    assert.deepEqual(seen, [["Kitchen"]]);
    assert.equal(document.activeElement.textContent, "Kitchen");
    assert.ok(document.querySelectorAll('[role="status"]').some((node) => node.textContent === "Garden removed, 1 selected"));
    await press(document.activeElement, "Delete");
    assert.deepEqual(seen.at(-1), []);
    assert.equal(document.activeElement, trigger());
  });

  test("Escape on a chip goes back to the field and stays in it", async () => {
    desktop = true;
    await mount(select({ defaultValue: ["Kitchen", "Garden"] }, { overflow: "wrap" }));
    const [first] = slots("multi-select-chip");
    await React.act(async () => first.focus());
    assert.equal(await reachesDocument(first, "Escape"), false);
    assert.equal(document.activeElement, trigger());
  });

  test("one chip beside +N gives way, several do not", async () => {
    const app = await mount(select({ defaultValue: ROOMS }));
    const chipClasses = () => slot("multi-select-chip").getAttribute("class").split(" ");
    assert.ok(chipClasses().includes("shrink-0"));
    slot("multi-select-chips").clientWidth = 200;
    await app.render(select({ defaultValue: ROOMS, value: ["Kitchen", "Garden"] }));
    assert.equal(slot("multi-select-more").textContent, "+1");
    assert.ok(chipClasses().includes("min-w-0") && chipClasses().includes("shrink") && !chipClasses().includes("shrink-0"));
  });

  test("a form reset brings the first choice back", async () => {
    desktop = true;
    const inputRef = { current: null };
    await mount(h("form", null, select({ defaultValue: ["Kitchen", "Garden"], inputRef }, { overflow: "wrap" })));
    assert.equal(inputRef.current.localName, "input");
    await click(slot("multi-select-chip-remove"));
    assert.deepEqual(texts("multi-select-chip"), ["Garden"]);
    await fire(document.querySelector("form"), "reset");
    assert.deepEqual(texts("multi-select-chip"), ["Kitchen", "Garden"]);
  });

  test("desktop: the X on a chip takes it off", async () => {
    desktop = true;
    await mount(select({ defaultValue: ["Kitchen", "Garden"] }, { overflow: "wrap" }));
    const [first] = slots("multi-select-chip-remove");
    assert.equal(first.getAttribute("aria-label"), "Remove Kitchen");
    await click(first);
    assert.deepEqual(texts("multi-select-chip"), ["Garden"]);
  });

  test("phone: the sheet has the chosen chips, Clear all and Done", async () => {
    const opened = [];
    await mount(select({ defaultOpen: true, defaultValue: ["Kitchen", "Garden"], onOpenChange: (open) => opened.push(open) }));
    assert.equal(slot("multi-select-chips").getAttribute("aria-hidden"), "true");
    assert.equal(slot("multi-select-count").textContent, "2 selected");
    assert.deepEqual(slots("removable-chip").map((node) => node.textContent), ["Kitchen", "Garden"]);
    await click(option("Bedroom"));
    assert.equal(slot("multi-select-count").textContent, "3 selected");
    await click(slot("chip-remove"));
    assert.equal(slot("multi-select-count").textContent, "2 selected");
    const [clear, done] = slot("multi-select-footer").querySelectorAll("button");
    await click(clear);
    assert.equal(slot("multi-select-count").textContent, "0 selected");
    assert.equal(clear.disabled, true);
    assert.equal(document.activeElement, done);
    assert.deepEqual(opened, []);
    await click(done);
    assert.deepEqual(opened, [false]);
  });

  const pull = async (node, distance, ms) => {
    await fire(node, "pointerdown", { clientY: 0, timeStamp: 1 });
    await fire(node, "pointermove", { clientY: distance, timeStamp: ms });
    const during = slot("multi-select-content").style.transform;
    await fire(node, "pointerup", { clientY: distance, timeStamp: ms });
    return during;
  };

  test("phone: pulling the grab bar or title down far or fast closes the sheet and keeps the choice", async () => {
    for (const [part, distance, ms, closes] of [
      ["combobox-handle", 200, 2000, true],
      ["combobox-handle", 40, 50, true],
      ["combobox-sheet-title", 200, 2000, true],
      ["combobox-sheet-title", 40, 2000, false],
    ]) {
      const opened = [];
      const seen = [];
      const app = await mount(select({ defaultOpen: true, defaultValue: ["Kitchen"], onOpenChange: (open) => opened.push(open), onValueChange: (value) => seen.push(value) }));
      assert.equal(await pull(slot(part), distance, ms), `translate3d(0, ${distance}px, 0)`);
      assert.deepEqual(opened, closes ? [false] : []);
      assert.deepEqual(seen, []);
      await app.unmount();
    }
  });

  test("the list, swipeToClose={false} and the desktop panel don't move", async () => {
    const still = async (part, contentProps) => {
      const app = await mount(select({ defaultOpen: true }, {}, contentProps));
      assert.equal(await pull(slot(part), 200, 2000), undefined, part);
      await app.unmount();
    };
    await still("multi-select-list");
    await still("combobox-handle", { swipeToClose: false });
    desktop = true;
    await still("combobox-sheet-title");
  });

  test("at the limit the other options turn off and a line says why", async () => {
    desktop = true;
    const seen = [];
    await mount(select({ defaultOpen: true, max: 2, defaultValue: ["Kitchen"], onValueChange: (value) => seen.push(value) }));
    assert.equal(slot("multi-select-limit"), null);
    await click(option("Garden"));
    assert.equal(slot("multi-select-limit").textContent, "2 of 2 chosen. Take one off to choose another.");
    assert.equal(slot("multi-select-limit").parentNode.getAttribute("role"), "status");
    assert.equal(option("Bedroom").getAttribute("aria-disabled"), "true");
    assert.equal(option("Garden").getAttribute("aria-disabled"), null);
    await click(option("Bedroom"));
    await click(option("Garden"));
    assert.deepEqual(seen, [["Kitchen", "Garden"], ["Kitchen"]]);
    assert.equal(option("Bedroom").getAttribute("aria-disabled"), null);
  });

  test("the search looks in the keywords too, and the empty text knows what was typed", async () => {
    desktop = true;
    const items = [{ label: "Lamp", keywords: "LMP-1" }, { label: "Chair", keywords: "CHR-2" }];
    await mount(
      h(multi.MultiSelect, { items, defaultOpen: true },
        h(multi.MultiSelectField, { "aria-label": "Items" }),
        h(multi.MultiSelectContent, null,
          h(multi.MultiSelectEmpty, null, (query) => `Nothing for “${query}”.`),
          h(multi.MultiSelectList, null, (item) => h(multi.MultiSelectItem, { key: item.label, value: item }, item.label))))
    );
    const search = slot("combobox-input");
    await type(search, "chr");
    assert.deepEqual(texts("multi-select-item"), ["Chair"]);
    await type(search, "sofa");
    assert.equal(slot("multi-select-empty").textContent, "Nothing for “sofa”.");
  });

  test("labels change every built-in text", async () => {
    await mount(select({
      defaultOpen: true, defaultValue: ["Kitchen"], max: 1,
      labels: { selected: (n) => `${n} dipilih`, clearAll: "Hapus semua", done: "Selesai", limit: (n, m) => `${n} dari ${m}`, remove: (l) => `Hapus ${l}` },
    }));
    assert.equal(slot("multi-select-count").textContent, "1 dipilih");
    assert.equal(slot("multi-select-footer").textContent, "Hapus semuaSelesai");
    assert.equal(slot("multi-select-limit").textContent, "1 dari 1");
    assert.equal(slot("chip-remove").getAttribute("aria-label"), "Hapus Kitchen");
  });
});
