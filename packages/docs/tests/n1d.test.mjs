// Tests for Accordion, Collapsible, Avatar, Separator and Spinner. Markup comes from
// react-dom/server; opening, loading and waiting run on the same small DOM as t1-fields.
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const h = (...args) => React.createElement(...args);
const html = (element) => renderToStaticMarkup(element);
let server;
const ui = (name) => server.ssrLoadModule(`@registry/${name}`);

/* ── A small DOM ─────────────────────────────────────────────────────── */

class Node extends EventTarget {
  childNodes = [];
  parentNode = null;
  constructor(type, name, doc) {
    super();
    this.nodeType = type;
    this.nodeName = name;
    this.ownerDocument = doc;
  }
  get parentElement() {
    return this.parentNode?.nodeType === 1 ? this.parentNode : null;
  }
  get firstChild() {
    return this.childNodes[0] ?? null;
  }
  get lastChild() {
    return this.childNodes.at(-1) ?? null;
  }
  get nextSibling() {
    const all = this.parentNode?.childNodes ?? [];
    return all[all.indexOf(this) + 1] ?? null;
  }
  get isConnected() {
    return this.getRootNode().nodeType === 9;
  }
  getRootNode() {
    let node = this;
    while (node.parentNode) node = node.parentNode;
    return node;
  }
  insertBefore(node, ref) {
    node.parentNode?.removeChild(node);
    this.childNodes.splice(ref ? this.childNodes.indexOf(ref) : this.childNodes.length, 0, node);
    node.parentNode = this;
    return node;
  }
  appendChild(node) {
    return this.insertBefore(node, null);
  }
  removeChild(node) {
    this.childNodes.splice(this.childNodes.indexOf(node), 1);
    node.parentNode = null;
    return node;
  }
  contains(node) {
    for (; node; node = node.parentNode) if (node === this) return true;
    return false;
  }
  compareDocumentPosition(other) {
    const all = this.ownerDocument.querySelectorAll("*");
    return all.indexOf(other) > all.indexOf(this) ? 4 : 2;
  }
  get textContent() {
    return this.nodeType === 3 ? this.nodeValue : this.childNodes.map((n) => n.textContent).join("");
  }
  set textContent(text) {
    this.childNodes = [];
    if (text) this.appendChild(this.ownerDocument.createTextNode(text));
  }
  // React listens on the root: walk up by hand, capture first
  dispatchEvent(event) {
    Object.defineProperty(event, "target", { value: this, configurable: true });
    const path = [];
    for (let node = this; node; node = node.parentNode) path.push(node);
    const run = (node, capture) =>
      (node.listeners ?? []).filter((l) => l.type === event.type && l.capture === capture).forEach((l) => l.fn.call(node, event));
    path.toReversed().forEach((node) => run(node, true));
    for (const node of event.bubbles ? path : [this]) {
      if (event.cancelBubble) break;
      run(node, false);
    }
    return !event.defaultPrevented;
  }
  addEventListener(type, fn, options) {
    (this.listeners ??= []).push({ type, fn, capture: options === true || !!options?.capture });
  }
  removeEventListener() {}
}

const matchOne = (el, part) => {
  const negated = [];
  const rest = part.replace(/:not\(([^)]+)\)/g, (_, inner) => (negated.push(inner), ""));
  if (negated.some((inner) => (inner === ":disabled" ? el.disabled : matchOne(el, inner)))) return false;
  const tag = rest.match(/^[a-z]+/)?.[0];
  if (tag && el.localName !== tag) return false;
  return [...rest.matchAll(/\[([\w-]+)(?:=["']?([^"'\]]*)["']?)?\]/g)].every(([, name, value]) =>
    value === undefined ? el.hasAttribute(name) : el.getAttribute(name) === value
  );
};

