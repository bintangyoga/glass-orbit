// Tests for the form fields (field, checkbox, switch, image-upload, file-upload,
// choice-grid). The wiring between a label and its control happens in effects, so
// these render on a very small DOM below: just what react-dom and the fields touch.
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
  style = { setProperty() {}, removeProperty() {} };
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
  await React.act(() => client.createRoot(container).render(element));
  return container;
}
const tap = (el) => React.act(() => el.click());
const paint = () => React.act(() => new Promise((resolve) => setTimeout(resolve, 5)));
/** What a screen reader calls an element: the text its aria-labelledby points at. */
const nameOf = (el) => (el.getAttribute("aria-labelledby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" ");

before(async () => {
  const doc = createDocument();
  const classes = { Node, Element, HTMLElement: Element, HTMLInputElement: Element, HTMLIFrameElement: class {}, ShadowRoot: class {} };
  Object.assign(globalThis, classes, {
    document: doc,
    window: globalThis,
    IS_REACT_ACT_ENVIRONMENT: true,
    getComputedStyle: () => ({ direction: "ltr" }),
    requestAnimationFrame: (fn) => setTimeout(fn, 0),
    cancelAnimationFrame: clearTimeout,
    PointerEvent: class extends Event {},
    MouseEvent: class extends Event {},
  });
  client = await import("react-dom/client");
  server = await createServer({
    root,
    configFile: path.join(root, "vite.config.ts"),
    logLevel: "error",
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
  });
});

after(async () => {
  await server?.close();
});

const classOf = (markup, slot) => markup.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))[0].match(/class="([^"]*)"/)[1].split(" ");

describe("field", () => {
  const row = async (props, control, extra) => {
    const { Field, FieldContent, FieldLabel, FieldDescription } = await ui("field");
    const { Switch } = await ui("switch");
    return render(
      h(
        Field,
        { orientation: "horizontal", ...props },
        h(FieldContent, null, h(FieldLabel, null, "Email"), h(FieldDescription, null, "When a code is redeemed"), extra),
        control ?? h(Switch)
      )
    );
  };
  const isOn = (out) => out.querySelector("[role=switch]").getAttribute("aria-checked") === "true";

  test("a tap anywhere on a switch row flips it once", async () => {
    const out = await row();
    assert.equal(isOn(out), false);
    await tap(out.querySelector("p"));
    assert.equal(isOn(out), true, "the hint");
    await tap(out.querySelector('[data-slot="field"]'));
    assert.equal(isOn(out), false, "the empty part of the row");
    await tap(out.querySelector("label"));
    assert.equal(isOn(out), true, "the label");
    await tap(out.querySelector("[role=switch]"));
    assert.equal(isOn(out), false, "the switch");
  });

  test("the row leaves links, disabled rows and handled taps alone", async () => {
    const link = await row({}, undefined, h("a", { href: "#" }, "Learn more"));
    await tap(link.querySelector("a"));
    assert.equal(isOn(link), false);
    const disabled = await row({ disabled: true });
    await tap(disabled.querySelector("p"));
    assert.equal(isOn(disabled), false);
    const handled = await row({ onClick: (event) => event.preventDefault() });
    await tap(handled.querySelector("p"));
    assert.equal(isOn(handled), false);
  });

  test("a row inside a row flips its control once", async () => {
    const { Field, FieldItem, FieldLabel, FieldDescription } = await ui("field");
    const { Checkbox } = await ui("checkbox");
    const out = await render(
      h(Field, { orientation: "horizontal" }, h(FieldItem, null, h(Checkbox), h(FieldLabel, null, "Email"), h(FieldDescription, null, "Hint")))
    );
    await tap(out.querySelector("p"));
    assert.equal(out.querySelector("[role=checkbox]").getAttribute("aria-checked"), "true");
  });

  test("an error is an alert", async () => {
    const { Field, FieldError } = await ui("field");
    assert.match(html(h(Field, { invalid: true }, h(FieldError, null, "Enter an email"))), /role="alert"[^>]*>Enter an email/);
  });

  test("a required label says so in words, unless the control does", async () => {
    const { Field, FieldLabel } = await ui("field");
    const label = (props) => html(h(Field, null, h(FieldLabel, { required: true, ...props }, "Email")));
    assert.match(label(), /class="sr-only group-has-\[:is\(\[required\],\[aria-required=true\]\)\]\/field:hidden"> required</);
    assert.match(label({ requiredText: "wajib" }), /> wajib</);
    assert.doesNotMatch(html(h(Field, null, h(FieldLabel, null, "Email"))), /sr-only/);
  });

  test("disabled fades the label and hint once, and leaves the control to itself", async () => {
    const { Field, FieldItem, FieldLabel, FieldDescription } = await ui("field");
    const out = html(h(Field, { disabled: true }, h(FieldLabel, null, "Name"), h(FieldItem, null, h(FieldDescription, null, "Hint"))));
    for (const slot of ["field", "field-item"]) assert.ok(!classOf(out, slot).some((name) => name.includes("opacity")), slot);
    for (const slot of ["field-label", "field-description"]) assert.ok(classOf(out, slot).includes("data-[disabled]:opacity-60"), slot);
  });

  test("a group rendered into FieldSet keeps its own layout classes", async () => {
    const { Field, FieldSet } = await ui("field");
    const { RadioGroup } = await ui("radio-group");
    const classes = (render, className) => html(h(Field, null, h(FieldSet, { render, className }))).match(/role="radiogroup"[^>]*class="([^"]*)"|class="([^"]*)"[^>]*role="radiogroup"/).slice(1).join("").split(" ");
    const flex = classes(h(RadioGroup, { className: "flex gap-6" }));
    assert.ok(flex.includes("flex") && flex.includes("gap-6"));
    assert.ok(!flex.includes("grid") && !flex.includes("gap-0"), flex.join(" "));
    assert.ok(classes(h(RadioGroup)).includes("grid"), "the default stays a grid");
    assert.ok(!classes(h(RadioGroup), "flex").includes("grid"));
  });
});

