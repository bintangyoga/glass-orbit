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

describe("avatar", () => {
  test("initials: the first and last word, letters only", async () => {
    const { avatarInitials } = await ui("avatar");
    assert.equal(avatarInitials("Ada Park"), "AP");
    assert.equal(avatarInitials("  mary ann  smith "), "MS");
    assert.equal(avatarInitials("Cher"), "C");
    assert.equal(avatarInitials("Ada (Ops)"), "AO");
    assert.equal(avatarInitials("Élodie Ñuñez"), "ÉÑ");
    assert.equal(avatarInitials("王小明"), "王");
    assert.equal(avatarInitials("Ada 🎉"), "A");
    assert.equal(avatarInitials("—"), "");
    assert.equal(avatarInitials(""), "");
  });

  test("a name keeps its tint, whatever its case or spacing, and all six are used", async () => {
    const { avatarTint } = await ui("avatar");
    assert.equal(avatarTint("Ada Park"), "blue");
    assert.equal(avatarTint(" ada  PARK "), "blue");
    assert.equal(avatarTint("Noor Hadi"), "violet");
    assert.equal(avatarTint("Leo Marsh"), "amber");
    const seen = new Set(Array.from({ length: 60 }, (_, i) => avatarTint(`Person ${i}`)));
    assert.equal(seen.size, 6);
  });

  test("the tints read at 4.5:1 or more on both default themes", async () => {
    const { avatarVariants } = await ui("avatar");
    const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const mix = (a, b, part) => a.map((v, i) => v * part + b[i] * (1 - part));
    const light = (c) => {
      const [r, g, b] = c.map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    for (const tone of ["blue", "teal", "green", "amber", "rose", "violet"]) {
      const classes = avatarVariants({ tone });
      assert.match(classes, /tint\)_18%,var\(--orbit-background/);
      assert.match(classes, /tint\)_60%,var\(--orbit-foreground/);
      const hue = rgb(classes.match(new RegExp(`--orbit-avatar-${tone},(#[0-9a-f]{6})`))[1]);
      for (const [page, ink] of [["#ffffff", "#0a0a0f"], ["#0a0a0f", "#fafafa"]]) {
        const pair = [light(mix(hue, rgb(page), 0.18)), light(mix(hue, rgb(ink), 0.6))].sort((a, b) => b - a);
        const ratio = (pair[0] + 0.05) / (pair[1] + 0.05);
        assert.ok(ratio >= 4.5, `${tone} on ${page}: ${ratio.toFixed(2)}`);
      }
    }
  });

  test("the name is read once, then the status", async () => {
    const { Avatar, AvatarStatus, AvatarFallback } = await ui("avatar");
    assert.equal(heard(html(h(Avatar, { name: "Ada Park", status: "online" }))), "Ada Park, online");
    assert.equal(heard(html(h(Avatar, { name: "Ada Park", alt: "", status: "busy", statusLabel: "sibuk" }))), "sibuk");
    assert.equal(heard(html(h(Avatar, { name: "Ada Park", alt: "" }))), "");
    assert.equal(heard(html(h(Avatar))), "");
    const parts = html(h(Avatar, { name: "Ada Park" }, h(AvatarFallback, null, "AP"), h(AvatarStatus, { status: "away" })));
    assert.equal(heard(parts), "Ada Park, away");
    assert.equal(count(parts, 'data-slot="avatar-fallback"'), 1);
  });

  test("an icon takes the place of the initials and is neutral, unless you choose a tone", async () => {
    const { Avatar } = await ui("avatar");
    const store = html(h(Avatar, { name: "Harbour Goods" }, h("svg", { id: "store" })));
    assert.match(store, /id="store"/);
    assert.doesNotMatch(store, />HG</);
    assert.doesNotMatch(store, /--orbit-avatar-tint/);
    assert.equal(heard(store), "Harbour Goods");
    assert.match(html(h(Avatar, { tone: "rose" }, h("svg"))), /--orbit-avatar-rose/);
    assert.match(html(h(Avatar)), /<svg/);
    assert.doesNotMatch(html(h(Avatar, { name: "Ada Park", tone: "neutral" })), /--orbit-avatar-tint/);
  });

  test("the fallback shows until the photo loads, and when it fails", async () => {
    const { Avatar } = await ui("avatar");
    const out = await render(h(Avatar, { name: "Ada Park", src: "/ada.jpg" }));
    assert.equal(slot(out, "avatar-image"), null);
    assert.ok(slot(out, "avatar-fallback"));
    await React.act(() => photo.onload());
    assert.equal(slot(out, "avatar-image").getAttribute("alt"), "Ada Park");
    assert.equal(slot(out, "avatar-fallback"), null);

    const failed = await render(h(Avatar, { name: "Ada Park", src: "/gone.jpg" }));
    await React.act(() => photo.onerror());
    assert.equal(slot(failed, "avatar-image"), null);
    assert.ok(slot(failed, "avatar-fallback"));
  });

  test("a group shows max people and counts the rest", async () => {
    const { Avatar, AvatarGroup, AvatarGroupCount } = await ui("avatar");
    const people = ["Ada Park", "Noor Hadi", "Leo Marsh"].map((name) => h(Avatar, { key: name, name }));
    const group = (props, ...extra) => html(h(AvatarGroup, props, people, ...extra));

    const two = group({ max: 2, size: "sm", "aria-label": "Team" });
    assert.match(two, /^<ul[^>]*role="list"[^>]*aria-label="Team"/);
    assert.equal(count(two, "<li"), 3);
    assert.equal(count(two, 'data-slot="avatar" data-size="sm"'), 2);
    assert.match(two, /aria-hidden="true">\+1</);
    assert.ok(heard(two).endsWith("1 more person"));

    assert.match(group({ max: 2, total: 6 }), /\+4<.*4 more people/);
    assert.match(group({ max: 2, moreLabel: (n) => `${n} lainnya` }), />1 lainnya</);
    assert.doesNotMatch(group({}), /avatar-group-count/);

    const button = group({ max: 1 }, h(AvatarGroupCount, { render: h("button", { type: "button" }) }));
    assert.equal(count(button, 'data-slot="avatar-group-count"'), 1);
    assert.match(button, /<li[^>]*><button[^>]*type="button"[^>]*>.*\+2</);
    assert.doesNotMatch(group({}, h(AvatarGroupCount)), /avatar-group-count/);
  });

  test("render makes it a link", async () => {
    const { Avatar } = await ui("avatar");
    const link = html(h(Avatar, { name: "Noor Hadi", render: h("a", { href: "/noor" }) }));
    assert.match(link, /^<a [^>]*href="\/noor"/);
    assert.equal(heard(link), "Noor Hadi");
  });
});

describe("separator", () => {
  test("is a separator with its orientation, unless decorative", async () => {
    const { Separator } = await ui("separator");
    assert.match(html(h(Separator)), /role="separator"[^>]*aria-orientation="horizontal"/);
    const vertical = html(h(Separator, { orientation: "vertical", inset: true, className: "h-5 self-center" }));
    assert.match(vertical, /aria-orientation="vertical"/);
    assert.match(vertical, /w-px/);
    assert.match(vertical, /h-5 self-center/);
    assert.doesNotMatch(vertical, /self-stretch|margin-inline/);
    const decorative = html(h(Separator, { decorative: true }));
    assert.match(decorative, /aria-hidden="true"/);
    assert.doesNotMatch(decorative, /role="separator"|aria-orientation/);
  });

  test("text is read, and only the lines are hidden", async () => {
    const { Separator } = await ui("separator");
    const or = html(h(Separator, null, "or"));
    assert.doesNotMatch(or, /role=/);
    assert.equal(heard(or), "or");
    assert.equal(count(or, 'data-slot="separator-line"'), 2);
    const start = html(h(Separator, { align: "start" }, "Yesterday"));
    assert.match(start, /Yesterday<\/span><span[^>]*separator-line/);
    assert.equal(count(start, 'data-slot="separator-line"'), 1);
    assert.match(html(h(Separator, { align: "end" }, "Now")), /separator-line"[^>]*><\/span><span[^>]*>Now/);
    assert.match(html(h(Separator, { render: h("li") }, "or")), /^<li/);
  });

  test("inset follows its variable", async () => {
    const { Separator } = await ui("separator");
    const out = html(h(Separator, { inset: true, style: { "--orbit-separator-inset": "68px 0px" } }));
    assert.match(out, /\[margin-inline:var\(--orbit-separator-inset,1rem\)\]/);
    assert.match(out, /style="--orbit-separator-inset:68px 0px"/);
    assert.doesNotMatch(out, /w-full/);
  });
});

describe("spinner", () => {
  test("is a status that says Loading, or the label", async () => {
    const { Spinner } = await ui("spinner");
    const plain = html(h(Spinner));
    assert.match(plain, /^<span role="status"/);
    assert.match(plain, /class="sr-only">Loading</);
    assert.match(html(h(Spinner, { label: "Checking stock" })), /data-slot="spinner-label">Checking stock</);
    assert.match(html(h(Spinner, { label: "Memuat", hideLabel: true })), /class="sr-only">Memuat</);
  });

  test("sm is the ring in Button", async () => {
    const { Spinner } = await ui("spinner");
    const { Button } = await ui("button");
    const ring = (markup) => markup.match(/<svg.*?<\/svg>/)[0];
    const shapes = (markup) => ring(markup).replace(/^<svg[^>]*>/, "").toLowerCase();
    const button = html(h(Button, { loading: true }, "Save"));
    assert.equal(shapes(html(h(Spinner, { size: "sm" }))), shapes(button));
    assert.match(ring(html(h(Spinner, { size: "sm" }))), /viewBox="0 0 16 16"/);
    assert.match(html(h(Spinner, { size: "lg" })), /viewBox="0 0 40 40".*stroke-width="3"/);
  });

  test("a delay keeps the space but says nothing until it is over", async () => {
    const { Spinner } = await ui("spinner");
    assert.equal(heard(html(h(Spinner, { layout: "center", label: "Loading orders" }))), "");
    assert.equal(heard(html(h(Spinner, { layout: "center", delay: 0, label: "Loading orders" }))), "Loading orders");
    assert.equal(heard(html(h(Spinner, { label: "Checking stock" }))), "Checking stock");
    const out = await render(h(Spinner, { delay: 20, label: "Checking stock" }));
    assert.ok(slot(out, "spinner-wait"));
    await wait(40);
    assert.equal(slot(out, "spinner-wait"), null);
    assert.equal(slot(out, "spinner").textContent, "Checking stock");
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
    for (const name of ["accordion", "collapsible", "avatar", "separator", "spinner"]) {
      const { default: Page } = await server.ssrLoadModule(`/src/pages/docs/components/${name}.tsx`);
      const out = html(h(MemoryRouter, { initialEntries: [`/docs/components/${name}`] }, h(Page)));
      assert.match(out, /<h1/, name);
      assert.match(out, new RegExp(`data-slot="${name}"`), name);
    }
  });
});
