// Tests for the shared field look (Input, Textarea, Select, Combobox, DatePicker,
// ColorPicker, OTPField, TimeField, NumberField, TagInput, MultiSelect) and for Input Group. The look is checked on the CSS Tailwind
// makes from each component's own classes: which rule wins in which state and theme.
import { after, afterEach, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import postcss from "postcss";
import tailwind from "tailwindcss";
import { createServer } from "vite";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { installDom } from "./n1b-dom.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const escapeClass = createRequire(import.meta.url)("tailwindcss/lib/util/escapeClassName").default;
const h = (...args) => React.createElement(...args);
const html = (element) => renderToStaticMarkup(element);
let server;
let client;
const ui = (name) => server.ssrLoadModule(`@registry/${name}`);

before(async () => {
  installDom();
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

const unescape = (text) => text.replace(/&amp;/g, "&").replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&quot;/g, '"').replace(/&#x27;/g, "'");
const tagOf = (markup, slot) => markup.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0];
const classOf = (markup, slot) => unescape(tagOf(markup, slot).match(/class="([^"]*)"/)[1]).split(" ");

/* ── The field look ──────────────────────────────────────────────────── */

/** The conditions of a selector around its class: ".dark &:focus-visible" → [".dark", ":focus-visible"]. */
const conditions = (around) => around.match(/:has\(.*\)|:not\((?:[^()]|\([^()]*\))*\)|:[\w-]+|\[[^\]]*\]+|\.[\w-]+/g) ?? [];

const LIFTED = /^color-mix\(insrgb,var\(--orbit-foreground\)var\(--orbit-field-lift,0%\),(.*)\)$/;

/** What `prop` is for an element with these classes while the `state` conditions hold (phone width). */
async function styleOf(classes, state) {
  const sheet = await postcss([
    tailwind({ content: [{ raw: classes.join(" ") }], corePlugins: { preflight: false } }),
  ]).process("@tailwind utilities;", { from: undefined });
  const won = {};
  sheet.root.walkRules((rule) => {
    const { type, name: at, params } = rule.parent;
    if (type === "atrule" && `${at}${params}` !== "media(hover:hover)") return;
    const name = classes.filter((c) => rule.selector.includes(`.${escapeClass(c)}`)).sort((a, b) => b.length - a.length)[0];
    if (!name) return;
    const around = rule.selector.replace(`.${escapeClass(name)}`, "&");
    if (/::|[>~+*]/.test(around)) return;
    const needs = conditions(around).map((c) => c.replace(/"/g, ""));
    if (!needs.every((c) => (c.startsWith(":not(") ? !state.includes(c.slice(5, -1)) : state.includes(c)))) return;
    // Later rules win a tie, so >= is right
    const base = 1 + needs.reduce((sum, c) => sum + (c.startsWith(":has(") ? conditions(c.slice(5, -1)).length + (/^[a-z]/.test(c.slice(5)) ? 0.1 : 0) : 1), 0);
    rule.walkDecls((decl) => {
      const weight = base + (decl.important ? 1000 : 0);
      if (weight >= (won[decl.prop]?.weight ?? 0)) won[decl.prop] = { weight, value: decl.value.replace(/\s+/g, "") };
    });
  });
  // A state can also set the variable that the fill or border reads
  return (prop) => {
    const [whole, inner] = won[prop]?.value.match(LIFTED) ?? [];
    // Hover mixes some of the text colour in; without it the share is 0%
    if (whole && won["--orbit-field-lift"]) return whole.replace("var(--orbit-field-lift,0%)", won["--orbit-field-lift"].value);
    const value = inner ?? won[prop]?.value;
    const name = value?.match(/^var\((--orbit-field(?:-border)?),/)?.[1];
    return won[name]?.value ?? value;
  };
}

const mix = (percent, on) => `color-mix(insrgb,var(--orbit-foreground)${percent}%,var(--orbit-${on}))`;
const LOOK = {
  light: { fill: `var(--orbit-field,${mix(1, "background")})`, border: `var(--orbit-field-border,${mix(36, "input")})`, off: `var(--orbit-field-disabled,${mix(7, "background")})` },
  dark: { fill: `var(--orbit-field,${mix(7, "background")})`, border: `var(--orbit-field-border,${mix(18, "input")})`, off: `var(--orbit-field-disabled,${mix(2.5, "background")})` },
};
const lifted = (border) => `color-mix(insrgb,var(--orbit-foreground)var(--orbit-field-hover,20%),${border})`;
const readOnlyFill = (off) => `var(--orbit-field-readonly,${off})`;
const OFF_BORDER = "var(--orbit-field-disabled-border,var(--orbit-border))";
const RING = "var(--orbit-ring)";
const RED = "var(--orbit-destructive)";

const FIELDS = {
  input: { of: async (props) => html(h((await ui("input")).Input, props)), slot: "input", disabled: ":disabled", readOnly: "[readonly]", variants: true, more: { "[data-invalid]": RED } },
  textarea: { of: async (props) => html(h((await ui("textarea")).Textarea, props)), slot: "textarea", disabled: ":disabled", readOnly: "[readonly]", variants: true, more: { "[data-invalid]": RED } },
  "otp-field": { of: async (props) => html(h((await ui("otp-field")).OTPField, props)), slot: "otp-field-slot", disabled: ":disabled", readOnly: "[readonly]" },
  select: {
    of: async (props) => {
      const { Select, SelectTrigger } = await ui("select");
      return html(h(Select, null, h(SelectTrigger, props)));
    },
    slot: "select-trigger",
    disabled: "[data-disabled]",
    readOnly: "[data-readonly]",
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
    readOnly: "[data-readonly]",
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
  "time-field": {
    of: async (props) => html(h((await ui("time-field")).TimeField, props)),
    slot: "time-field",
    disabled: "[data-disabled]",
    readOnly: "[data-readonly]",
    focus: [":has(:is([role=spinbutton],input):focus)", ":has(:is([role=spinbutton],input):focus:not([aria-invalid=true]))"],
    invalid: ":has(:is([role=spinbutton],input)[aria-invalid=true])",
    glass: true,
  },
  "number-field": {
    of: async (props) => html(h((await ui("number-field")).NumberField, props)),
    slot: "number-field",
    disabled: "[data-disabled]",
    readOnly: "[data-readonly]",
    focus: [":has(input:focus)", ":has(input:focus:not([aria-invalid=true]))"],
    invalid: ":has(input[aria-invalid=true])",
    glass: true,
  },
  "tag-input": {
    of: async (props) => html(h((await ui("tag-input")).TagInput, props)),
    slot: "tag-input-field",
    disabled: ":has(input:disabled)",
    readOnly: [":has(input[readonly])", ":has(input[readonly]:not(:disabled))"],
    focus: ["[data-focused]"],
    invalid: ":has(input[aria-invalid=true])",
    glass: true,
  },
  "multi-select": {
    of: async ({ glass, ...props } = {}) => {
      const { MultiSelect, MultiSelectField } = await ui("multi-select");
      return html(h(MultiSelect, { items: [], glass }, h(MultiSelectField, props)));
    },
    slot: "multi-select-trigger",
    disabled: "[data-disabled]",
    readOnly: "[data-readonly]",
    glass: true,
    more: { "[data-invalid]": RED, "[data-popup-open]": RING },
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
        const { focus = [":focus-visible"], invalid = "[aria-invalid=true]" } = field;
        assert.equal((await styleOf(classes, [...at, ...focus]))("border-color"), RING, "focus");
        for (const [state, border] of Object.entries({ [invalid]: RED, ...field.more }))
          assert.equal((await styleOf(classes, [...at, state]))("border-color"), border, state);
        const both = await styleOf(classes, [...at, focus[0], invalid]);
        assert.equal(both("border-color"), RED, "an error stays red with focus");

        const off = await styleOf(classes, [...at, field.disabled]);
        assert.equal(off("background-color"), look.off);
        assert.equal(off("border-color"), OFF_BORDER);
        assert.equal(off("color"), "var(--orbit-muted-foreground)");
        assert.ok([undefined, "1"].includes(off("opacity")), "not faded");
      });

      test(`${name}, ${theme}: hover darkens the border of a ready field only`, async () => {
        const classes = classOf(await field.of(), field.slot);
        const { focus = [":focus-visible"], invalid = "[aria-invalid=true]" } = field;
        const hovered = async (...state) => (await styleOf(classes, [...at, ":hover", ...state]))("border-color");
        assert.equal(await hovered(), lifted(look.border));
        assert.equal(await hovered(...focus), RING, "focus");
        assert.equal(await hovered(field.disabled), OFF_BORDER, "disabled");
        for (const [state, border] of Object.entries({ [invalid]: RED, ...field.more })) assert.equal(await hovered(state), border, state);
        if (field.readOnly) assert.equal(await hovered(...[field.readOnly].flat()), look.border, "read-only");
      });

      if (field.readOnly)
        test(`${name}, ${theme}: read-only is grey with the text and border of a ready field`, async () => {
          for (const props of [{}, field.variants ? { variant: "solid" } : { glass: false }]) {
            const markup = await field.of(props);
            const own = tagOf(markup, field.slot).includes('data-orbit-glass="off"') ? ["[data-orbit-glass=off]"] : [];
            const classes = classOf(markup, field.slot);
            const ready = await styleOf(classes, [...at, ...own]);
            const fixed = await styleOf(classes, [...at, ...own, ...[field.readOnly].flat()]);
            assert.equal(fixed("background-color"), readOnlyFill(look.off));
            assert.equal(fixed("color"), ready("color"));
            assert.equal(fixed("border-color"), look.border);
            const off = await styleOf(classes, [...at, ...own, [field.readOnly].flat()[0], field.disabled, ":disabled"]);
            assert.equal(off("background-color"), look.off, "disabled wins");
          }
        });

      if (field.variants)
        test(`${name}, ${theme}: solid takes the page colour`, async () => {
          const classes = classOf(await field.of({ variant: "solid" }), field.slot);
          assert.equal((await styleOf(classes, at))("background-color"), "var(--orbit-background)");
          assert.equal((await styleOf(classes, [...at, field.disabled]))("background-color"), look.off);
        });
    }
  }

  for (const [name, field] of Object.entries(FIELDS).filter(([, field]) => field.glass))
    test(`${name}: glass off, its own or a parent's, takes the page colour`, async () => {
      const page = "var(--orbit-background)";
      for (const theme of ["light", "dark"]) {
        const at = theme === "dark" ? [".dark"] : [];
        const classes = classOf(await field.of(), field.slot);
        assert.equal((await styleOf(classes, [...at, "[data-orbit-glass=off]"]))("background-color"), page);
        const off = await styleOf(classes, [...at, "[data-orbit-glass=off]", field.disabled]);
        assert.equal(off("background-color"), LOOK[theme].off, "disabled stays grey");
        const markup = await field.of({ glass: false });
        const own = tagOf(markup, field.slot).includes('data-orbit-glass="off"') ? ["[data-orbit-glass=off]"] : [];
        assert.equal((await styleOf(classOf(markup, field.slot), [...at, ...own]))("background-color"), page);
      }
    });

  test("number-field: the lines beside the buttons match the border", async () => {
    const { NumberField } = await ui("number-field");
    const classes = classOf(html(h(NumberField)), "number-field-decrement");
    assert.equal((await styleOf(classes, []))("border-color"), LOOK.light.border);
    assert.equal((await styleOf(classes, [".dark"]))("border-color"), LOOK.dark.border);
    assert.equal((await styleOf(classes, []))("border-inline-end-width"), "1px");
  });

  test("otp-field: glass off takes the page colour in both themes", async () => {
    const classes = classOf(await FIELDS["otp-field"].of(), "otp-field-slot");
    for (const at of [[], [".dark"]]) {
      const off = await styleOf(classes, [...at, "[data-orbit-glass=off]"]);
      assert.equal(off("background-color"), "var(--orbit-background)");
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

/* ── Input Group ─────────────────────────────────────────────────────── */

const mounted = [];
async function render(element) {
  const container = document.body.appendChild(document.createElement("div"));
  const app = client.createRoot(container);
  mounted.push(async () => {
    await React.act(async () => app.unmount());
    document.body.removeChild(container);
  });
  await React.act(async () => app.render(element));
  container.render = (next) => React.act(async () => app.render(next));
  return container;
}
const fire = (el, type, extra = {}) =>
  React.act(async () => {
    const event = Object.assign(new Event(type, { bubbles: true, cancelable: true }), extra);
    el.dispatchEvent(event);
    fire.last = event;
  });
const type = (input, text) => {
  // The prototype's setter, since React listens on the node's own
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), "value").set.call(input, text);
  return fire(input, "input");
};
const part = (out, slot) => out.querySelector(`[data-slot="${slot}"]`);
const inputOf = (out) => part(out, "input-group-input");
const buttonOf = (out) => part(out, "input-group-button");

describe("input group", () => {
  afterEach(async () => {
    for (const unmount of mounted.splice(0)) await unmount();
  });

  const weight = async (group, input) => {
    const { InputGroup, InputGroupAddon, InputGroupText, InputGroupButton, InputGroupInput } = await ui("input-group");
    return h(
      InputGroup,
      group,
      h(InputGroupInput, input),
      h(InputGroupAddon, { align: "end" }, h(InputGroupText, null, "kg"), h(InputGroupButton, { "aria-label": "Weigh" }, "+"))
    );
  };

  test("server markup: a group with a bare input and a plain button", async () => {
    const markup = html(await weight({ size: "sm" }, { name: "weight", defaultValue: "2.5" }));
    assert.match(tagOf(markup, "input-group"), /role="group"/);
    assert.match(tagOf(markup, "input-group"), /data-size="sm"/);
    assert.match(tagOf(markup, "input-group-input"), /type="text"/);
    assert.match(tagOf(markup, "input-group-input"), /name="weight"/);
    assert.match(tagOf(markup, "input-group-input"), /value="2.5"/);
    assert.match(tagOf(markup, "input-group-button"), /type="button"/);
    const input = classOf(markup, "input-group-input");
    assert.ok(input.includes("border-0") && input.includes("bg-transparent") && input.includes("outline-none"));
  });

  for (const theme of ["light", "dark"])
    test(`${theme}: the group shows the field look and the input's states`, async () => {
      const at = theme === "dark" ? [".dark"] : [];
      const classes = classOf(html(await weight()), "input-group");
      const on = (state) => `:has([data-slot=input-group-input]${state})`;
      assert.ok(classes.includes("border"));
      const ready = await styleOf(classes, at);
      assert.equal(ready("background-color"), LOOK[theme].fill);
      assert.equal(ready("border-color"), LOOK[theme].border);
      assert.equal((await styleOf(classes, [...at, on(":focus-visible")]))("border-color"), RING);
      assert.equal((await styleOf(classes, [...at, on("[aria-invalid=true]")]))("border-color"), RED);
      const both = await styleOf(classes, [...at, on(":focus-visible"), on("[aria-invalid=true]")]);
      assert.equal(both("border-color"), RED);
      assert.match(both("--tw-ring-color"), /orbit-destructive/);
      const off = await styleOf(classes, [...at, on(":disabled")]);
      assert.equal(off("background-color"), LOOK[theme].off);
      assert.equal(off("border-color"), OFF_BORDER);

      const hover = await styleOf(classes, [...at, ":hover"]);
      assert.equal(hover("border-color"), lifted(LOOK[theme].border));
      const fixed = await styleOf(classes, [...at, ":hover", on("[readonly]:not(:disabled)"), ":has([data-slot=input-group-input][readonly])"]);
      assert.equal(fixed("background-color"), readOnlyFill(LOOK[theme].off));
      assert.equal(fixed("border-color"), LOOK[theme].border);

      const solid = await styleOf(classOf(html(await weight({ glass: false })), "input-group"), at);
      assert.equal(solid("--orbit-field"), "var(--orbit-background)");
      assert.equal(solid("backdrop-filter"), undefined);
    });

  test("sizes follow Input, and a pill sets the shape for the button too", async () => {
    const { Input } = await ui("input");
    const px = (value) => parseFloat(value) * 16;
    for (const size of ["sm", "default", "lg"]) {
      const group = await styleOf(classOf(html(await weight({ size })), "input-group"), []);
      const input = await styleOf(classOf(html(h(Input, { size })), "input"), []);
      assert.equal(px(group("--orbit-group-height")), px(input("height")), size);
      assert.equal(group("font-size"), input("font-size"), size);
    }
    assert.ok(classOf(html(await weight({ shape: "pill" })), "input-group").includes("[--orbit-control-radius:9999px]"));
  });

  test("a tap on the text focuses the input, a tap on the button does not", async () => {
    const out = await render(await weight());
    await fire(part(out, "input-group-text"), "mousedown");
    assert.ok(fire.last.defaultPrevented, "the input keeps its focus");
    await fire(part(out, "input-group-text"), "click");
    assert.equal(document.activeElement, inputOf(out));
    document.activeElement = document.body;
    await fire(buttonOf(out), "mousedown");
    assert.ok(!fire.last.defaultPrevented);
    await fire(buttonOf(out), "click");
    assert.equal(document.activeElement, document.body);
    await fire(part(out, "input-group"), "click");
    assert.equal(document.activeElement, inputOf(out), "the empty part");
  });

  test("the text joins the description, next to the Field's hint", async () => {
    const { Field, FieldLabel, FieldDescription } = await ui("field");
    const out = await render(h(Field, null, h(FieldLabel, null, "Weight"), await weight({}, { "aria-describedby": "own" }), h(FieldDescription, null, "With the box")));
    const input = inputOf(out);
    assert.equal(part(out, "field-label").getAttribute("for"), input.id);
    assert.equal(input.getAttribute("aria-describedby"), `own ${part(out, "input-group-text").id} ${part(out, "field-description").id}`);
  });

  test("invalid and disabled come from the group, the input or the Field", async () => {
    const { Field } = await ui("field");
    for (const element of [await weight({ invalid: true }), await weight({}, { "aria-invalid": true }), h(Field, { invalid: true }, await weight())]) {
      const out = await render(element);
      assert.equal(inputOf(out).getAttribute("aria-invalid"), "true");
    }
    for (const element of [await weight({ disabled: true }), await weight({}, { disabled: true }), h(Field, { disabled: true }, await weight())]) {
      const out = await render(element);
      assert.ok(inputOf(out).disabled);
      assert.ok(buttonOf(out).disabled, "the inner button too");
      assert.ok(part(out, "input-group").hasAttribute("data-disabled"));
    }
    // The same children, so only the Field renders again
    const group = await weight();
    const out = await render(h(Field, { disabled: true }, group));
    await out.render(h(Field, { disabled: false }, group));
    assert.ok(!buttonOf(out).disabled);
    assert.equal(inputOf(out).getAttribute("aria-invalid"), null);
  });

  test("render swaps the input and a button for your own element", async () => {
    const { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } = await ui("input-group");
    const markup = html(
      h(InputGroup, null, h(InputGroupInput, { render: h("input", { "data-mask": "date" }) }), h(InputGroupAddon, { align: "end" }, h(InputGroupButton, { render: h("a", { href: "/scan" }) }, "Scan")))
    );
    assert.match(tagOf(markup, "input-group-input"), /data-mask="date"/);
    assert.match(tagOf(markup, "input-group-button"), /^<a (?!.*type=).*href="\/scan"/);
  });

  test("a part outside the group says so", async () => {
    const { InputGroupInput } = await ui("input-group");
    assert.throws(() => html(h(InputGroupInput)), /InputGroupInput must be used inside <InputGroup>/);
  });
});

describe("search field", () => {
  afterEach(async () => {
    for (const unmount of mounted.splice(0)) await unmount();
  });

  test("shows Clear while there is text; it empties the input and keeps the focus", async () => {
    const { SearchField } = await ui("input-group");
    const seen = [];
    const out = await render(h(SearchField, { "aria-label": "Products", onValueChange: (v) => seen.push(v), onChange: (e) => seen.push(`change:${e.target.value}`) }));
    assert.equal(inputOf(out).type, "search");
    assert.equal(buttonOf(out), null);
    await type(inputOf(out), "linen");
    assert.equal(buttonOf(out).getAttribute("aria-label"), "Clear");
    await fire(buttonOf(out), "click");
    assert.equal(inputOf(out).value, "");
    assert.equal(document.activeElement, inputOf(out));
    assert.equal(buttonOf(out), null);
    assert.deepEqual(seen.filter((v) => !v.startsWith("change:")), ["linen", ""]);
    assert.deepEqual(seen.filter((v) => v.startsWith("change:")), ["change:linen", "change:"]);
  });

  test("Escape clears the text first, and is left alone when there is none", async () => {
    const { SearchField } = await ui("input-group");
    let outer = 0;
    const out = await render(h("div", { onKeyDown: () => outer++ }, h(SearchField, { "aria-label": "Products", defaultValue: "linen", labels: { clear: "Hapus" } })));
    assert.equal(buttonOf(out).getAttribute("aria-label"), "Hapus");
    await fire(inputOf(out), "keydown", { key: "Escape" });
    assert.equal(inputOf(out).value, "");
    assert.equal(outer, 0, "a dialog around it stays open");
    await fire(inputOf(out), "keydown", { key: "Escape" });
    assert.equal(outer, 1);
    assert.ok(!fire.last.defaultPrevented);
  });

  test("a controlled value decides, and a read-only one has no Clear", async () => {
    const { SearchField } = await ui("input-group");
    let asked;
    const at = (value, props) => h(SearchField, { "aria-label": "Products", value, onValueChange: (v) => (asked = v), ...props });
    const out = await render(at("linen"));
    await fire(buttonOf(out), "click");
    assert.equal(asked, "");
    assert.ok(buttonOf(out), "still there until the value changes");
    await out.render(at(""));
    assert.equal(buttonOf(out), null);
    assert.equal(tagOf(html(at("linen", { readOnly: true })), "input-group-button"), undefined);
  });

  test("a form reset puts Clear away", async () => {
    const { SearchField } = await ui("input-group");
    const out = await render(h("form", null, h(SearchField, { "aria-label": "Products" })));
    await type(inputOf(out), "linen");
    inputOf(out).value = "";
    await React.act(async () => {
      out.querySelector("form").dispatchEvent(new Event("reset", { bubbles: true }));
      await new Promise((resolve) => setTimeout(resolve, 5));
    });
    assert.equal(buttonOf(out), null);
  });
});

describe("password field", () => {
  afterEach(async () => {
    for (const unmount of mounted.splice(0)) await unmount();
  });

  test("the toggle shows and hides the text, says so, and keeps the cursor", async () => {
    const { PasswordField } = await ui("input-group");
    const out = await render(h(PasswordField, { "aria-label": "Password", defaultValue: "orbit-moon-42" }));
    const input = inputOf(out);
    const toggle = buttonOf(out);
    assert.equal(input.type, "password");
    assert.equal(toggle.getAttribute("aria-label"), "Show password");
    assert.equal(toggle.getAttribute("aria-pressed"), "false");
    input.focus();
    input.setSelectionRange(5, 5);
    await fire(toggle, "mousedown");
    assert.ok(fire.last.defaultPrevented, "the focus stays in the input");
    let restored;
    input.setSelectionRange = (...range) => (restored = range);
    await fire(toggle, "click");
    assert.equal(input.type, "text");
    assert.equal(toggle.getAttribute("aria-pressed"), "true");
    assert.deepEqual(restored, [5, 5]);
    await fire(toggle, "click");
    assert.equal(input.type, "password");
  });

  test("it hides again when the form is sent", async () => {
    const { PasswordField } = await ui("input-group");
    const out = await render(h("form", null, h(PasswordField, { "aria-label": "Password" })));
    await fire(buttonOf(out), "click");
    assert.equal(inputOf(out).type, "text");
    await fire(out.querySelector("form"), "submit");
    assert.equal(inputOf(out).type, "password");
  });
});

describe("copy field", () => {
  let clipboard;
  before(() => {
    clipboard = Object.getOwnPropertyDescriptor(globalThis.navigator, "clipboard");
  });
  afterEach(async () => {
    for (const unmount of mounted.splice(0)) await unmount();
    if (clipboard) Object.defineProperty(globalThis.navigator, "clipboard", clipboard);
    else delete globalThis.navigator.clipboard;
    delete document.execCommand;
  });
  const setClipboard = (writeText) => Object.defineProperty(globalThis.navigator, "clipboard", { value: { writeText }, configurable: true });

  test("copies the value and says Copied for 2 seconds", async (t) => {
    const { CopyField } = await ui("input-group");
    let written, told;
    setClipboard(async (text) => void (written = text));
    const out = await render(h(CopyField, { "aria-label": "Invite link", value: "shop.example/i/7Q2K", onCopied: (v) => (told = v) }));
    const status = () => out.querySelector("[role=status]").textContent;
    assert.match(tagOf(html(h(CopyField, { value: "a" })), "input-group-input"), /readonly=""/i);
    assert.equal(buttonOf(out).getAttribute("aria-label"), "Copy");
    assert.equal(status(), "");
    t.mock.timers.enable({ apis: ["setTimeout"] });
    await fire(buttonOf(out), "click");
    assert.equal(written, "shop.example/i/7Q2K");
    assert.equal(told, "shop.example/i/7Q2K");
    assert.equal(status(), "Copied");
    await React.act(async () => t.mock.timers.tick(1999));
    assert.equal(status(), "Copied");
    await React.act(async () => t.mock.timers.tick(1));
    assert.equal(status(), "");
  });

  test("without clipboard access it selects the text, and only says Copied when it was", async () => {
    const { CopyField } = await ui("input-group");
    setClipboard(async () => {
      throw new Error("NotAllowedError");
    });
    const out = await render(h(CopyField, { "aria-label": "Invite link", value: "abc", labels: { copied: "Tersalin" } }));
    await fire(buttonOf(out), "click");
    assert.deepEqual([inputOf(out).selectionStart, inputOf(out).selectionEnd], [0, 3]);
    assert.equal(out.querySelector("[role=status]").textContent, "");
    document.execCommand = () => true;
    await fire(buttonOf(out), "click");
    assert.equal(out.querySelector("[role=status]").textContent, "Tersalin");
  });
});
