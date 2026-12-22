// StatCard, Table and BulkActionBar: numbers that stay whole, sorting and select-all on
// phones, and actions that are all in view. Same setup as registry.test.mjs.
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
const html = (element) => renderToStaticMarkup(element).replaceAll("&amp;", "&").replaceAll("&gt;", ">");
const classOf = (out, slot) => {
  const tag = out.match(new RegExp(`<[^>]*data-slot="${slot}"(?:"[^"]*"|[^">])*>`))?.[0];
  assert.ok(tag, `${slot} is rendered`);
  return tag.match(/class="([^"]*)"/)[1].split(" ");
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
});

after(async () => {
  await server?.close();
});

describe("stat-card value", () => {
  /** The size the class gives in a card with `room` px for the number. */
  const fontSize = (out, room, prefix = "") => {
    const cls = classOf(out, "stat-card-value").find((c) => c.startsWith(`${prefix}[font-size:`));
    assert.ok(cls, "the number has a size that follows the card");
    const [, min, max] = cls.match(/clamp\(([\d.]+)rem,calc\(100cqi\/var\(--orbit-stat-value-em\)\),([\d.]+)rem\)/);
    const em = Number(out.match(/--orbit-stat-value-em:([\d.]+)/)[1]);
    return { em, size: Math.min(Math.max(min * 16, room / em), max * 16) };
  };

  test("never breaks inside a number and shrinks to fit a narrow card", async () => {
    const { StatCard } = await ui("stat-card");
    const out = html(h(StatCard, { label: "Sales", value: "Rp 12.450.000" }));
    assert.ok(!classOf(out, "stat-card-value").includes("[overflow-wrap:anywhere]"));
    assert.match(out, /\[container-type:inline-size\]/);
    // 124px: two to a row on a 360px phone. 88px: a very narrow panel.
    for (const room of [124, 88]) {
      const { em, size } = fontSize(out, room);
      assert.ok(em * size <= room + 0.01, `fits in ${room}px`);
    }
    assert.equal(fontSize(out, 400).size, 24);
    assert.equal(fontSize(out, 400, "sm:").size, 28);
    // Short numbers keep the full size
    assert.equal(fontSize(html(h(StatCard, { label: "Orders", value: "128" })), 88).size, 24);
  });

  test("reads the text of nested values", async () => {
    const { StatCard, estimateValueWidth } = await ui("stat-card");
    const width = (value) => Number(html(h(StatCard, { label: "x", value })).match(/--orbit-stat-value-em:([\d.]+)/)[1]);
    assert.equal(width(1204), estimateValueWidth("1204"));
    assert.equal(width(h("span", null, "128", h("small", null, " pcs"))), estimateValueWidth("128 pcs"));
    const Ticker = () => "42";
    assert.equal(width(h(Ticker)), 7);
    assert.ok(estimateValueWidth("Rp 12.450.000") > estimateValueWidth("Rp 1.450.000"));
    assert.equal(estimateValueWidth(""), 1);
  });
});

