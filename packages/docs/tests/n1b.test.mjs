// Tests for the shared field look (Input, Textarea, Select, Combobox, DatePicker,
// ColorPicker, OTPField) and for Input Group. The look is checked on the CSS Tailwind
// makes from each component's own classes: which rule wins in which state and theme.
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import postcss from "postcss";
import tailwind from "tailwindcss";
import { createServer } from "vite";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const escapeClass = createRequire(import.meta.url)("tailwindcss/lib/util/escapeClassName").default;
const h = (...args) => React.createElement(...args);
const html = (element) => renderToStaticMarkup(element);
let server;
const ui = (name) => server.ssrLoadModule(`@registry/${name}`);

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

const unescape = (text) => text.replace(/&amp;/g, "&").replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&quot;/g, '"').replace(/&#x27;/g, "'");
const tagOf = (markup, slot) => markup.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0];
const classOf = (markup, slot) => unescape(tagOf(markup, slot).match(/class="([^"]*)"/)[1]).split(" ");

/* ── The field look ──────────────────────────────────────────────────── */

/** The conditions of a selector around its class: ".dark &:focus-visible" → [".dark", ":focus-visible"]. */
const conditions = (around) => around.match(/:has\(.*\)|:[\w-]+|\[[^\]]*\]+|\.[\w-]+/g) ?? [];

