// DropdownMenu's action sheet and Print pages that run on. Same setup as registry.test.mjs.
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
const count = (text, pattern) => (text.match(pattern) ?? []).length;

before(async () => {
  server = await createServer({
    root,
    configFile: path.join(root, "vite.config.ts"),
    logLevel: "error",
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
  });
});

after(async () => {
  await server?.close();
});

describe("dropdown menu sheet", () => {
  test("arrow keys, Home and End move between items", async () => {
    const { moveIndex } = await ui("dropdown-menu");
    assert.equal(moveIndex("ArrowDown", 0, 3), 1);
    assert.equal(moveIndex("ArrowDown", 2, 3), 0);
    assert.equal(moveIndex("ArrowUp", 0, 3), 2);
    assert.equal(moveIndex("ArrowUp", 2, 3), 1);
    assert.equal(moveIndex("Home", 2, 3), 0);
    assert.equal(moveIndex("End", 0, 3), 2);
    assert.equal(moveIndex("Tab", 0, 3), -1);
    assert.equal(moveIndex("ArrowDown", 0, 0), -1);
    // From the sheet itself or its Cancel button
    assert.equal(moveIndex("ArrowDown", -1, 3), 0);
    assert.equal(moveIndex("ArrowUp", -1, 3, false), 2);
    assert.equal(moveIndex("ArrowDown", 2, 3, false), 2);
    assert.equal(moveIndex("ArrowUp", 0, 3, false), 0);
  });

  test("typing finds an item", async () => {
    const { matchIndex } = await ui("dropdown-menu");
    const items = ["Edit", "Duplicate", " Delete", "Download as PDF"];
    assert.equal(matchIndex(items, "d", 0), 1);
    assert.equal(matchIndex(items, "d", 1), 2);
    assert.equal(matchIndex(items, "ddd", 3), 1);
    assert.equal(matchIndex(items, "de", 1), 2);
    assert.equal(matchIndex(items, "Download a", 3), 3);
    assert.equal(matchIndex(items, "x", 0), -1);
  });

  test("a disabled radio group disables its items", async () => {
    const { DropdownMenu, DropdownMenuRadioGroup, DropdownMenuRadioItem } = await ui("dropdown-menu");
    const group = (disabled) =>
      html(
        h(DropdownMenu, { layout: "sheet" },
          h(DropdownMenuRadioGroup, { value: "a", disabled },
            h(DropdownMenuRadioItem, { value: "a" }, "A"),
            h(DropdownMenuRadioItem, { value: "b" }, "B")))
      );
    assert.equal(count(group(true), /<button[^>]* disabled=""/g), 2);
    assert.equal(count(group(false), /<button[^>]* disabled=""/g), 0);
  });

  test("a disabled link has no href, no focus and blocks clicks", async () => {
    const { DropdownMenu, DropdownMenuItem } = await ui("dropdown-menu");
    const sheet = (props, ...children) =>
      html(h(DropdownMenu, { layout: "sheet" }, h(DropdownMenuItem, props, ...children)));
    const link = h("a", { href: "/billing" }, "Billing");
    for (const out of [sheet({ disabled: true, asChild: true }, link), sheet({ disabled: true, render: link })]) {
      assert.match(out, /^<a [^>]*>Billing<\/a>$/);
      assert.doesNotMatch(out, /href|<a[^>]* disabled=/);
      assert.match(out, /aria-disabled="true"/);
      assert.match(out, /data-disabled=""/);
      assert.match(out, /tabindex="-1"/i);
    }
    assert.match(sheet({ asChild: true }, link), /href="\/billing"/);

    // A router's Link keeps its href, so the click is stopped before any handler sees it
    let props;
    const RouterLink = (p) => ((props = p), h("a", { href: p.to }));
    sheet({ disabled: true, render: h(RouterLink, { to: "/billing" }) });
    const calls = [];
    props.onClickCapture({ preventDefault: () => calls.push("prevent"), stopPropagation: () => calls.push("stop") });
    assert.deepEqual(calls, ["prevent", "stop"]);
    assert.match(sheet({ disabled: true }, "Plain"), /<button[^>]* disabled=""/);
  });
});

