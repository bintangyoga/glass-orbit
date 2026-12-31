// Tests for Button, Pagination, Tabs, Progress, Chart and Card basics, and the
// "Latest change" banner. Same setup as registry.test.mjs: Vite SSR + renderToStaticMarkup.
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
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
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
  });
});

after(async () => {
  await server?.close();
});

/** Renders and returns the props the button's own element got (a component stands in for a link). */
function propsOf(Button, buttonProps, childProps = {}) {
  let seen;
  const Probe = (props) => {
    seen = props;
    return null;
  };
  html(h(Button, { ...buttonProps, render: h(Probe, childProps) }, "Docs"));
  return seen;
}

describe("button", () => {
  test("a disabled link can't be followed, with render and with asChild", async () => {
    const { Button } = await ui("button");
    for (const out of [
      html(h(Button, { disabled: true, render: h("a", { href: "/x" }) }, "Docs")),
      html(h(Button, { disabled: true, asChild: true }, h("a", { href: "/x" }, "Docs"))),
    ]) {
      assert.match(out, /^<a /);
      assert.doesNotMatch(out, /href=/);
      assert.doesNotMatch(out, / disabled=/);
      assert.match(out, /aria-disabled="true"/);
      assert.match(out, /role="link"/);
      assert.match(out, /data-disabled=""/);
      assert.match(out, />Docs</);
    }
    assert.match(html(h(Button, { render: h("a", { href: "/x" }) }, "Docs")), /href="\/x"/);
  });

  test("disabled and loading links ignore clicks, the element's own onClick too", async () => {
    const { Button } = await ui("button");
    for (const state of [{ disabled: true }, { loading: true }]) {
      let calls = 0;
      let prevented = 0;
      const count = () => calls++;
      const props = propsOf(Button, { ...state, onClick: count }, { onClick: count });
      props.onClick({ preventDefault: () => prevented++ });
      assert.equal(calls, 0);
      assert.ok(prevented > 0);
    }
    let calls = 0;
    propsOf(Button, { onClick: () => calls++ }, { onClick: () => calls++ }).onClick({ preventDefault() {} });
    assert.equal(calls, 2);
  });

  test("a real button keeps the disabled attribute and nothing else", async () => {
    const { Button } = await ui("button");
    const out = html(h(Button, { disabled: true }, "Save"));
    assert.match(out, /<button[^>]* disabled=""/);
    assert.doesNotMatch(out, /aria-disabled|data-disabled=|tabindex/i);
  });

  test("loading shows the spinner and loadingText with asChild", async () => {
    const { Button } = await ui("button");
    const link = h("a", { href: "/x" }, "Docs");
    assert.match(html(h(Button, { asChild: true, loading: true }, link)), /data-slot="button-spinner".*Docs<\/a>/);
    const busy = html(h(Button, { asChild: true, loading: true, loadingText: "Opening…" }, link));
    assert.match(busy, /data-slot="button-spinner".*Opening…<\/a>/);
    assert.doesNotMatch(busy, /Docs/);
    assert.match(html(h(Button, { loading: true, render: link })), /data-slot="button-spinner".*Docs<\/a>/);
  });

  test("only sm gets the extra touch area, and an element without children stays as it is", async () => {
    const { Button } = await ui("button");
    const area = /data-slot="button-touch-area"/;
    assert.match(html(h(Button, { size: "sm" }, "Save")), area);
    assert.match(html(h(Button, { size: "sm", asChild: true }, h("a", { href: "/x" }, "Docs"))), area);
    assert.doesNotMatch(html(h(Button, null, "Save")), area);
    assert.match(html(h(Button, { size: "sm", asChild: true, loading: true }, h("input", { type: "submit" }))), /^<input /);
  });
});

