// Tests for the registry components, with no extra packages: Vite loads the TSX
// sources (with the same aliases as the docs) and react-dom/server renders them.
// Run with `npm test` in packages/docs (node --test).
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let server;
const load = (file) => server.ssrLoadModule(file);
const ui = (name) => load(`@registry/${name}`);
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

describe("registry", () => {
  const names = [
    "alert",
    "app-shell",
    "stat-card",
    "currency-input",
    "empty-state",
    "image-upload",
    "image-preview",
    "combobox",
    "timeline",
    "bulk-action-bar",
    "print",
    "otp-field",
    "chart",
    "confirm-dialog",
    "help-hint",
    "input-group",
    "description-list",
    "list",
    "breadcrumb",
    "page-header",
    "accordion",
    "collapsible",
    "date-range-picker",
    "month-picker",
    "time-field",
    "number-field",
    "toggle-group",
    "chip",
    "multi-select",
    "tag-input",
    "stepper",
    "avatar",
    "separator",
    "spinner",
  ];

  test("every new component is listed, with files that exist", async () => {
    const { registryEntries: registry } = await load(path.join(root, "../cli/src/registry/items.ts"));
    for (const name of names) {
      const item = registry.find((entry) => entry.name === name);
      assert.ok(item, `${name} is in the registry`);
      for (const file of item.files) {
        assert.ok(fs.existsSync(path.join(root, "../cli/registry", file.source)), `${file.source} exists`);
      }
      if (item.css) assert.ok(fs.existsSync(path.join(root, "../cli/registry", item.css)), `${item.css} exists`);
      for (const dep of item.registryDependencies) {
        assert.ok(registry.some((entry) => entry.name === dep), `${name} depends on ${dep}, which exists`);
      }
    }
  });

  test("every new component has a docs page, a nav entry and page meta", async () => {
    const { navGroups } = await load("@/lib/nav");
    const { pages } = await load("@/site");
    const hrefs = navGroups.flatMap((group) => group.items.map((item) => item.href));
    for (const name of names) {
      const href = `/docs/components/${name}`;
      assert.ok(hrefs.includes(href), `${href} is in the nav`);
      assert.ok(pages.some((page) => page.path === href), `${href} has meta`);
      assert.ok(fs.existsSync(path.join(root, `src/pages/docs/components/${name}.tsx`)), `${name} has a page`);
    }
  });
});

describe("currency-input", () => {
  test("parses only the digits", async () => {
    const { parseCurrencyInput } = await ui("currency-input");
    assert.equal(parseCurrencyInput("Rp 1.250.000"), 1250000);
    assert.equal(parseCurrencyInput("1,250,000"), 1250000);
    assert.equal(parseCurrencyInput("Rp 1.250.000,-"), 1250000);
    assert.equal(parseCurrencyInput("007"), 7);
    assert.equal(parseCurrencyInput("0"), 0);
    assert.equal(parseCurrencyInput(""), null);
    assert.equal(parseCurrencyInput("Rp "), null);
    assert.equal(parseCurrencyInput("99999999999999999999"), Number.MAX_SAFE_INTEGER);
  });

  test("groups thousands for the locale, with no decimals", async () => {
    const { formatCurrencyNumber, groupSeparator } = await ui("currency-input");
    assert.equal(formatCurrencyNumber(1250000), "1.250.000");
    assert.equal(formatCurrencyNumber(1250000, "en-US"), "1,250,000");
    assert.equal(formatCurrencyNumber(999), "999");
    assert.equal(formatCurrencyNumber(0), "0");
    assert.equal(formatCurrencyNumber(12500.7), "12.500");
    assert.equal(formatCurrencyNumber(null), "");
    assert.equal(formatCurrencyNumber(Number.NaN), "");
    assert.equal(groupSeparator("id-ID"), ".");
    assert.equal(groupSeparator("en-US"), ",");
  });

  test("puts the caret after the same number of digits", async () => {
    const { caretAfterDigits } = await ui("currency-input");
    assert.equal(caretAfterDigits("1.250.000", 0), 0);
    assert.equal(caretAfterDigits("1.250.000", 1), 1);
    assert.equal(caretAfterDigits("1.250.000", 2), 3);
    assert.equal(caretAfterDigits("1.250.000", 4), 5);
    assert.equal(caretAfterDigits("1.250.000", 7), 9);
    assert.equal(caretAfterDigits("", 3), 0);
  });

  test("renders the grouped value, the prefix and a numeric keypad", async () => {
    const { CurrencyInput } = await ui("currency-input");
    const out = html(h(CurrencyInput, { value: 125000, onValueChange() {}, name: "price", "aria-label": "Price" }));
    assert.match(out, /value="125\.000"/);
    assert.match(out, /inputMode="numeric"|inputmode="numeric"/i);
    assert.match(out, />Rp</);
    assert.match(out, /type="hidden"[^>]*name="price"[^>]*value="125000"|name="price"[^>]*type="hidden"|type="hidden"[^>]*value="125000"[^>]*name="price"/);
  });
});

