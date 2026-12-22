// CurrencyInput, Combobox and RadioGroup: logic and server render (see registry.test.mjs for the setup).
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let server;
const ui = (name) => server.ssrLoadModule(`@registry/${name}`);
const h = (...args) => React.createElement(...args);
const html = (element) => renderToStaticMarkup(element);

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

after(async () => {
  await server?.close();
});

describe("currency-input: decimals", () => {
  test("drops the cents of pasted amounts, whatever the locale", async () => {
    const { parseCurrencyInput } = await ui("currency-input");
    const cases = {
      "Rp 1.250.000,00": 1250000,
      "Rp. 1.250.000,50": 1250000,
      "1,250,000.00": 1250000,
      "$1,250.75": 1250,
      "US$ 1250.00": 1250,
      "1 250,00 €": 1250,
      "1’250.00": 1250,
      "1.250.000.00": 1250000,
      "1250.000": 1250,
      "Rp 1.250.000,00\n": 1250000,
      "1.25": 1,
      "1,5": 1,
      "0,250": 0,
    };
    for (const [text, value] of Object.entries(cases)) assert.equal(parseCurrencyInput(text), value, text);
  });

  test("keeps thousands as thousands", async () => {
    const { parseCurrencyInput } = await ui("currency-input");
    const cases = { "1.250": 1250, "1,250": 1250, "12.500": 12500, "1.250.000": 1250000, "Rp 1.250.000,-": 1250000, "12,34,567": 1234567 };
    for (const [text, value] of Object.entries(cases)) assert.equal(parseCurrencyInput(text), value, text);
  });

  test("typing and deleting never read a separator as decimals", async () => {
    const { readCurrencyEdit } = await ui("currency-input");
    // "1.250" plus a 0 at the end, a 9 in the middle, a backspace, a typed comma
    assert.deepEqual(readCurrencyEdit("1.2500", 6, null), { value: 12500, digitsBefore: 5 });
    assert.deepEqual(readCurrencyEdit("19.250", 2, null), { value: 19250, digitsBefore: 2 });
    assert.deepEqual(readCurrencyEdit("1.25", 4, null), { value: 125, digitsBefore: 3 });
    assert.deepEqual(readCurrencyEdit("1.250,", 6, null), { value: 1250, digitsBefore: 4 });
    assert.deepEqual(readCurrencyEdit("", 0, null), { value: null, digitsBefore: 0 });
  });

  test("a pasted piece loses its decimals, the text around it stays", async () => {
    const { readCurrencyEdit } = await ui("currency-input");
    assert.deepEqual(readCurrencyEdit("Rp 1.250.000,00", 15, 0), { value: 1250000, digitsBefore: 7 });
    assert.deepEqual(readCurrencyEdit("1.250000", 8, 5), { value: 1250000, digitsBefore: 7 });
    assert.deepEqual(readCurrencyEdit("51.250,00.000", 9, 1), { value: 51250000, digitsBefore: 5 });
  });
});

describe("combobox", () => {
  const product = { id: "p1", name: "Tomato sleepsuit", sku: "SS-TMT" };
  const posted = async (props) => {
    const m = await ui("combobox");
    const out = html(h(m.Combobox, { name: "product", items: [], ...props }, h(m.ComboboxTrigger, { "aria-label": "Product" })));
    return [...out.matchAll(/<input[^>]*>/g)].map(([tag]) => tag).filter((tag) => /name="product"/.test(tag)).map((tag) => /value="([^"]*)"/.exec(tag)?.[1]);
  };

  test("a form posts the item's value or id, not the item as JSON", async () => {
    const itemToStringLabel = (p) => p.name;
    assert.deepEqual(await posted({ defaultValue: product, itemToStringLabel }), ["p1"]);
    assert.deepEqual(await posted({ defaultValue: { value: 7, name: "Seven" }, itemToStringLabel }), ["7"]);
    assert.deepEqual(await posted({ defaultValue: [product], multiple: true, itemToStringLabel }), ["p1"]);
    assert.deepEqual(await posted({ defaultValue: "Red" }), ["Red"]);
    assert.deepEqual(await posted({ defaultValue: product, itemToStringLabel, itemToStringValue: (p) => p.sku }), ["SS-TMT"]);
  });

  test("form value of items without a value or id", async () => {
    const { comboboxFormValue } = await ui("combobox");
    assert.equal(comboboxFormValue({ sku: "SS" }), '{"sku":"SS"}');
    assert.equal(comboboxFormValue({ value: null, label: "Any" }), '{"value":null,"label":"Any"}');
    assert.equal(comboboxFormValue({ id: 0 }), "0");
    assert.equal(comboboxFormValue(null), "");
  });

  test("the search looks in the label and the keywords", async () => {
    const { matchesKeywords } = await ui("combobox");
    const contains = (text, query) => text.toLowerCase().includes(query.toLowerCase());
    assert.equal(matchesKeywords("SS-TMT", "tmt", contains), true);
    assert.equal(matchesKeywords(["SS-TMT", "8991234"], "8991", contains), true);
    assert.equal(matchesKeywords("SS-TMT", "bib", contains), false);
    assert.equal(matchesKeywords(undefined, "bib", contains), false);
  });
});

describe("radio-group", () => {
  test("options sit side by side when FieldSet gets the flex classes", async () => {
    const { Field, FieldSet } = await ui("field");
    const { RadioGroup } = await ui("radio-group");
    const out = html(h(Field, null, h(FieldSet, { className: "flex flex-wrap gap-x-6", render: h(RadioGroup) })));
    const classes = /role="radiogroup"[^>]*class="([^"]*)"|class="([^"]*)"[^>]*role="radiogroup"/.exec(out);
    const list = (classes?.[1] ?? classes?.[2] ?? "").split(" ");
    assert.ok(list.includes("flex"), out);
    assert.ok(!list.includes("grid"), out);
  });

  test("the docs example puts them there", async () => {
    const { render } = await server.ssrLoadModule("@/entry-server");
    const { html: out } = render("/docs/components/radio-group");
    const groups = [...out.matchAll(/<[^>]*role="radiogroup"[^>]*>/g)].map(([tag]) => tag);
    assert.equal(groups.length, 3);
    assert.match(groups[2], /class="[^"]*\bflex flex-wrap\b/);
    assert.doesNotMatch(groups[2], /[" ]grid[" ]/);
  });

  test("the edited docs pages render", async () => {
    const { render } = await server.ssrLoadModule("@/entry-server");
    assert.match(render("/docs/components/combobox").html, /Pick a product/);
    assert.match(render("/docs/components/currency-input").html, /value="125\.000"/);
  });

  test("only options in a FieldItem get the 44px touch area", async () => {
    const { radioVariants } = await ui("radio-group");
    assert.match(radioVariants(), /max-md:group-data-\[slot=field-item\]\/item:after:absolute/);
    assert.doesNotMatch(radioVariants(), /(^| )after:/);
  });
});
