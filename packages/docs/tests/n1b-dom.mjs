// The small stand-in DOM from t1-fields.test.mjs, plus forms and a text cursor:
// just what react-dom, Base UI and Input Group touch.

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
  get form() {
    return this.closest("form");
  }
  // Text inputs: the cursor
  setSelectionRange(start, end) {
    this.selectionStart = start;
    this.selectionEnd = end;
  }
  select() {
    this.setSelectionRange(0, this.value.length);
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
    if (done && this.localName === "label") this.ownerDocument.getElementById(this.getAttribute("for"))?.click();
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
  doc.oninput = null;
  doc.defaultView = globalThis;
  doc.querySelectorAll = (selector) => doc.documentElement.querySelectorAll(selector);
  doc.getElementById = (id) => doc.querySelectorAll(`[id="${id}"]`)[0] ?? null;
  doc.getSelection = () => null;
  return doc;
}

/** Puts the DOM on globalThis. Call it before react-dom/client is imported. */
export function installDom() {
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
}