describe("stat-card", () => {
  test("works out the change in percent", async () => {
    const { percentChange } = await ui("stat-card");
    assert.equal(percentChange(120, 100), 20);
    assert.equal(percentChange(80, 100), -20);
    assert.equal(percentChange(5, 0), null);
    assert.equal(percentChange(null, 100), null);
    assert.equal(percentChange(10, undefined), null);
    assert.equal(percentChange(-50, -100), 50);
  });

  test("writes the change with a sign", async () => {
    const { formatPercentChange } = await ui("stat-card");
    assert.equal(formatPercentChange(23.25, "id-ID"), "+23,3%");
    assert.equal(formatPercentChange(23.25, "en-US"), "+23.3%");
    assert.equal(formatPercentChange(-4, "en-US"), "−4%");
    assert.equal(formatPercentChange(0.01, "en-US"), "0%");
  });

  test("spells out the direction and flips the colour with invert", async () => {
    const { StatCard } = await ui("stat-card");
    const down = html(h(StatCard, { label: "Returns", value: "3", change: -40, invert: true }));
    assert.match(down, /data-direction="down"/);
    assert.match(down, /data-good="true"/);
    assert.match(down, /<span class="sr-only">down <\/span>/);
    const up = html(h(StatCard, { label: "Sales", value: "Rp 1", change: 12 }));
    assert.match(up, /data-good="true"/);
    const none = html(h(StatCard, { label: "New", value: "5", change: null }));
    assert.doesNotMatch(none, /data-slot="stat-card-change"/);
    const loading = html(h(StatCard, { label: "Sales", value: "Rp 1", loading: true }));
    assert.match(loading, /aria-busy="true"/);
    assert.doesNotMatch(loading, /data-slot="stat-card-value"/);
  });
});

describe("empty-state", () => {
  test("renders a heading, the description and the actions", async () => {
    const { EmptyState } = await ui("empty-state");
    const out = html(
      h(EmptyState, {
        illustration: "empty-cart",
        title: "No orders yet",
        description: "New orders show up here.",
        actions: h("button", null, "Add a product"),
      })
    );
    assert.match(out, /<h2[^>]*>No orders yet<\/h2>/);
    assert.match(out, /New orders show up here\./);
    assert.match(out, /<svg/);
    assert.match(out, /Add a product/);
    const small = html(h(EmptyState, { size: "sm", title: "None", titleAs: "h3" }));
    assert.match(small, /<h3[^>]*>None<\/h3>/);
  });
});

describe("image-upload", () => {
  test("matches files against accept", async () => {
    const { acceptsFile } = await ui("image-upload");
    assert.equal(acceptsFile({ name: "a.jpg", type: "image/jpeg" }, "image/*"), true);
    assert.equal(acceptsFile({ name: "a.pdf", type: "application/pdf" }, "image/*"), false);
    assert.equal(acceptsFile({ name: "a.WEBP", type: "" }, "image/png,.webp"), true);
    assert.equal(acceptsFile({ name: "a.gif", type: "image/gif" }, "image/png, image/jpeg"), false);
  });

  test("turns away the wrong type, big files and files past the limit", async () => {
    const { validateImageFiles } = await ui("image-upload");
    const file = (name, type, size) => ({ name, type, size });
    const { accepted, rejected } = validateImageFiles(
      [file("a.jpg", "image/jpeg", 10), file("b.pdf", "application/pdf", 10), file("c.png", "image/png", 9e6), file("d.png", "image/png", 10), file("e.png", "image/png", 10)],
      { accept: "image/*", maxSize: 5e6, remaining: 2 }
    );
    assert.deepEqual(accepted.map((f) => f.name), ["a.jpg", "d.png"]);
    assert.deepEqual(rejected.map((r) => [r.file.name, r.reason]), [["b.pdf", "type"], ["c.png", "size"], ["e.png", "count"]]);
  });

  test("moves an item without changing the original", async () => {
    const { moveItem } = await ui("image-upload");
    const list = ["a", "b", "c", "d"];
    assert.deepEqual(moveItem(list, 2, 0), ["c", "a", "b", "d"]);
    assert.deepEqual(moveItem(list, 0, 3), ["b", "c", "d", "a"]);
    assert.deepEqual(moveItem(list, 1, 99), ["a", "c", "d", "b"]);
    assert.deepEqual(moveItem(list, 9, 0), list);
    assert.deepEqual(list, ["a", "b", "c", "d"]);
  });

  test("marks the cover and labels every button", async () => {
    const { ImageUpload } = await ui("image-upload");
    const items = [
      { id: "1", src: "https://example.com/1.jpg", alt: "Front" },
      { id: "2", src: "https://example.com/2.jpg", alt: "Back", status: "uploading", progress: 40 },
    ];
    const out = html(h(ImageUpload, { value: items, onValueChange() {}, maxFiles: 2 }));
    assert.equal((out.match(/>Cover</g) ?? []).length, 1);
    assert.match(out, /aria-label="Remove photo 1"/);
    assert.match(out, /aria-label="Move photo 2 earlier"/);
    assert.match(out, /aria-label="Move photo 1 earlier"[^>]*disabled|disabled[^>]*aria-label="Move photo 1 earlier"/);
    assert.match(out, /role="progressbar"[^>]*aria-valuenow="40"/);
    // Full: no add tile
    assert.doesNotMatch(out, /type="file"/);
    const empty = html(h(ImageUpload, { defaultValue: [] }));
    assert.match(empty, /type="file"/);
    assert.match(empty, /accept="image\/\*"/);
  });
});