/** What `prop` is for an element with these classes while the `state` conditions hold (phone width). */
async function styleOf(classes, state) {
  const sheet = await postcss([
    tailwind({ content: [{ raw: classes.join(" ") }], corePlugins: { preflight: false } }),
  ]).process("@tailwind utilities;", { from: undefined });
  const won = {};
  sheet.root.walkRules((rule) => {
    if (rule.parent.type === "atrule") return;
    const name = classes.filter((c) => rule.selector.includes(`.${escapeClass(c)}`)).sort((a, b) => b.length - a.length)[0];
    if (!name) return;
    const around = rule.selector.replace(`.${escapeClass(name)}`, "&");
    if (/::|[>~+*]/.test(around)) return;
    const needs = conditions(around).map((c) => c.replace(/"/g, ""));
    if (!needs.every((c) => state.includes(c))) return;
    // Later rules win a tie, so >= is right
    const weight = 1 + needs.reduce((sum, c) => sum + (c.startsWith(":has(") ? conditions(c.slice(5, -1)).length : 1), 0);
    rule.walkDecls((decl) => {
      if (weight >= (won[decl.prop]?.weight ?? 0)) won[decl.prop] = { weight, value: decl.value.replace(/\s+/g, "") };
    });
  });
  return (prop) => won[prop]?.value;
}

const mix = (percent, on) => `color-mix(insrgb,var(--orbit-foreground)${percent}%,var(--orbit-${on}))`;
const LOOK = {
  light: { fill: `var(--orbit-field,${mix(1, "background")})`, border: `var(--orbit-field-border,${mix(36, "input")})`, off: `var(--orbit-field-disabled,${mix(7, "background")})` },
  dark: { fill: `var(--orbit-field,${mix(7, "background")})`, border: `var(--orbit-field-border,${mix(18, "input")})`, off: `var(--orbit-field-disabled,${mix(2.5, "background")})` },
};
const OFF_BORDER = "var(--orbit-field-disabled-border,var(--orbit-border))";
const RING = "var(--orbit-ring)";
const RED = "var(--orbit-destructive)";

const FIELDS = {
  input: { of: async (props) => html(h((await ui("input")).Input, props)), slot: "input", disabled: ":disabled", variants: true, more: { "[data-invalid]": RED } },
  textarea: { of: async (props) => html(h((await ui("textarea")).Textarea, props)), slot: "textarea", disabled: ":disabled", variants: true, more: { "[data-invalid]": RED } },
  "otp-field": { of: async (props) => html(h((await ui("otp-field")).OTPField, props)), slot: "otp-field-slot", disabled: ":disabled" },
  select: {
    of: async (props) => {
      const { Select, SelectTrigger } = await ui("select");
      return html(h(Select, null, h(SelectTrigger, props)));
    },
    slot: "select-trigger",
    disabled: "[data-disabled]",
    variants: true,
    more: { "[data-invalid]": RED, "[data-popup-open]": RING },
  },
  combobox: {
    of: async (props) => {
      const { Combobox, ComboboxTrigger } = await ui("combobox");
      return html(h(Combobox, { items: [] }, h(ComboboxTrigger, props)));
    },
    slot: "combobox-trigger",
    disabled: "[data-disabled]",
    variants: true,
    more: { "[data-invalid]": RED, "[data-popup-open]": RING },
  },
  "date-picker": {
    of: async (props) => {
      const { DatePicker, DatePickerTrigger } = await ui("date-picker");
      return html(h(DatePicker, null, h(DatePickerTrigger, props)));
    },
    slot: "date-picker-trigger",
    disabled: ":disabled",
    variants: true,
    more: { "[data-popup-open]": RING },
  },
  "color-picker": {
    of: async (props) => {
      const { ColorPicker, ColorPickerTrigger } = await ui("color-picker");
      return html(h(ColorPicker, null, h(ColorPickerTrigger, props)));
    },
    slot: "color-picker-trigger",
    disabled: ":disabled",
    variants: true,
    more: { "[data-popup-open]": RING },
  },
};

describe("the field look", () => {
  for (const [name, field] of Object.entries(FIELDS)) {
    for (const theme of ["light", "dark"]) {
      const at = theme === "dark" ? [".dark"] : [];
      const look = LOOK[theme];

      test(`${name}, ${theme}: fill, border, focus, error and disabled`, async () => {
        const classes = classOf(await field.of(), field.slot);
        // tailwind-merge drops `border` when it takes the colour for a width
        assert.ok(classes.includes("border"), "keeps its border width");
        const ready = await styleOf(classes, at);
        assert.equal(ready("background-color"), look.fill);
        assert.equal(ready("border-color"), look.border);
        for (const [state, border] of Object.entries({ ":focus-visible": RING, "[aria-invalid=true]": RED, ...field.more }))
          assert.equal((await styleOf(classes, [...at, state]))("border-color"), border, state);
        const both = await styleOf(classes, [...at, ":focus-visible", "[aria-invalid=true]"]);
        assert.equal(both("border-color"), RED, "an error stays red with focus");

        const off = await styleOf(classes, [...at, field.disabled]);
        assert.equal(off("background-color"), look.off);
        assert.equal(off("border-color"), OFF_BORDER);
        assert.equal(off("color"), "var(--orbit-muted-foreground)");
        assert.ok([undefined, "1"].includes(off("opacity")), "not faded");
      });

      if (field.variants)
        test(`${name}, ${theme}: solid takes the page colour`, async () => {
          const classes = classOf(await field.of({ variant: "solid" }), field.slot);
          assert.equal((await styleOf(classes, at))("background-color"), "var(--orbit-background)");
          assert.equal((await styleOf(classes, [...at, field.disabled]))("background-color"), look.off);
        });
    }
  }

  test("otp-field: glass off takes the page colour in both themes", async () => {
    const classes = classOf(await FIELDS["otp-field"].of(), "otp-field-slot");
    for (const at of [[], [".dark"]]) {
      const off = await styleOf(classes, [...at, "[data-orbit-glass=off]"]);
      assert.equal(off("--orbit-field"), "var(--orbit-background)");
      assert.match(off("background-color"), /^var\(--orbit-field,/);
    }
  });

  test("color picker: the hex box turns grey when its input is disabled, and shows focus", async () => {
    const { ColorPicker, ColorPickerInput } = await ui("color-picker");
    const markup = html(h(ColorPicker, null, h(ColorPickerInput)));
    const classes = unescape(markup.match(/<label[^>]*class="([^"]*)"/)[1]).split(" ");
    for (const theme of ["light", "dark"]) {
      const at = theme === "dark" ? [".dark"] : [];
      assert.equal((await styleOf(classes, at))("background-color"), LOOK[theme].fill);
      assert.equal((await styleOf(classes, [...at, ":focus-within"]))("border-color"), RING);
      const off = await styleOf(classes, [...at, ":has(:disabled)"]);
      assert.equal(off("background-color"), LOOK[theme].off);
      assert.equal(off("border-color"), OFF_BORDER);
    }
  });

  test("the error text is mixed with the text colour", async () => {
    const { Field, FieldError } = await ui("field");
    const classes = classOf(html(h(Field, { invalid: true }, h(FieldError, null, "At most 50 kg."))), "field-error");
    assert.ok(classes.includes("text-sm"));
    assert.equal((await styleOf(classes, []))("color"), "color-mix(insrgb,var(--orbit-destructive)85%,var(--orbit-foreground))");
  });
});