class Element extends Node {
  attrs = new Map();
  style = { setProperty() {}, removeProperty() {}, getPropertyValue: () => "", getPropertyPriority: () => "" };
  scrollHeight = 80;
  scrollWidth = 200;
  constructor(tag, doc) {
    super(1, tag.toUpperCase(), doc);
    this.localName = tag;
    this.tagName = this.nodeName;
    this.namespaceURI = "http://www.w3.org/1999/xhtml";
  }
  // Accessors on the prototype, since React wraps them to notice a change
  get value() {
    return this.valueState ?? "";
  }
  set value(value) {
    this.valueState = String(value);
  }
  get checked() {
    return this.checkedState ?? false;
  }
  set checked(checked) {
    this.checkedState = checked;
  }
  getAttribute(name) {
    return this.attrs.get(name) ?? null;
  }
  setAttribute(name, value) {
    this.attrs.set(name, String(value));
  }
  removeAttribute(name) {
    this.attrs.delete(name);
  }
  hasAttribute(name) {
    return this.attrs.has(name);
  }
  get id() {
    return this.getAttribute("id") ?? "";
  }
  set id(value) {
    this.setAttribute("id", value);
  }
  get type() {
    return this.getAttribute("type") ?? "";
  }
  set type(value) {
    this.setAttribute("type", value);
  }
  get disabled() {
    return this.hasAttribute("disabled");
  }
  get dataset() {
    const data = {};
    for (const [name, value] of this.attrs)
      if (name.startsWith("data-")) data[name.slice(5).replace(/-(.)/g, (_, c) => c.toUpperCase())] = value;
    return data;
  }
  get nextElementSibling() {
    return this.nextSibling;
  }
  get labels() {
    return this.ownerDocument.querySelectorAll("label").filter((l) => l.getAttribute("for") === this.id || l.contains(this));
  }
  get validity() {
    return { valid: true };
  }
  matches(selector) {
    return selector.split(",").some((part) => matchOne(this, part.trim()));
  }
  closest(selector) {
    for (let el = this; el; el = el.parentElement) if (el.matches(selector)) return el;
    return null;
  }
  querySelectorAll(selector) {
    const all = this.childNodes.filter((n) => n.nodeType === 1);
    return all.flatMap((el) => [...(el.matches(selector) ? [el] : []), ...el.querySelectorAll(selector)]);
  }
  querySelector(selector) {
    return this.querySelectorAll(selector)[0] ?? null;
  }
  focus() {
    this.ownerDocument.activeElement = this;
  }
  // A click ticks a checkbox or radio, and a label clicks its control
  dispatchEvent(event) {
    if (event.type !== "click") return super.dispatchEvent(event);
    if (this.disabled) return false;
    const was = this.checkedState;
    if (this.type === "checkbox" || this.type === "radio") this.checkedState = this.type === "radio" || !was;
    const done = super.dispatchEvent(event);
    if (!done) this.checkedState = was;
    if (done && this.localName === "label") document.getElementById(this.getAttribute("for"))?.click();
    return done;
  }
  click() {
    this.dispatchEvent(new Event("click", { bubbles: true, cancelable: true }));
  }
}

function createDocument() {
  const doc = new Node(9, "#document", null);
  doc.createElement = (tag) => new Element(tag, doc);
  doc.createElementNS = (_, tag) => new Element(tag, doc);
  const text = (type, name) => (value) => Object.assign(new Node(type, name, doc), { nodeValue: value, data: value });
  doc.createTextNode = text(3, "#text");
  doc.createComment = text(8, "#comment");
  doc.documentElement = doc.appendChild(doc.createElement("html"));
  doc.body = doc.documentElement.appendChild(doc.createElement("body"));
  doc.activeElement = doc.body;
  doc.defaultView = globalThis;
  doc.querySelectorAll = (selector) => doc.documentElement.querySelectorAll(selector);
  doc.getElementById = (id) => doc.querySelectorAll(`[id="${id}"]`)[0] ?? null;
  doc.getSelection = () => null;
  return doc;
}

let client;
async function render(element) {
  const container = document.body.appendChild(document.createElement("div"));
  const reactRoot = client.createRoot(container);
  await React.act(() => reactRoot.render(element));
  container.rerender = (next) => React.act(() => reactRoot.render(next));
  return container;
}
const tap = (el) => React.act(() => el.click());
const wait = (ms) => React.act(() => new Promise((resolve) => setTimeout(resolve, ms)));
const slot = (out, name) => out.querySelector(`[data-slot="${name}"]`);
const count = (markup, pattern) => (markup.match(new RegExp(pattern, "g")) ?? []).length;
/** Text without what is hidden from screen readers */
const heard = (markup) => {
  const parts = markup.split(/(<[^>]+>)/);
  let hidden = 0;
  let text = "";
  for (const part of parts) {
    if (/^<(img|input|br|hr)/.test(part)) text += part.match(/alt="([^"]*)"/)?.[1] ?? "";
    else if (part.startsWith("</")) hidden = Math.max(0, hidden - 1);
    else if (part.startsWith("<")) hidden = hidden || /aria-hidden="true"/.test(part) ? hidden + 1 : 0;
    else if (!hidden) text += part;
  }
  return text;
};

/** Photos: the last one asked for, to load or fail by hand */
let photo;