describe("timeline", () => {
  test("marks the current step and says each status", async () => {
    const { Timeline, TimelineItem, TimelineTitle } = await ui("timeline");
    const out = html(
      h(
        Timeline,
        { "aria-label": "Order" },
        h(TimelineItem, { status: "done" }, h(TimelineTitle, null, "Paid")),
        h(TimelineItem, { status: "current" }, h(TimelineTitle, null, "Packed")),
        h(TimelineItem, { status: "error" }, h(TimelineTitle, null, "Failed")),
        h(TimelineItem, { status: "upcoming" }, h(TimelineTitle, null, "Shipped"))
      )
    );
    assert.match(out, /^<ol/);
    assert.equal((out.match(/aria-current="step"/g) ?? []).length, 1);
    assert.match(out, /Current: <\/span><p[^>]*>Packed/);
    assert.match(out, /Done: /);
    assert.match(out, /Failed: /);
    const id = html(h(Timeline, { statusLabels: { done: "Selesai" } }, h(TimelineItem, { status: "done" }, "x")));
    assert.match(id, /Selesai: /);
  });
});

describe("bulk-action-bar", () => {
  test("hides itself at 0 and shows the count above it", async () => {
    const { BulkActionBar } = await ui("bulk-action-bar");
    const hidden = html(h(BulkActionBar, { count: 0, onClear() {} }));
    assert.match(hidden, /data-open="false"/);
    assert.match(hidden, /aria-hidden="true"/);
    assert.match(hidden, /tabindex="-1"/i);
    const open = html(h(BulkActionBar, { count: 3, onClear() {}, label: (n) => `${n} pesanan dipilih` }, h("button", null, "Kirim")));
    assert.match(open, /data-open="true"/);
    assert.match(open, /role="status"[^>]*>3 pesanan dipilih</);
    assert.match(open, /role="region" aria-label="Bulk actions"/);
    assert.match(open, /aria-label="Clear selection"/);
    const noClear = html(h(BulkActionBar, { count: 1 }));
    assert.doesNotMatch(noClear, /Clear selection/);
  });
});