describe("print pages that run on", () => {
  const card = (n) => h("div", { key: n }, `Card ${n}`);
  const cards = (n) => Array.from({ length: n }, (_, i) => card(i));

  test("counts the sheets only when the edge would cut content off", async () => {
    const { sheetsNeeded, MM_TO_PX } = await ui("print");
    const mm = (value) => value * MM_TO_PX;
    assert.equal(sheetsNeeded(mm(148), mm(148), 148, 7), 0);
    assert.equal(sheetsNeeded(mm(148), mm(154), 148, 7), 0); // still inside the bottom margin
    assert.equal(sheetsNeeded(mm(148), mm(160), 148, 7), 2);
    assert.equal(sheetsNeeded(mm(148), mm(14 + 134 * 3), 148, 7), 3);
    assert.equal(sheetsNeeded(mm(150), mm(300), 150, 0), 2);
    assert.equal(sheetsNeeded(mm(20), mm(100), 20, 10), 1); // margins leave no room: no endless count
  });

  test("a grid with more cards than fit fills more full sheets", async () => {
    const { PrintArea, PrintPage, PrintGrid } = await ui("print");
    const area = (n) =>
      html(h(PrintArea, { id: "codes", margin: 10 }, h(PrintPage, { id: "page" }, h(PrintGrid, { columns: 2, rows: 4 }, cards(n)))));
    assert.equal(count(area(8), /data-slot="print-page"/g), 1);
    const out = area(10);
    const pages = out.split('data-slot="print-page"').slice(1);
    assert.deepEqual(pages.map((page) => count(page, /print-grid-cell/g)), [8, 2]);
    assert.equal(count(out, /repeat\(4, minmax\(0, 1fr\)\)/g), 2);
    assert.equal(count(out, /height:297mm/g), 2);
    assert.equal(count(out, /id="page"/g), 1);
  });

  test("next to a heading the grid grows by whole rows", async () => {
    const { PrintArea, PrintPage, PrintGrid } = await ui("print");
    const out = html(
      h(PrintArea, { id: "codes", margin: 10 }, h(PrintPage, null, h("h1", null, "Codes"), h(PrintGrid, { columns: 2, rows: 4 }, cards(12))))
    );
    assert.equal(count(out, /data-slot="print-page"/g), 1);
    assert.match(out, /--orbit-print-sheet:277mm/);
    assert.match(out, /repeat\(6, minmax\(0, 1fr\)\)/);
    assert.match(out, /height:calc\(\(var\(--orbit-print-sheet, 100%\) \+ 4mm\) \* 1\.5 - 4mm\)/);
  });

  test("a page can still hold plain HTML", async () => {
    const { PrintArea, PrintPage } = await ui("print");
    const out = html(h(PrintArea, { id: "x" }, h(PrintPage, { dangerouslySetInnerHTML: { __html: "<b>Hi</b>" } })));
    assert.match(out, /<b>Hi<\/b>/);
  });

  test("a custom size is used as given, unless orientation turns it", async () => {
    const { PrintArea, PrintPage } = await ui("print");
    const area = (props) => html(h(PrintArea, { id: "x", ...props }, h(PrintPage, null, "A")));
    const wide = { width: 150, height: 100 };
    assert.match(area({ pageSize: wide }), /width:150mm;height:100mm/);
    assert.match(area({ pageSize: wide, orientation: "portrait" }), /width:100mm;height:150mm/);
    assert.match(area({ pageSize: { width: 58, height: 100 }, orientation: "landscape" }), /width:100mm;height:58mm/);
    assert.match(area({ pageSize: "A6" }), /width:105mm;height:148mm/);
  });

  test("printArea's styles set the paper and repeat table headers", async () => {
    const { printStyles } = await ui("print");
    const css = printStyles("A6", "portrait", 7);
    assert.match(css, /^@page \{ size: 105mm 148mm; margin: 0; \}/);
    assert.match(css, /@page orbit-run-on \{ size: 105mm 148mm; margin: 7mm 0; \}/);
    assert.match(css, /thead \{ display: table-header-group; break-inside: avoid; \}/);
    assert.equal(count(css, /\{/g), count(css, /\}/g));
  });
});