before(async () => {
  const doc = createDocument();
  const classes = { Node, Element, HTMLElement: Element, HTMLInputElement: Element, HTMLIFrameElement: class {}, ShadowRoot: class {} };
  Object.assign(globalThis, classes, {
    document: doc,
    window: globalThis,
    IS_REACT_ACT_ENVIRONMENT: true,
    getComputedStyle: () => ({ direction: "ltr", animationName: "none", animationDuration: "0s", transitionDuration: "0s" }),
    requestAnimationFrame: (fn) => setTimeout(fn, 0),
    cancelAnimationFrame: clearTimeout,
    PointerEvent: class extends Event {},
    MouseEvent: class extends Event {},
    Image: class {
      constructor() {
        photo = this;
      }
    },
  });
  client = await import("react-dom/client");
  server = await createServer({
    root,
    configFile: path.join(root, "vite.config.ts"),
    logLevel: "error",
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
    // The router as the pages see it (node would resolve another copy of its build)
    plugins: [
      {
        name: "test-router",
        resolveId: (id) => (id === "/test-router" ? id : undefined),
        load: (id) => (id === "/test-router" ? 'export { MemoryRouter } from "react-router";' : undefined),
      },
    ],
  });
});

after(async () => {
  await server?.close();
});

describe("accordion", () => {
  test("bare words next to an icon or a badge become the title", async () => {
    const { Accordion, AccordionItem, AccordionTrigger } = await ui("accordion");
    const label = (...children) => {
      const out = html(h(Accordion, null, h(AccordionItem, { value: "a" }, h(AccordionTrigger, null, ...children))));
      return out.match(/data-slot="accordion-label"[^>]*>(.*?)<\/span><svg xmlns/)?.[1] ?? out;
    };
    assert.match(label("Status ", h("b", null, "2")), /^<span data-slot="accordion-title"[^>]*>Status <\/span><b>2<\/b>/);
    assert.match(label(h("i"), " Delivery"), /^<i><\/i><span data-slot="accordion-title"[^>]*> Delivery<\/span>/);
    assert.match(label("a ", h("b", null, "b"), " c"), /^<span data-slot="accordion-title"[^>]*>a <b>b<\/b> c<\/span>/);
  });

  const list = async (props, item = {}) => {
    const a = await ui("accordion");
    return h(
      a.Accordion,
      props,
      ["one", "two"].map((value) =>
        h(
          a.AccordionItem,
          { key: value, value, ...(value === "two" ? item : {}) },
          h(a.AccordionTrigger, null, `Question ${value}`),
          h(a.AccordionPanel, null, `Answer ${value}`)
        )
      )
    );
  };

  test("each header is a button in an h3, and the open panel is a region it names", async () => {
    const out = html(await list({ defaultValue: ["one"] }));
    assert.equal(count(out, "<h3[^>]*><button"), 2);
    assert.match(out, /aria-expanded="true"/);
    const id = out.match(/<button[^>]* id="([^"]+)"/)[1];
    assert.match(out, new RegExp(`role="region"[^>]*aria-labelledby="${id}"|aria-labelledby="${id}"[^>]*role="region"`));
    assert.match(out, /Answer one/);
    assert.doesNotMatch(out, /Answer two/);
    assert.equal(count(html(await list({ headingLevel: 2 })), "<h2[^>]*><button"), 2);
  });

  test("text alone becomes the title; parts stay as they are", async () => {
    const { Accordion, AccordionItem, AccordionTrigger, AccordionTitle, AccordionHint } = await ui("accordion");
    const trigger = (...children) => html(h(Accordion, null, h(AccordionItem, null, h(AccordionTrigger, null, ...children))));
    assert.match(trigger("Returns, ", 30, " days"), /data-slot="accordion-title"[^>]*>Returns, 30 days</);
    const parts = trigger(h(AccordionTitle, null, "Status"), h(AccordionHint, null, "Paid"), h("b", null, 2));
    assert.equal(count(parts, 'data-slot="accordion-title"'), 1);
    assert.match(parts, /Status<\/span><span[^>]*accordion-hint[^>]*>Paid<\/span><b>2<\/b>/);
  });

  test("one item at a time by default, and it closes again", async () => {
    const out = await render(await list({}));
    const [one, two] = out.querySelectorAll("button");
    const open = () => out.querySelectorAll('[role="region"]').map((el) => el.textContent);
    await tap(one);
    assert.deepEqual(open(), ["Answer one"]);
    await tap(two);
    await wait(5);
    assert.deepEqual(open(), ["Answer two"]);
    await tap(two);
    await wait(5);
    assert.deepEqual(open(), []);
  });

  test("multiple keeps several open, and a disabled item stays shut", async () => {
    const several = await render(await list({ multiple: true }));
    for (const button of several.querySelectorAll("button")) await tap(button);
    assert.equal(several.querySelectorAll('[role="region"]').length, 2);
    const disabled = await render(await list({}, { disabled: true }));
    await tap(disabled.querySelectorAll("button")[1]);
    assert.equal(disabled.querySelectorAll('[role="region"]').length, 0);
  });

  test("a controlled value only changes from outside, and is an array", async () => {
    const calls = [];
    const props = { value: ["one"], onValueChange: (value) => calls.push(value) };
    const out = await render(await list(props));
    await tap(out.querySelectorAll("button")[1]);
    assert.deepEqual(calls, [["two"]]);
    assert.equal(slot(out, "accordion-panel").textContent, "Answer one");
    await out.rerender(await list({ ...props, value: ["two"] }));
    await wait(5);
    assert.equal(slot(out, "accordion-panel").textContent, "Answer two");
  });

  test("hiddenUntilFound keeps closed panels in the page, findable, and a match opens them", async () => {
    const out = await render(await list({ hiddenUntilFound: true }));
    const panel = slot(out, "accordion-panel");
    assert.equal(panel.getAttribute("hidden"), "until-found");
    await React.act(() => panel.dispatchEvent(new Event("beforematch")));
    assert.equal(out.querySelector("button").getAttribute("aria-expanded"), "true");
    await wait(5);
  });

  test("glass={false} is solid, and plain has no surface or side padding", async () => {
    const off = html(await list({ glass: false }));
    assert.match(off, /data-orbit-glass="off"/);
    assert.doesNotMatch(off, /backdrop-blur/);
    assert.match(html(await list({})), /backdrop-blur-xl/);
    const plain = html(await list({ variant: "plain", defaultValue: ["one"] }));
    assert.doesNotMatch(plain, /backdrop-blur|shadow-|px-4/);
  });

  test("the height and the fade follow the accordion variable, and stop with reduced motion", async () => {
    const out = html(await list({ defaultValue: ["one"] }));
    const panel = out.match(/<div[^>]*data-slot="accordion-panel"[^>]*>/)[0];
    assert.match(panel, /h-\[var\(--accordion-panel-height\)\]/);
    assert.match(panel, /--orbit-duration-accordion,220ms/);
    assert.match(panel, /motion-reduce:transition-none/);
  });
});