describe("print", () => {
  test("knows the paper sizes", async () => {
    const { resolvePageSize, pageRule } = await ui("print");
    assert.deepEqual(resolvePageSize("A4"), { width: 210, height: 297 });
    assert.deepEqual(resolvePageSize("A4", "landscape"), { width: 297, height: 210 });
    assert.deepEqual(resolvePageSize("A6"), { width: 105, height: 148 });
    assert.deepEqual(resolvePageSize("label"), { width: 100, height: 150 });
    assert.deepEqual(resolvePageSize({ width: 150, height: 100 }), { width: 100, height: 150 });
    assert.equal(pageRule("label"), "@page { size: 100mm 150mm; margin: 0; }");
  });

  test("previews the pages at their size, light whatever the theme", async () => {
    const { PrintArea, PrintPage, PrintGrid } = await ui("print");
    const out = html(
      h(PrintArea, { id: "slip", pageSize: "A6", margin: 7 }, h(PrintPage, null, h(PrintGrid, { columns: 2, cutMarks: true }, h("div", null, "A"), h("div", null, "B"))))
    );
    assert.match(out, /data-print-id="slip"/);
    assert.match(out, /width:105mm;height:148mm;padding:7mm/);
    assert.match(out, /bg-white text-black/);
    assert.equal((out.match(/data-slot="print-grid-cell"/g) ?? []).length, 2);
    assert.doesNotMatch(out, /orbit-print-root/);
    assert.equal(html(h(PrintArea, { id: "x", preview: false }, h(PrintPage, null, "A"))), "");
  });

  test("ships print styles that hide the rest of the app", () => {
    const css = fs.readFileSync(path.join(root, "../cli/registry/styles/print.css"), "utf8");
    assert.match(css, /^\/\* glass-orbit print \*\//);
    assert.match(css, /@media print/);
    assert.match(css, /html\[data-orbit-printing\] body > \*:not\(\.orbit-print-root\)/);
  });
});

describe("app-shell", () => {
  test("renders the rail, marks the current page and labels the buttons", async () => {
    const m = await ui("app-shell");
    const out = html(
      h(
        m.AppShell,
        { defaultCollapsed: true },
        h(
          m.Sidebar,
          null,
          h(m.SidebarContent, null, h(m.SidebarItem, { active: true }, "Overview"), h(m.SidebarItem, null, "Orders")),
          h(m.SidebarFooter, null, h(m.SidebarCollapseButton))
        ),
        h(m.AppShellBody, null, h(m.AppShellHeader, null, h(m.SidebarTrigger)), h(m.AppShellMain, null, "Page"))
      )
    );
    assert.match(out, /<aside[^>]*data-collapsed="true"/);
    assert.match(out, /<nav aria-label="Main"/);
    assert.equal((out.match(/aria-current="page"/g) ?? []).length, 1);
    assert.match(out, /title="Overview"/);
    assert.match(out, /aria-label="Expand sidebar"/);
    assert.match(out, /aria-label="Open menu"[^>]*aria-expanded="false"|aria-expanded="false"[^>]*aria-label="Open menu"/);
    assert.match(out, /<main[^>]*>Page<\/main>/);
  });

  test("throws a clear error outside AppShell", async () => {
    const { SidebarTrigger } = await ui("app-shell");
    assert.throws(() => html(h(SidebarTrigger)), /inside <AppShell>/);
  });
});

describe("combobox", () => {
  test("renders a trigger with the placeholder", async () => {
    const m = await ui("combobox");
    const out = html(
      h(
        m.Combobox,
        { items: ["Red", "Cream"] },
        h(m.ComboboxTrigger, { "aria-label": "Colour" }, h(m.ComboboxValue, { placeholder: "Pick a colour" })),
        h(m.ComboboxContent, null, h(m.ComboboxList, null, (item) => h(m.ComboboxItem, { key: item, value: item }, item)))
      )
    );
    assert.match(out, /data-slot="combobox-trigger"/);
    assert.match(out, /Pick a colour/);
    assert.match(out, /aria-label="Colour"/);
  });
});

describe("table", () => {
  const codes = [
    { code: "BTPR-EPPR-FW", email: "a.very.long.address@example.com", status: "Redeemed" },
    { code: "BTR6-TJWG-4P", email: "b@example.com", status: "Active" },
  ];
  const render = async (tableProps = {}, rowProps = {}) => {
    const m = await ui("table");
    return html(
      h(
        m.Table,
        { layout: "collapse", ...tableProps },
        h(m.TableHeader, null, h(m.TableRow, null, h(m.TableHead, null, "Code"), h(m.TableHead, null, "Email"), h(m.TableHead, null, "Status"))),
        h(
          m.TableBody,
          null,
          codes.map((r) =>
            h(
              m.TableRow,
              { key: r.code, ...rowProps },
              h(m.TableCell, { label: "Code" }, r.code, h("button", { type: "button" }, "Copy")),
              h(m.TableCell, { label: "Email" }, r.email),
              h(m.TableCell, { label: "Status" }, r.status)
            )
          )
        )
      )
    );
  };

  test("collapse keeps the summary columns and hides the rest behind a chevron", async () => {
    const out = await render({ summaryColumns: [0, 2] });
    // Two rows, two summary cells each
    assert.equal((out.match(/data-summary=""/g) ?? []).length, 4);
    assert.equal((out.match(/data-slot="table-row-toggle"/g) ?? []).length, 2);
    assert.equal((out.match(/aria-expanded="false"/g) ?? []).length, 2);
    assert.equal((out.match(/data-open="false"/g) ?? []).length, 2);
    assert.match(out, /aria-label="Show details"/);
    // The email cell is a detail: hidden on phones and named by the chevron
    const emailCell = out.match(/<td id="([^"]+)"[^>]*data-label="Email"[^>]*class="([^"]*)"/);
    assert.ok(emailCell, "the email cell has an id");
    assert.match(emailCell[2], /max-md:hidden/);
    assert.match(out, new RegExp(`aria-controls="${emailCell[1]}"`));
    // No toggle in the header row
    assert.doesNotMatch(out.slice(0, out.indexOf("</thead>")), /table-row-toggle/);
  });

  test("an open row shows its details", async () => {
    const out = await render({ detailsLabels: { collapse: "Tutup detail" } }, { defaultOpen: true });
    assert.equal((out.match(/aria-expanded="true"/g) ?? []).length, 2);
    assert.match(out, /aria-label="Tutup detail"/);
    assert.doesNotMatch(out, /data-label="Email"[^>]*class="[^"]*max-md:hidden/);
  });

  test("a cell's summary prop wins over summaryColumns", async () => {
    const m = await ui("table");
    const out = html(
      h(
        m.Table,
        { layout: "collapse" },
        h(m.TableBody, null, h(m.TableRow, null, h(m.TableCell, { summary: false }, "A"), h(m.TableCell, { summary: true }, "B")))
      )
    );
    assert.match(out, /data-summary=""[^>]*><span[^>]*>B</);
    assert.doesNotMatch(out, /data-summary=""[^>]*><span[^>]*>A</);
    assert.doesNotMatch(out, / summary=/);
  });

  test("stacked and collapsed values stay together and wrap", async () => {
    const out = await render({ layout: "stack" });
    assert.match(out, /data-slot="table-cell-value"[^>]*>BTPR-EPPR-FW<button/);
    assert.match(out, /max-md:\[overflow-wrap:anywhere\]/);
    assert.match(out, /max-md:first:pl-0/);
    assert.doesNotMatch(out, /table-row-toggle/);
  });

  test("collapse keeps each row on one line and scrolls long values sideways", async () => {
    const out = await render({ summaryColumns: [0, 1] });
    // Summary cells share the first grid line, sized by the row's column template
    assert.match(out, /--orbit-table-summary-columns:minmax\(0,1fr\) fit-content\(60%\) auto/);
    assert.match(out, /max-md:grid-cols-\[var\(--orbit-table-summary-columns\)\]/);
    const summaryCell = out.match(/<td [^>]*data-summary=""[^>]*class="([^"]*)"/);
    assert.ok(summaryCell);
    assert.match(summaryCell[1], /max-md:row-start-1/);
    assert.match(out, /max-md:\[grid-column:-2\/-1\]/);
    // Values stay on one line and scroll inside their cell
    assert.match(out, /data-overflow="scroll"/);
    assert.match(out, /max-md:whitespace-nowrap/);
    assert.match(out, /max-md:overflow-x-auto/);
    assert.doesNotMatch(out, /overflow-wrap:anywhere/);
  });

  test("cellOverflow can truncate or wrap instead", async () => {
    const truncated = await render({ cellOverflow: "truncate" });
    assert.match(truncated, /data-overflow="truncate"[^>]*class="[^"]*max-md:truncate/);
    const wrapped = await render({ cellOverflow: "wrap" });
    assert.match(wrapped, /max-md:\[overflow-wrap:anywhere\]/);
    assert.doesNotMatch(wrapped, /max-md:whitespace-nowrap/);
  });

  test("a row with only summary cells has no chevron column", async () => {
    const out = await render({ summaryColumns: [0, 1, 2] });
    assert.doesNotMatch(out, /table-row-toggle/);
    assert.match(out, /--orbit-table-summary-columns:minmax\(0,1fr\) fit-content\(30%\) fit-content\(30%\)"/);
  });

  test("scroll layout renders cells as before", async () => {
    const out = await render({ layout: "scroll" });
    assert.doesNotMatch(out, /table-cell-value|table-row-toggle|data-summary/);
    assert.match(out, /<td data-slot="table-cell" data-label="Code"[^>]*>BTPR-EPPR-FW<button/);
  });
});