describe("pagination", () => {
  const bar = async (contentProps) => {
    const p = await ui("pagination");
    return html(
      h(p.PaginationContent, contentProps,
        h(p.PaginationItem, null, h(p.PaginationPrevious)),
        h(p.PaginationItem, null, h(p.PaginationLink, null, 1)),
        h(p.PaginationItem, null, h(p.PaginationLink, { isActive: true }, 2)),
        h(p.PaginationItem, null, h(p.PaginationNext))
      )
    );
  };

  test('pageCount gives phones previous, "2 / 8", next', async () => {
    const out = await bar({ pageCount: 8 });
    assert.match(out, /aria-current="page"[^>]*>2<span class="md:hidden">\/ 8<\/span>/);
    assert.equal((out.match(/md:hidden/g) ?? []).length, 1);
    assert.match(out, /<ul[^>]*class="[^"]*max-md:\[&amp;&gt;li:has\(/);
    assert.match(out, /data-step="previous"/);
    assert.match(out, /data-step="next"/);
  });

  test("without pageCount nothing is hidden", async () => {
    assert.doesNotMatch(await bar({}), /md:hidden|:has\(/);
  });
});

describe("tabs", () => {
  test("a disabled tab is styled by the attribute Base UI sets", async () => {
    const { Tabs, TabsList, TabsTrigger } = await ui("tabs");
    const out = html(
      h(Tabs, { defaultValue: "a" }, h(TabsList, null, h(TabsTrigger, { value: "a" }, "A"), h(TabsTrigger, { value: "b", disabled: true }, "B")))
    );
    const tab = out.match(/<button[^>]*>/g)[1];
    assert.match(tab, /data-disabled=""/);
    assert.doesNotMatch(tab, / disabled=""/);
    assert.match(tab, /data-\[disabled\]:opacity-50/);
    assert.match(tab, /data-\[disabled\]:pointer-events-none/);
  });
});

describe("progress", () => {
  test("the indeterminate pulse stops with reduced motion", async () => {
    const { Progress } = await ui("progress");
    assert.match(html(h(Progress, { value: null, "aria-label": "x" })), /motion-reduce:data-\[indeterminate\]:animate-none/);
  });
});

describe("chart", () => {
  test("indexLabel heads the label column of the data table; the key is the fallback", async () => {
    const { AreaChart } = await ui("chart");
    const props = { title: "T", data: [{ day: "1 Dec", v: 1 }], index: "day", series: [{ key: "v", label: "Revenue" }] };
    const out = html(h(AreaChart, { ...props, indexLabel: "Day" }));
    assert.match(out, /<th scope="col">Day<\/th><th scope="col">Revenue<\/th>/);
    assert.doesNotMatch(out, /indexlabel/i);
    assert.match(html(h(AreaChart, props)), /<th scope="col">day<\/th>/);
  });
});

describe("card", () => {
  test("CardTitle is an h3, or the heading passed to render", async () => {
    const { CardTitle } = await ui("card");
    assert.match(html(h(CardTitle, null, "Hi")), /^<h3 data-slot="card-title"[^>]*>Hi<\/h3>$/);
    assert.match(html(h(CardTitle, { render: h("h2") }, "Hi")), /^<h2 data-slot="card-title" class="[^"]*font-semibold[^"]*">Hi<\/h2>$/);
  });

  test("no drop shadow unless --orbit-card-shadow is set; glass keeps its top line, interactive its focus ring", async () => {
    const { cardVariants } = await ui("card");
    const shadow = (props) => cardVariants(props).split(/\s+/).find((name) => name.startsWith("shadow-"));
    assert.match(shadow({}), /^shadow-\[0_8px_32px_-12px_color-mix\(in_srgb,var\(--orbit-shadow,#000\)_var\(--orbit-card-shadow,0%\),transparent\),inset_0_1px_0_0_/);
    assert.match(shadow({ variant: "solid" }), /_calc\(var\(--orbit-card-shadow,0%\)\*0\.2\),transparent\)\]$/);
    assert.equal(shadow({ variant: "outline" }), undefined);
    assert.match(cardVariants({ interactive: true }), /focus-visible:ring-2/);
  });
});

describe("latest change", () => {
  const source = `# Changelog

## 2.1.0 (2026-01-03)

- Undone: the shiny style from 2.0.0 and
  2.0.1 (#7, #8). The badge from 1.9.0 stays.

## 2.0.1 (2026-01-02)

- Fixed: Switch rim.

## 2.0.0 (2026-01-02)

- Switch: a gradient rim.

## 1.9.0 (2026-01-01)

- **New \`switch\` part.** Switch *snaps* and _slides_, reads \`--orbit-*\` and snake_case_name, 2 * 3 * 4. (GORB-5)
`;

  test("versions that a later release undid are skipped, others stay", async () => {
    const { parseChangelog } = await load("@/lib/changelog");
    assert.deepEqual([...new Set(parseChangelog(source).map((entry) => entry.version))], ["2.1.0", "1.9.0"]);
  });

  test("bold and italic marks go, stars and underscores in code and words stay", async () => {
    const { parseChangelog } = await load("@/lib/changelog");
    const entry = parseChangelog(source).at(-1);
    assert.equal(entry.kind, "New");
    assert.equal(entry.text, "switch part. Switch snaps and slides, reads --orbit-* and snake_case_name, 2 * 3 * 4.");
  });

  test("no component page shows raw marks or the undone 0.14 style", async () => {
    const { latestChange } = await load("@/lib/changelog");
    const { navGroups } = await load("@/lib/nav");
    for (const { title } of navGroups.flatMap((group) => group.items)) {
      const change = latestChange(title);
      if (!change) continue;
      assert.doesNotMatch(change.text, /\*\*/, title);
      assert.ok(!["0.14.0", "0.14.1"].includes(change.version), `${title} shows ${change.version}`);
    }
  });
});