describe("collapsible", () => {
  test("opens and closes, with a label for each state", async () => {
    const { Collapsible, CollapsibleTrigger, CollapsiblePanel } = await ui("collapsible");
    const calls = [];
    const out = await render(
      h(
        Collapsible,
        { onOpenChange: (open) => calls.push(open) },
        h(CollapsiblePanel, { className: "px-4" }, "Weight"),
        h(CollapsibleTrigger, { openLabel: "Show fewer" }, "Show more")
      )
    );
    const button = out.querySelector("button");
    assert.equal(slot(out, "collapsible-panel"), null);
    const [closed, open] = button.childNodes;
    assert.equal(closed.textContent, "Show more");
    assert.match(closed.getAttribute("class"), /group-data-\[panel-open\]\/collapsible-trigger:hidden/);
    assert.equal(open.textContent, "Show fewer");
    assert.match(open.getAttribute("class"), /^hidden /);
    await tap(button);
    assert.equal(button.getAttribute("aria-expanded"), "true");
    assert.ok(button.hasAttribute("data-panel-open"));
    assert.equal(button.getAttribute("aria-controls"), slot(out, "collapsible-panel").id);
    assert.match(slot(out, "collapsible-content").getAttribute("class"), /px-4/);
    await tap(button);
    await wait(5);
    assert.equal(slot(out, "collapsible-panel"), null);
    assert.deepEqual(calls, [true, false]);
  });

  test("unstyled leaves the look to your own button", async () => {
    const { Collapsible, CollapsibleTrigger } = await ui("collapsible");
    const { Button } = await ui("button");
    const out = html(
      h(Collapsible, null, h(CollapsibleTrigger, { variant: "unstyled", render: h(Button, { variant: "outline" }) }, "Note"))
    );
    assert.equal(count(out, "<button"), 1);
    assert.match(out, /data-variant="outline"/);
    assert.match(out, /aria-expanded="false"/);
    assert.doesNotMatch(out, /w-full|border-t /);
    assert.match(html(h(Collapsible, null, h(CollapsibleTrigger, null, "More"))), /border-t /);
  });
});

describe("docs pages", () => {
  // As on the server, where the pages are rendered ahead: no document
  const dom = {};
  before(() => {
    for (const key of ["document", "window"]) {
      dom[key] = globalThis[key];
      delete globalThis[key];
    }
  });
  after(() => Object.assign(globalThis, dom));

  test("render with their previews", async () => {
    const { MemoryRouter } = await server.ssrLoadModule("/test-router");
    for (const name of ["accordion", "collapsible"]) {
      const { default: Page } = await server.ssrLoadModule(`/src/pages/docs/components/${name}.tsx`);
      const out = html(h(MemoryRouter, { initialEntries: [`/docs/components/${name}`] }, h(Page)));
      assert.match(out, /<h1/, name);
      assert.match(out, new RegExp(`data-slot="${name}"`), name);
    }
  });
});