describe("alert", () => {
  test("destructive is announced at once, the others politely", async () => {
    const { Alert, AlertTitle } = await ui("alert");
    const bad = html(h(Alert, { variant: "destructive" }, h(AlertTitle, null, "Sign-in failed")));
    assert.match(bad, /role="alert"/);
    assert.match(bad, /data-variant="destructive"/);
    const ok = html(h(Alert, { variant: "success" }, h(AlertTitle, null, "Saved")));
    assert.match(ok, /role="status"/);
    const quiet = html(h(Alert, { role: undefined }, "Note"));
    assert.doesNotMatch(quiet, /role=/);
  });

  test("shows an icon for the variant, your own, or none", async () => {
    const { Alert } = await ui("alert");
    assert.match(html(h(Alert, { variant: "warning" }, "x")), /data-slot="alert-icon"[^>]*><svg/);
    assert.match(html(h(Alert, { icon: h("b", null, "!") }, "x")), /<b>!<\/b>/);
    assert.doesNotMatch(html(h(Alert, { icon: false }, "x")), /alert-icon/);
  });

  test("glass={false} marks the alert so its surface is opaque", async () => {
    const { Alert } = await ui("alert");
    assert.match(html(h(Alert, { glass: false }, "x")), /data-orbit-glass="off"/);
    assert.doesNotMatch(html(h(Alert, null, "x")), / data-orbit-glass=/);
  });

  test("renders no <style> element, so it works under a strict CSP", async () => {
    const { Alert, AlertTitle, AlertDescription, AlertAction } = await ui("alert");
    const out = html(
      h(Alert, { variant: "destructive" }, h(AlertTitle, null, "t"), h(AlertDescription, null, "d"), h(AlertAction, null, h("button", null, "b")))
    );
    assert.doesNotMatch(out, /<style/);
  });
});

describe("otp-field", () => {
  test("one box per character, with autofill on the first box only", async () => {
    const { OTPField } = await ui("otp-field");
    const out = html(h(OTPField, { length: 6 }));
    const boxes = out.match(/data-slot="otp-field-slot"/g) ?? [];
    assert.equal(boxes.length, 6);
    const first = out.match(/<input[^>]*data-slot="otp-field-slot"[^>]*>/)[0];
    assert.match(first, /autoComplete="one-time-code"|autocomplete="one-time-code"/i);
    assert.match(first, /inputMode="numeric"|inputmode="numeric"/i);
    assert.doesNotMatch(first, /aria-label=/);
    assert.match(out, /aria-label="Character 2 of 6"/);
    assert.match(out, /aria-label="Character 6 of 6"/);
  });

  test("length and groupSize set the boxes and the dashes between groups", async () => {
    const { OTPField } = await ui("otp-field");
    assert.equal((html(h(OTPField, { length: 4 })).match(/otp-field-slot/g) ?? []).length, 4);
    const grouped = html(h(OTPField, { groupSize: 3 }));
    assert.equal((grouped.match(/data-slot="otp-field-separator"/g) ?? []).length, 1);
    assert.doesNotMatch(html(h(OTPField, null)), /otp-field-separator/);
  });

  test("boxes are 52px tall with 20px text on phones and 40 x 44px from md up", async () => {
    const { OTPField } = await ui("otp-field");
    const out = html(h(OTPField, null));
    assert.match(out, /h-\[52px\] /);
    assert.match(out, /text-xl/);
    assert.match(out, /md:h-11 md:w-10/);
  });

  test("a value fills the boxes, and invalid and disabled reach every box", async () => {
    const { OTPField } = await ui("otp-field");
    const filled = html(h(OTPField, { defaultValue: "482917" }));
    assert.match(filled, /value="4"/);
    assert.match(filled, /value="7"/);
    const { Field } = await ui("field");
    const bad = html(h(Field, { invalid: true }, h(OTPField, { length: 4 })));
    const badBoxes = bad.match(/<input[^>]*data-slot="otp-field-slot"[^>]*>/g) ?? [];
    assert.equal(badBoxes.length, 4);
    assert.ok(badBoxes.every((box) => /aria-invalid="true"/.test(box)));
    const off = html(h(OTPField, { length: 4, disabled: true }));
    const offBoxes = off.match(/<input[^>]*data-slot="otp-field-slot"[^>]*>/g) ?? [];
    assert.ok(offBoxes.length === 4 && offBoxes.every((box) => /disabled=""/.test(box)));
  });

  test("glass={false} marks the field so its boxes are opaque", async () => {
    const { OTPField } = await ui("otp-field");
    assert.match(html(h(OTPField, { glass: false })), /data-orbit-glass="off"/);
    assert.doesNotMatch(html(h(OTPField, null)), / data-orbit-glass=/);
  });

  test("renders no <style> element, so it works under a strict CSP", async () => {
    const { OTPField } = await ui("otp-field");
    assert.doesNotMatch(html(h(OTPField, { groupSize: 3, name: "code" })), /<style/);
  });
});