describe("touch areas", () => {
  // inset is measured from inside the border, so the area is the box minus borders plus both insets
  test("checkbox and switch take taps on 44px on phones only", async () => {
    const { Checkbox } = await ui("checkbox");
    const { Switch } = await ui("switch");
    const box = classOf(html(h(Checkbox)), "checkbox");
    assert.ok(box.includes("size-[22px]") && box.includes("after:-inset-[12.5px]"));
    assert.equal(22 - 2 * 1.5 + 2 * 12.5, 44);
    const track = classOf(html(h(Switch)), "switch");
    assert.ok(track.includes("h-7") && track.includes("after:-inset-y-[9px]"));
    assert.equal(28 - 2 + 2 * 9, 44);
    const small = classOf(html(h(Switch, { size: "sm" })), "switch");
    assert.ok(small.includes("after:-inset-y-3.5") && small.includes("after:-inset-x-[7px]"));
    assert.deepEqual([18 - 2 + 2 * 14, 32 - 2 + 2 * 7], [44, 44]);
    for (const classes of [box, track, small]) assert.ok(classes.includes("after:absolute") && classes.includes("md:after:hidden"));
  });
});

describe("image-upload in a field", () => {
  const field = async (fieldProps, props) => {
    const { Field, FieldLabel, FieldDescription } = await ui("field");
    const { ImageUpload } = await ui("image-upload");
    return render(h(Field, fieldProps, h(FieldLabel, null, "Photos"), h(ImageUpload, props), h(FieldDescription, null, "Up to 5 MB")));
  };
  const photo = { id: "1", src: "https://example.com/1.jpg" };
  const pick = (out, files) => {
    const input = out.querySelector('input[type="file"]');
    input.files = files;
    return React.act(() => input.dispatchEvent(new Event("change", { bubbles: true })));
  };

  test("the label and hint are linked to the file input", async () => {
    const out = await field();
    const input = out.querySelector('input[type="file"]');
    assert.ok(input.id);
    assert.equal(out.querySelector('[data-slot="field-label"]').getAttribute("for"), input.id);
    assert.equal(nameOf(input), "Photos");
    assert.equal(input.getAttribute("aria-describedby"), out.querySelector("p").id);
  });

  test("inputId still sets the id, and the label follows it", async () => {
    const out = await field({}, { inputId: "photos" });
    assert.equal(out.querySelector('input[type="file"]').id, "photos");
    assert.equal(out.querySelector('[data-slot="field-label"]').getAttribute("for"), "photos");
  });

  test("invalid and disabled come from the field or the prop", async () => {
    for (const out of [await field({ invalid: true }), await field({}, { invalid: true })]) {
      assert.ok(out.querySelector('[data-slot="image-upload"]').hasAttribute("data-invalid"));
      assert.equal(out.querySelector('input[type="file"]').getAttribute("aria-invalid"), "true");
      const zone = out.querySelector('[data-slot="image-upload-dropzone"]').getAttribute("class");
      assert.match(zone, /border-\[var\(--orbit-destructive\)\]/);
      assert.match(zone, /border-dashed/);
    }
    for (const out of [await field({ disabled: true }, { defaultValue: [photo] }), await field({}, { disabled: true, defaultValue: [photo] })]) {
      assert.ok(out.querySelector('[data-action="remove"]').disabled);
      assert.ok(out.querySelector('input[type="file"]').disabled);
    }
  });

  test("says why a file was not added, unless onReject takes over", async () => {
    const files = [{ name: "clip.mov", type: "video/quicktime", size: 1 }, { name: "a.png", type: "image/png", size: 9 }, { name: "b.png", type: "image/png", size: 9 }];
    const alert = (out) => out.querySelector('[role="alert"]')?.textContent;
    const out = await field({}, { maxSize: 5 });
    assert.equal(alert(out), undefined);
    await pick(out, files);
    assert.equal(alert(out), "clip.mov is not an allowed type.2 files are too big.");

    let rejected;
    const own = await field({}, { maxSize: 5, onReject: (list) => (rejected = list) });
    await pick(own, files);
    assert.equal(rejected.length, 3);
    assert.equal(alert(own), undefined);

    const both = await field({}, { onReject() {}, showRejected: true, labels: { rejected: { type: ([name]) => `${name}: bukan foto`, size: () => "", count: () => "" } } });
    await pick(both, files.slice(0, 1));
    assert.equal(alert(both), "clip.mov: bukan foto");
  });
});