describe("stat-card grid", () => {
  /** Cards to a row for a grid `width` px wide, worked out from its column template. */
  const columnsAt = (cls, width, gap = 16) => {
    const min = cls.match(/repeat\(auto-fill,minmax\((.*),1fr\)\)\]$/)?.[1];
    assert.ok(min, `${cls} follows the width of the grid`);
    const px = Function(
      `return ${min
        .replaceAll("_", " ")
        .replace(/(\d+)rem/g, (_, n) => n * 16)
        .replace(/([\d.]+)%/g, (_, n) => (n / 100) * width)
        .replace(/\b(min|max)\(/g, "Math.$1(")}`
    )();
    return Math.floor((width + gap) / (px + gap));
  };

  test("fits its container, up to `columns` from 1024px", async () => {
    const { StatCardGrid } = await ui("stat-card");
    const classes = (props) => classOf(html(h(StatCardGrid, props)), "stat-card-grid");
    const lg = (props) => classes(props).find((c) => c.startsWith("lg:"));
    const phone = classes().find((c) => c.startsWith("grid-cols-"));
    assert.deepEqual([288, 328, 358, 700].map((w) => columnsAt(phone, w)), [1, 2, 2, 2]);
    // 560px: beside the sidebar of the App Shell demo
    assert.deepEqual([300, 560, 704, 1100].map((w) => columnsAt(lg({}), w)), [1, 2, 4, 4]);
    assert.deepEqual([300, 500, 528, 1100].map((w) => columnsAt(lg({ columns: 3 }), w)), [1, 2, 3, 3]);
    assert.equal(lg({ columns: 2 }), undefined);
    // A wider gap keeps the count
    assert.equal(columnsAt(lg({}), 1100, 48), 4);
  });

  test("className still sets the columns", async () => {
    const { StatCardGrid } = await ui("stat-card");
    const cls = classOf(html(h(StatCardGrid, { className: "grid-cols-1 lg:grid-cols-3" })), "stat-card-grid");
    assert.deepEqual(cls.filter((c) => c.includes("grid-cols")), ["grid-cols-1", "lg:grid-cols-3"]);
  });
});

describe("stat-card change", () => {
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const mix = (a, b, share) => a.map((v, i) => v * share + b[i] * (1 - share));
  const luminance = (color) => {
    const [r, g, b] = color.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };

  test("reads at 4.5:1 or better on its tint in the light theme", async () => {
    const { StatCard } = await ui("stat-card");
    const light = { "--orbit-destructive": "#ef4444", "--orbit-foreground": "#0a0a0f", "--orbit-muted-foreground": "#6b6b80", "--orbit-success": "#169a4f" };
    const card = rgb("#f8f8fa");
    for (const change of [12, -12, 0]) {
      const out = html(h(StatCard, { label: "x", value: "1", change }));
      const cls = out.match(/<span data-direction="[^"]*"[^>]*class="([^"]*)"/)[1].split(" ");
      const mixOf = (prefix) => {
        const found = cls.find((c) => c.startsWith(`${prefix}-[color-mix`))?.match(/var\((--[\w-]+)[^)]*\)_([\d.]+)%/);
        assert.ok(found, `${prefix} is a mix`);
        return [rgb(light[found[1]]), found[2] / 100];
      };
      const [text, share] = mixOf("text");
      const [tint, alpha] = mixOf("bg");
      const ratio = contrast(mix(text, rgb(light["--orbit-foreground"]), share), mix(tint, card, alpha));
      assert.ok(ratio >= 4.5, `change ${change}: ${ratio.toFixed(2)}`);
      // The dark theme keeps the plain colour
      assert.ok(cls.some((c) => c.startsWith("[.dark_&]:text-[var(--orbit-")));
    }
  });
});