describe("chart", () => {
  const days = Array.from({ length: 30 }, (_, i) => ({ day: `${i + 1} Dec`, revenue: 1e7 + i * 2e5 }));

  test("niceTicks gives round steps that cover the values", async () => {
    const { niceTicks } = await ui("chart");
    assert.deepEqual(niceTicks(0, 16.5e6, 4), [0, 5e6, 10e6, 15e6, 20e6]);
    assert.deepEqual(niceTicks(0, 86, 4), [0, 25, 50, 75, 100]);
    assert.deepEqual(niceTicks(0, 0, 4), [0, 0.25, 0.5, 0.75, 1]);
  });

  test("thinLabels keeps the first and last and fits the width", async () => {
    const { thinLabels } = await ui("chart");
    const wide = thinLabels(30, 640);
    assert.equal(wide[0], 0);
    assert.equal(wide.at(-1), 29);
    assert.ok(wide.length <= 11);
    const narrow = thinLabels(30, 300);
    assert.ok(narrow.length <= 5 && narrow.length >= 2);
    assert.deepEqual(thinLabels(3, 640), [0, 1, 2]);
    assert.deepEqual(thinLabels(13, 520), [0, 2, 4, 6, 8, 10, 12]);
    // 30 days at 640px: steps of 3, and 27 makes way for 29
    assert.deepEqual(thinLabels(30, 640).slice(-2), [24, 29]);
  });

  test("area chart is a named figure with a hidden data table", async () => {
    const { AreaChart } = await ui("chart");
    const out = html(
      h(AreaChart, {
        title: "Revenue, last 30 days",
        summary: "Revenue rose.",
        data: days,
        index: "day",
        series: [{ key: "revenue", label: "Revenue" }],
        valueFormatter: (v) => `Rp ${v}`,
      })
    );
    assert.match(out, /<figure[^>]*aria-label="Revenue, last 30 days"/);
    assert.match(out, /<figcaption class="sr-only">/);
    assert.match(out, /<caption>Revenue, last 30 days<\/caption>/);
    assert.equal((out.match(/<tr>/g) ?? []).length, 31);
    assert.match(out, /<th scope="row">19 Dec<\/th><td>Rp 13600000<\/td>/);
    assert.match(out, /<svg[^>]*aria-hidden="true"/);
    assert.match(out, /Revenue rose\./);
    // The plot can take focus for the arrow keys
    assert.match(out, /data-slot="chart-plot" tabindex="0" role="group"/);
  });

  test("the plot keeps vertical scrolling for touch while a finger drag moves the tooltip", async () => {
    const { AreaChart } = await ui("chart");
    const out = renderToStaticMarkup(
      React.createElement(AreaChart, { title: "T", data: [{ d: "a", v: 1 }, { d: "b", v: 2 }], index: "d", series: { key: "v", label: "V" } }),
    );
    assert.match(out, /data-slot="chart-plot"[^>]*class="[^"]*touch-pan-y/);
  });

  test("the value axis shows from 480px of chart width", async () => {
    const { AreaChart } = await ui("chart");
    const props = { title: "t", data: days, index: "day", series: [{ key: "revenue", label: "Revenue" }], locale: "en-US" };
    assert.match(html(h(AreaChart, { ...props, initialWidth: 640 })), />20M<\/text>/);
    assert.doesNotMatch(html(h(AreaChart, { ...props, initialWidth: 360 })), />20M<\/text>/);
  });

  test("line chart: legend for several series, dashed line, tones", async () => {
    const { LineChart } = await ui("chart");
    const out = html(
      h(LineChart, {
        title: "Orders by hour",
        data: [{ h: "08", a: 1, b: 2 }, { h: "09", a: 3, b: 1 }],
        index: "h",
        series: [{ key: "a", label: "Today" }, { key: "b", label: "Yesterday", tone: 3, dashed: true }],
      })
    );
    assert.match(out, /data-slot="chart-legend"/);
    assert.match(out, /stroke-dasharray="5 4"/);
    assert.match(out, /--orbit-chart-3/);
  });

  test("bar chart highlights bars and lightens the rest", async () => {
    const { BarChart } = await ui("chart");
    const out = html(
      h(BarChart, {
        title: "Orders per hour",
        data: [{ h: "00", n: 4 }, { h: "01", n: 6 }, { h: "02", n: 2 }],
        index: "h",
        series: { key: "n", label: "Orders" },
        highlight: 1,
      })
    );
    assert.equal((out.match(/data-slot="chart-bar"/g) ?? []).length, 3);
    assert.equal((out.match(/data-highlighted=""/g) ?? []).length, 1);
    assert.equal((out.match(/fill-opacity="0.35"/g) ?? []).length, 2);
  });

  test("bar list scales bars to the largest value", async () => {
    const { BarList } = await ui("chart");
    const out = html(h(BarList, { title: "Revenue by brand", items: [{ label: "A", value: 200 }, { label: "B", value: 50 }] }));
    assert.match(out, /width="100%" height="8" rx="4" class="fill-\[color:var\(--orbit-chart-1/);
    assert.match(out, /width="25%"/);
    assert.match(out, /<th scope="row">B<\/th><td>50<\/td>/);
  });

  test("sparkline is decoration unless it has a label", async () => {
    const { Sparkline } = await ui("chart");
    assert.match(html(h(Sparkline, { data: [1, 3, 2] })), /aria-hidden="true"/);
    const named = html(h(Sparkline, { data: [1, null, 2], label: "Orders, rising" }));
    assert.match(named, /role="img"[^>]*aria-label="Orders, rising"/);
    assert.match(named, /vector-effect="non-scaling-stroke"/);
  });

  test("gauge is a meter that stops at full", async () => {
    const { Gauge } = await ui("chart");
    const out = html(h(Gauge, { label: "Revenue vs target", value: 13.6, max: 20, locale: "en-US" }));
    assert.match(out, /role="meter"/);
    assert.match(out, /aria-valuetext="68%"/);
    assert.match(out, /stroke-dasharray="68.00 100"/);
    const over = html(h(Gauge, { label: "x", value: 150, max: 100, locale: "en-US" }));
    assert.match(over, /stroke-dasharray="100.00 100"/);
    assert.match(over, />150%</);
  });

  test("renders no <style> element and no style attribute", async () => {
    const { AreaChart, BarChart, BarList, Sparkline, Gauge } = await ui("chart");
    const out = html(
      h(
        "div",
        null,
        h(AreaChart, { title: "t", data: days, index: "day", series: [{ key: "revenue", label: "R" }] }),
        h(BarChart, { title: "t", data: days, index: "day", series: { key: "revenue", label: "R" } }),
        h(BarList, { title: "t", items: [{ label: "A", value: 1 }] }),
        h(Sparkline, { data: [1, 2] }),
        h(Gauge, { label: "g", value: 1 })
      )
    );
    assert.doesNotMatch(out, /<style/);
    assert.doesNotMatch(out, / style="/);
  });
});

describe("choice grid and comparison list", () => {
  test("both are in the registry, with files that exist", async () => {
    const { registryEntries: registry } = await load(path.join(root, "../cli/src/registry/items.ts"));
    for (const name of ["choice-grid", "comparison-list"]) {
      const item = registry.find((entry) => entry.name === name);
      assert.ok(item, `${name} is in the registry`);
      for (const file of item.files) assert.ok(fs.existsSync(path.join(root, "../cli/registry", file.source)), `${file.source} exists`);
      for (const dep of item.registryDependencies) assert.ok(registry.some((entry) => entry.name === dep), `${name} depends on ${dep}, which exists`);
    }
  });

  test("choice grid is a radio group of cards with the chosen one marked", async () => {
    const { ChoiceGrid, ChoiceGridItem } = await ui("choice-grid");
    const out = html(
      h(
        ChoiceGrid,
        { label: "What is it for?", defaultValue: "ads", invalid: true },
        h(ChoiceGridItem, { value: "software", description: "e.g. Canva" }, "Software"),
        h(ChoiceGridItem, { value: "ads" }, "Ads")
      )
    );
    assert.match(out, /role="radiogroup"/);
    assert.match(out, /aria-label="What is it for\?"/);
    assert.match(out, /aria-invalid="true"/);
    assert.equal((out.match(/role="radio"/g) ?? []).length, 2);
    assert.equal((out.match(/aria-checked="true"/g) ?? []).length, 1);
    assert.match(out, /grid-cols-2/);
    assert.match(out, /md:grid-cols-3/);
    assert.match(out, /e\.g\. Canva/);
  });

  test("choice grid takes columns and turns glass off", async () => {
    const { ChoiceGrid, ChoiceGridItem } = await ui("choice-grid");
    const out = html(h(ChoiceGrid, { columns: 2, glass: false, disabled: true }, h(ChoiceGridItem, { value: "a" }, "A")));
    assert.match(out, /md:grid-cols-2/);
    assert.match(out, /data-orbit-glass="off"/);
    assert.match(out, /data-disabled/);
  });

  const items = [
    { id: "a", label: "Software", value: 650, previous: 520 },
    { id: "b", label: "Ads", value: 400, previous: 400 },
    { id: "c", label: "Transport", value: 120, previous: 310 },
    { id: "d", label: "Meals", value: 50 },
  ];

  test("comparison list says whether each row went up, down or stayed", async () => {
    const { ComparisonList } = await ui("comparison-list");
    const out = html(h(ComparisonList, { title: "Spending", items, valueFormatter: (n) => `Rp${n}` }));
    assert.match(out, /Previous Rp520 · up Rp130/);
    assert.match(out, /Previous Rp400 · same/);
    assert.match(out, /Previous Rp310 · down Rp190/);
    assert.equal((out.match(/Previous /g) ?? []).length, 3);
    assert.match(out, /aria-label="Spending"/);
  });

  test("comparison list uses your words and scales bars to the largest value", async () => {
    const { ComparisonList } = await ui("comparison-list");
    const out = html(h(ComparisonList, { title: "t", items, comparison: { previous: "Bulan lalu", up: "naik", down: "turun", same: "sama" } }));
    assert.match(out, /Bulan lalu 520 · naik 130/);
    assert.match(out, /width="100%" height="8" rx="4"/);
    assert.match(out, /width="61.53\d*%"/);
  });

  test("comparison list rows are buttons only with onSelect", async () => {
    const { ComparisonList } = await ui("comparison-list");
    const plain = html(h(ComparisonList, { title: "t", items }));
    assert.doesNotMatch(plain, /<button/);
    const live = html(h(ComparisonList, { title: "t", items, onSelect: () => {}, selectedId: "b" }));
    assert.equal((live.match(/<button/g) ?? []).length, 4);
    assert.equal((live.match(/aria-pressed="true"/g) ?? []).length, 1);
    assert.equal((live.match(/aria-pressed="false"/g) ?? []).length, 3);
  });

  test("comparison list renders no <style> element and no style attribute", async () => {
    const { ComparisonList } = await ui("comparison-list");
    const out = html(h(ComparisonList, { title: "t", items, onSelect: () => {} }));
    assert.doesNotMatch(out, /<style/);
    assert.doesNotMatch(out, / style="/);
  });
});

describe("file upload and progress (GORB-20)", () => {
  test("acceptsFile and formatFileSize", async () => {
    const { acceptsFile, formatFileSize } = await ui("file-upload");
    assert.equal(acceptsFile({ name: "a.PDF", type: "" }, ".pdf,.docx"), true);
    assert.equal(acceptsFile({ name: "a.png", type: "image/png" }, "image/*"), true);
    assert.equal(acceptsFile({ name: "a.txt", type: "text/plain" }, "image/*,.pdf"), false);
    assert.equal(acceptsFile({ name: "a.txt", type: "" }, undefined), true);
    assert.equal(formatFileSize(340 * 1024), "340 KB");
    assert.match(formatFileSize(1.1 * 1024 * 1024), /1\.1 MB/);
  });

  test("renders the default layout with a file input", async () => {
    const { FileUpload } = await ui("file-upload");
    const out = html(h(FileUpload, { accept: ".pdf", description: "PDF only" }));
    assert.match(out, /type="file"/);
    assert.match(out, /PDF only/);
    assert.match(out, /accept="\.pdf"/);
  });

  test("glass={false} sets data-orbit-glass off", async () => {
    const { FileUpload } = await ui("file-upload");
    const out = html(h(FileUpload, { glass: false }));
    assert.match(out, /data-orbit-glass="off"/);
    // The dropzone and the outline button get a solid fill
    const solid = "[[data-orbit-glass=off]_&amp;]:bg-[var(--orbit-card)]";
    for (const slot of ["file-upload-dropzone", "file-upload-trigger"]) {
      const tag = out.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0];
      assert.ok(tag?.includes(solid), slot);
    }
  });

  test("a trigger with its own fill keeps it with glass off", async () => {
    const { FileUpload, FileUploadTrigger } = await ui("file-upload");
    const out = html(h(FileUpload, { glass: false }, h(FileUploadTrigger, { variant: "default" })));
    assert.ok(!out.includes("[[data-orbit-glass=off]_&amp;]:bg-[var(--orbit-card)]"));
  });

  test("progress renders a progressbar, indeterminate without value", async () => {
    const { Progress, ProgressCircle } = await ui("progress");
    const bar = html(h(Progress, { value: 40, "aria-label": "x" }));
    assert.match(bar, /role="progressbar"/);
    assert.match(bar, /aria-valuenow="40"/);
    assert.doesNotMatch(html(h(Progress, { value: null, "aria-label": "x" })), /aria-valuenow/);
    assert.match(html(h(ProgressCircle, { value: 50, "aria-label": "x" })), /role="progressbar"/);
  });

  test("both are registered with their files", async () => {
    const { registryEntries: registry } = await load(path.join(root, "../cli/src/registry/items.ts"));
    for (const name of ["progress", "file-upload"]) {
      const entry = registry.find((e) => e.name === name);
      assert.ok(entry, name);
      assert.ok(entry.files.length > 0);
    }
  });
});