describe("file-upload", () => {
  const files = ["a", "b", "c"].map((id) => ({ id, name: `${id}.pdf`, status: "done" }));
  const removeButton = (out, id) => out.querySelectorAll('[data-action="remove"]').find((button) => button.getAttribute("aria-label") === `Remove ${id}.pdf`);

  test("the hidden input is out of the accessibility tree", async () => {
    const { FileUpload } = await ui("file-upload");
    assert.deepEqual(classOf(html(h(FileUpload)), "file-upload-input"), ["hidden"]);
  });

  test("removing a file moves focus to the next one, then to the trigger", async () => {
    const { FileUpload } = await ui("file-upload");
    const out = await render(h(FileUpload, { defaultValue: files }));
    const remove = async (id) => {
      const button = removeButton(out, id);
      button.focus();
      await tap(button);
      await paint();
      assert.equal(removeButton(out, id), undefined);
      return document.activeElement;
    };
    assert.equal(await remove("b"), removeButton(out, "c"));
    assert.equal(await remove("c"), out.querySelector('[data-slot="file-upload-trigger"]'));
  });

  test("focus stays when the app keeps the file", async () => {
    const { FileUpload } = await ui("file-upload");
    const out = await render(h(FileUpload, { value: files }));
    const button = removeButton(out, "a");
    button.focus();
    await tap(button);
    await paint();
    assert.equal(document.activeElement, button);
  });
});

describe("choice-grid in a field", () => {
  const grid = async () => {
    const { Field, FieldLabel } = await ui("field");
    const { ChoiceGrid, ChoiceGridItem } = await ui("choice-grid");
    return render(
      h(
        Field,
        null,
        h(FieldLabel, null, "What is it for?"),
        h(
          ChoiceGrid,
          null,
          h(ChoiceGridItem, { value: "software", description: "e.g. Canva" }, "Software"),
          h(ChoiceGridItem, { value: "ads" }, "Ads"),
          h(ChoiceGridItem, { value: "other", "aria-label": "Something else" }, "Other")
        )
      )
    );
  };

  test("the label names the group and every card keeps its own name", async () => {
    const out = await grid();
    assert.equal(nameOf(out.querySelector('[role="radiogroup"]')), "What is it for?");
    const cards = out.querySelectorAll('[role="radio"]');
    assert.deepEqual(cards.slice(0, 2).map(nameOf), ["Software", "Ads"]);
    assert.equal(document.getElementById(cards[0].getAttribute("aria-describedby")).textContent, "e.g. Canva");
    assert.equal(cards[2].getAttribute("aria-label"), "Something else");
    assert.equal(cards[2].getAttribute("aria-labelledby"), null);
  });

  test("tapping the label picks no card, tapping a card picks that card", async () => {
    const out = await grid();
    const chosen = () => out.querySelectorAll('[role="radio"]').map((card) => card.getAttribute("aria-checked"));
    await tap(out.querySelector("label"));
    assert.deepEqual(chosen(), ["false", "false", "false"]);
    await tap(out.querySelectorAll('[role="radio"]')[1]);
    assert.deepEqual(chosen(), ["false", "true", "false"]);
    const ids = out.querySelectorAll('input[type="radio"]').map((input) => input.id);
    assert.equal(new Set(ids).size, 3, "each input has its own id");
  });
});