describe("table on phones", () => {
  test("sorting and select-all have a bar of their own below 768px", async () => {
    const m = await ui("table");
    const out = html(
      h(
        m.TableMobileToolbar,
        null,
        h(m.TableSelectAll, null, h("input", { type: "checkbox" }), "Select all"),
        h(m.TableSortMenu, null, h(m.TableSortItem, { sort: false }, "Code"), h(m.TableSortItem, { sort: "desc" }, "Days"))
      )
    );
    assert.ok(classOf(out, "table-mobile-toolbar").includes("md:hidden"));
    assert.ok(classOf(out, "table-select-all").includes("min-h-11"));
    assert.ok(classOf(out, "table-sort-menu").includes("h-11"));
    // The button names the sorted column and its direction
    const button = out.match(/<button[^>]*data-slot="table-sort-menu".*?<\/button>/)[0].replace(/<[^>]+>/g, "");
    assert.equal(button, "Sort: Days, descending");
    const none = html(h(m.TableSortMenu, { label: "Urutkan" }, h(m.TableSortItem, null, "Code")));
    assert.equal(none.replace(/<[^>]+>/g, ""), "Urutkan");
  });

  test("a sort item says its direction and is 48px tall in the sheet", async () => {
    const { TableSortItem } = await ui("table");
    const { DropdownMenu } = await ui("dropdown-menu");
    const item = (props) => html(h(DropdownMenu, { layout: "sheet" }, h(TableSortItem, props, "Days")));
    const asc = item({ sort: "asc" });
    assert.match(asc, /role="menuitem"/);
    assert.match(asc, /min-h-12/);
    assert.equal(asc.replace(/<[^>]+>/g, ""), "Days, ascending");
    assert.equal(item({ sort: false }).replace(/<[^>]+>/g, ""), "Days");
  });

  test("TableSortButton is 44px tall on phones, 32px from 768px", async () => {
    const { TableSortButton } = await ui("table");
    const cls = classOf(html(h(TableSortButton, null, "Days")), "table-sort-button");
    assert.ok(cls.includes("h-11") && cls.includes("md:h-8") && !cls.includes("h-8"));
  });

  test("a checkbox cell is a full-width line on stacked rows", async () => {
    const m = await ui("table");
    const cell = (layout) =>
      classOf(html(h(m.Table, { layout }, h(m.TableBody, null, h(m.TableRow, null, h(m.TableCell, null, "x"))))), "table-cell");
    assert.ok(!cell("stack").includes("[&:has([role=checkbox])]:w-10"));
    assert.ok(cell("stack").includes("md:[&:has([role=checkbox])]:w-10"));
    assert.ok(cell("scroll").includes("[&:has([role=checkbox])]:w-10"));
  });

  test("the card takes focus only while it scrolls", async () => {
    const m = await ui("table");
    assert.equal(m.scrollsSideways({ scrollWidth: 880, clientWidth: 326 }, "auto"), true);
    assert.equal(m.scrollsSideways({ scrollWidth: 326, clientWidth: 326 }, "auto"), false);
    // Rounding, and stacked rows that spill out of a card that doesn't scroll
    assert.equal(m.scrollsSideways({ scrollWidth: 327, clientWidth: 326 }, "auto"), false);
    assert.equal(m.scrollsSideways({ scrollWidth: 400, clientWidth: 326 }, "visible"), false);
    const out = html(h(m.Table, { scrollLabel: "Codes" }));
    assert.doesNotMatch(out, /tabindex|role="region"|scrollLabel/i);
  });
});

describe("bulk-action-bar on phones", () => {
  test("actions wrap onto rows of 44px targets instead of scrolling", async () => {
    const { BulkActionBar } = await ui("bulk-action-bar");
    const out = html(h(BulkActionBar, { count: 1 }, h("button", null, "Delete")));
    const bar = classOf(out, "bulk-action-bar");
    assert.ok(bar.includes("flex-wrap") && bar.includes("md:flex-nowrap"));
    const actions = classOf(out, "bulk-action-bar-actions");
    assert.ok(actions.includes("max-md:flex-wrap") && actions.includes("max-md:[&>*]:min-h-11"));
    // Scrolls sideways on desktop only
    assert.ok(!actions.includes("overflow-x-auto") && actions.includes("md:overflow-x-auto"));
  });

  test("focus goes back to the latest element that can take it", async () => {
    const { focusFirstAvailable } = await ui("bulk-action-bar");
    const page = { activeElement: null };
    const element = (isConnected, focusable = true) => ({
      isConnected,
      ownerDocument: page,
      focus() {
        if (focusable) page.activeElement = this;
      },
    });
    const deleted = element(false);
    const hidden = element(true, false);
    const row = element(true);
    assert.equal(focusFirstAvailable([deleted, hidden, row, element(true)]), row);
    assert.equal(page.activeElement, row);
    assert.equal(focusFirstAvailable([deleted]), null);
    assert.equal(focusFirstAvailable([]), null);
  });
});
