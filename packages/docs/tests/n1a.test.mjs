// Tests for ConfirmDialog, HelpHint, the link Button and TabsCount. Vite loads the
// sources; the overlays open for real, on the small DOM in small-dom.mjs.
import { after, afterEach, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import postcss from "postcss";
import tailwindcss from "tailwindcss";
import { createServer } from "vite";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { installDom } from "./small-dom.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const h = (...args) => React.createElement(...args);
const html = (element) => renderToStaticMarkup(element);
let server;
let client;
let mounted = [];
const ui = (name) => server.ssrLoadModule(`@registry/${name}`);

before(async () => {
  installDom();
  client = await import("react-dom/client");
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

afterEach(async () => {
  for (const reactRoot of mounted) await React.act(async () => reactRoot.unmount());
  mounted = [];
});

const settle = (ms = 20) => React.act(() => new Promise((resolve) => setTimeout(resolve, ms)));
async function render(element) {
  const reactRoot = client.createRoot(document.body.appendChild(document.createElement("div")));
  mounted.push(reactRoot);
  await React.act(async () => reactRoot.render(element));
  await settle();
  return (next) => React.act(async () => reactRoot.render(next));
}
const slot = (name) => document.querySelectorAll(`[data-slot="${name}"]`)[0] ?? null;
const textOf = (ids) => (ids ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" ");
async function press(name) {
  await React.act(async () => slot(name).click());
  await settle();
}
async function escape() {
  const event = Object.assign(new KeyboardEvent("keydown", { bubbles: true, cancelable: true }), { key: "Escape" });
  await React.act(async () => document.body.dispatchEvent(event));
  await settle();
}
/** A Promise with its resolve and reject in reach. */
function deferred() {
  const out = {};
  out.promise = new Promise((resolve, reject) => Object.assign(out, { resolve, reject }));
  return out;
}

/** The CSS rules Tailwind makes of a class string, as [selector, declarations, media]. */
async function rules(classes) {
  const config = { darkMode: "class", content: [{ raw: classes, extension: "html" }], corePlugins: { preflight: false } };
  const { root: css } = await postcss([tailwindcss(config)]).process("@tailwind utilities;", { from: undefined });
  const found = [];
  css.walkRules((rule) => {
    const media = rule.parent.type === "atrule" ? rule.parent.params : "";
    found.push([rule.selector.replace(/\\/g, ""), rule.nodes.map(String).join("; "), media]);
  });
  return found;
}

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const mix = (a, b, share) => a.map((v, i) => v * share + b[i] * (1 - share));
const luminance = (color) => {
  const [r, g, b] = color.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};
const themes = async () => {
  const { orbitLight, orbitDark } = await server.ssrLoadModule(path.join(root, "../cli/src/theme.ts"));
  return { light: orbitLight.colors, dark: orbitDark.colors };
};

describe("confirm dialog", () => {
  const dialog = async (props, { content, action, cancel, extra } = {}) => {
    const c = await ui("confirm-dialog");
    return h(
      c.ConfirmDialog,
      props,
      h(c.ConfirmDialogTrigger, null, "Delete"),
      h(
        c.ConfirmDialogContent,
        content,
        h(
          c.ConfirmDialogHeader,
          null,
          h(c.ConfirmDialogIcon, null, h("svg")),
          h(c.ConfirmDialogTitle, null, "Delete it?"),
          h(c.ConfirmDialogDescription, null, "You can't undo this.")
        ),
        extra,
        h(
          c.ConfirmDialogFooter,
          null,
          h(c.ConfirmDialogCancel, cancel),
          h(c.ConfirmDialogAction, { loadingText: "Deleting…", ...action }, "Delete it")
        )
      )
    );
  };
  const isOpen = () => slot("confirm-dialog-content")?.hasAttribute("data-open") ?? false;

  test("a second press, or one after Cancel, does not confirm while it closes", async () => {
    let runs = 0;
    await render(await dialog({ defaultOpen: true, onConfirm: () => void (runs += 1) }));
    const action = slot("confirm-dialog-action");
    await React.act(async () => action.click());
    await React.act(async () => action.click());
    assert.equal(runs, 1);
    await React.act(async () => mounted.pop().unmount());

    await render(await dialog({ defaultOpen: true, onConfirm: () => void (runs += 1) }));
    const late = slot("confirm-dialog-action");
    await React.act(async () => slot("confirm-dialog-cancel").click());
    await React.act(async () => late.click());
    assert.equal(runs, 1);
  });

  test("is an alertdialog named by its title and description, with no X", async () => {
    await render(await dialog({}));
    assert.equal(slot("confirm-dialog-content"), null);
    await press("confirm-dialog-trigger");
    const content = slot("confirm-dialog-content");
    assert.equal(content.getAttribute("role"), "alertdialog");
    assert.equal(textOf(content.getAttribute("aria-labelledby")), "Delete it?");
    assert.equal(textOf(content.getAttribute("aria-describedby")), "You can't undo this.");
    assert.equal(slot("confirm-dialog-icon").getAttribute("aria-hidden"), "true");
    assert.equal(slot("dialog-close"), null);
    assert.ok(content.getAttribute("class").split(" ").includes("md:max-w-sm"), "384px modal");
  });

  test("focus starts on Cancel when destructive, on confirm otherwise", async () => {
    await render(await dialog({ defaultOpen: true, tone: "destructive" }));
    assert.equal(document.activeElement, slot("confirm-dialog-cancel"));
    assert.equal(slot("confirm-dialog-action").getAttribute("data-variant"), "destructive");
    await React.act(async () => mounted.pop().unmount());

    await render(await dialog({ defaultOpen: true }));
    assert.equal(document.activeElement, slot("confirm-dialog-action"));
    assert.equal(slot("confirm-dialog-action").getAttribute("data-variant"), "default");
    await React.act(async () => mounted.pop().unmount());

    // A confirm button that can't take the focus yet leaves it to Cancel
    await render(await dialog({ defaultOpen: true }, { action: { disabled: true } }));
    assert.equal(document.activeElement, slot("confirm-dialog-cancel"));
  });

  test("confirm runs onConfirm and closes; Cancel and Escape close without it", async () => {
    let calls = 0;
    const changes = [];
    await render(await dialog({ onConfirm: () => (calls += 1), onOpenChange: (open) => changes.push(open) }));
    for (const close of [() => press("confirm-dialog-cancel"), escape, () => press("confirm-dialog-action")]) {
      await press("confirm-dialog-trigger");
      assert.equal(isOpen(), true);
      assert.equal(calls, 0);
      await close();
      assert.equal(isOpen(), false);
    }
    assert.equal(calls, 1);
    assert.deepEqual(changes, [true, false, true, false, true, false]);
  });

  test("a Promise keeps it open and busy until it resolves", async () => {
    const work = deferred();
    let calls = 0;
    let cancelled = 0;
    const onConfirm = () => {
      calls += 1;
      return work.promise;
    };
    await render(await dialog({ defaultOpen: true, onConfirm }, { cancel: { onClick: () => (cancelled += 1) } }));
    await press("confirm-dialog-action");
    const action = slot("confirm-dialog-action");
    assert.equal(action.getAttribute("aria-busy"), "true");
    assert.equal(action.textContent, "Deleting…");
    // Off, but not `disabled`: that would drop the focus out of the dialog
    assert.equal(slot("confirm-dialog-cancel").getAttribute("aria-disabled"), "true");
    assert.equal(slot("confirm-dialog-cancel").hasAttribute("disabled"), false);

    await press("confirm-dialog-cancel");
    await escape();
    await press("confirm-dialog-action");
    assert.equal(isOpen(), true);
    assert.deepEqual([calls, cancelled], [1, 0]);

    await React.act(async () => work.resolve());
    await settle();
    assert.equal(isOpen(), false);
  });

  test("a rejected Promise leaves it open, ready to try again", async (t) => {
    const logged = t.mock.method(console, "error", () => {});
    let work = deferred();
    await render(await dialog({ defaultOpen: true, onConfirm: () => work.promise }));
    await press("confirm-dialog-action");
    const error = new Error("offline");
    await React.act(async () => work.reject(error));
    await settle();
    assert.equal(isOpen(), true);
    assert.equal(slot("confirm-dialog-action").textContent, "Delete it");
    assert.equal(slot("confirm-dialog-cancel").hasAttribute("aria-disabled"), false);
    assert.ok(logged.mock.calls.some((call) => call.arguments[0] === error), "the error is not swallowed");

    work = deferred();
    await press("confirm-dialog-action");
    await React.act(async () => work.resolve());
    await settle();
    assert.equal(isOpen(), false);
  });

  test("loading from outside: busy, and confirming doesn't close by itself", async () => {
    let calls = 0;
    const at = (props) => dialog({ open: true, onConfirm: () => void (calls += 1), ...props });
    const changes = [];
    const onOpenChange = (open) => changes.push(open);
    const update = await render(await at({ loading: false, onOpenChange }));
    await press("confirm-dialog-action");
    assert.deepEqual([calls, changes.length], [1, 0]);
    await update(await at({ loading: true, onOpenChange }));
    assert.equal(slot("confirm-dialog-action").getAttribute("aria-busy"), "true");
    await escape();
    assert.equal(changes.length, 0);
    // Closing it from outside always works
    await update(await at({ loading: true, open: false, onOpenChange }));
    await settle();
    assert.equal(isOpen(), false);
  });

  test("a host that keeps it open after confirming gets its button back", async () => {
    await render(await dialog({ open: true, onConfirm: () => Promise.resolve() }));
    await press("confirm-dialog-action");
    assert.equal(slot("confirm-dialog-action").hasAttribute("aria-busy"), false);
  });

  test("a Promise from an earlier opening doesn't close a later one", async () => {
    const work = deferred();
    const at = (open) => dialog({ open, onOpenChange: () => assert.fail("closed by the old one"), onConfirm: () => work.promise });
    const update = await render(await at(true));
    await press("confirm-dialog-action");
    await update(await at(false));
    await settle();
    await update(await at(true));
    await settle();
    assert.equal(slot("confirm-dialog-action").hasAttribute("aria-busy"), false);
    await React.act(async () => work.resolve());
    await settle();
    assert.equal(isOpen(), true);
  });

  test("the action's own onClick can stop the confirm", async () => {
    await render(
      await dialog(
        { defaultOpen: true, onConfirm: () => assert.fail("confirmed") },
        { action: { onClick: (event) => event.preventDefault() } }
      )
    );
    await press("confirm-dialog-action");
    assert.equal(isOpen(), true);
  });

  test("glass={false} gives a solid surface", async () => {
    await render(await dialog({ defaultOpen: true }, { content: { glass: false } }));
    const content = slot("confirm-dialog-content");
    assert.equal(content.getAttribute("data-orbit-glass"), "off");
    assert.ok(content.getAttribute("class").split(" ").includes("bg-[var(--orbit-popover)]"));
    assert.doesNotMatch(content.getAttribute("class"), /backdrop-blur-2xl/);
  });

  test("title and description sit beside the icon", async () => {
    await render(await dialog({ defaultOpen: true }));
    const css = await rules(slot("confirm-dialog-header").getAttribute("class"));
    const icon = ":has(>[data-slot=confirm-dialog-icon])";
    assert.ok(css.some(([sel, body]) => sel.endsWith(icon) && body.includes("auto minmax(0,1fr)")));
    assert.ok(css.some(([sel, body]) => sel.endsWith(`${icon}>:not([data-slot=confirm-dialog-icon])`) && body === "grid-column-start: 2"));
  });

  test("parts outside ConfirmDialog say so", async () => {
    const { ConfirmDialogAction } = await ui("confirm-dialog");
    assert.throws(() => html(h(ConfirmDialogAction, null, "Go")), /must be inside <ConfirmDialog>/);
  });
});

describe("help hint", () => {
  test("a button named after its label that opens the text", async () => {
    const { HelpHint } = await ui("help-hint");
    await render(h(HelpHint, { label: "Lead time" }, "Days until the goods arrive."));
    const trigger = slot("help-hint-trigger");
    assert.equal(trigger.localName, "button");
    assert.equal(trigger.getAttribute("aria-label"), "Help: Lead time");
    assert.equal(trigger.getAttribute("aria-expanded"), "false");
    assert.equal(slot("help-hint-content"), null);

    await press("help-hint-trigger");
    const content = slot("help-hint-content");
    assert.equal(trigger.getAttribute("aria-expanded"), "true");
    assert.ok(trigger.hasAttribute("data-popup-open"));
    // A small panel on phones too, with no sheet around it
    assert.equal(content.getAttribute("data-layout"), "popover");
    assert.equal(slot("popover-backdrop"), null);
    assert.equal(content.getAttribute("aria-label"), "Lead time");
    assert.equal(textOf(content.getAttribute("aria-describedby")), "Days until the goods arrive.");
    await escape();
    assert.equal(trigger.getAttribute("aria-expanded"), "false");
  });

  test("a title names the panel instead of the label", async () => {
    const { HelpHint } = await ui("help-hint");
    await render(h(HelpHint, { label: "Repeat rate", title: "Repeat rate, 60 days", defaultOpen: true }, "Buyers who came back."));
    const content = slot("help-hint-content");
    assert.equal(textOf(content.getAttribute("aria-labelledby")), "Repeat rate, 60 days");
    assert.equal(content.hasAttribute("aria-label"), false);
  });

  test('layout="responsive" is a sheet titled by the label', async () => {
    const { HelpHint } = await ui("help-hint");
    await render(h(HelpHint, { label: "Lead time", layout: "responsive", closeLabel: "Tutup", defaultOpen: true }, "Days."));
    const content = slot("help-hint-content");
    assert.equal(content.getAttribute("data-layout"), "responsive");
    assert.equal(textOf(content.getAttribute("aria-labelledby")), "Lead time");
    assert.ok(slot("popover-header").getAttribute("class").split(" ").includes("md:hidden"));
    assert.equal(slot("popover-close-button").getAttribute("aria-label"), "Tutup");
  });

  test("works as controlled, with your own trigger name, and solid", async () => {
    const { HelpHint } = await ui("help-hint");
    const changes = [];
    await render(
      h(HelpHint, { label: "Lead time", triggerLabel: "Bantuan: Lead time", glass: false, open: true, onOpenChange: (open) => changes.push(open) }, "Days.")
    );
    assert.equal(slot("help-hint-trigger").getAttribute("aria-label"), "Bantuan: Lead time");
    assert.equal(slot("help-hint-content").getAttribute("data-orbit-glass"), "off");
    await escape();
    assert.deepEqual(changes, [false]);
    assert.ok(slot("help-hint-content").hasAttribute("data-open"), "the host decides");
  });

  test("has a 44px touch area on phones that stops at the input in a Field", async () => {
    const { HelpHint } = await ui("help-hint");
    const out = html(h(HelpHint, { label: "Lead time" }, "Days."));
    const css = await rules(out.match(/<button[^>]*class="([^"]*)"/)[1].replaceAll("&amp;", "&"));
    const px = (inField, side) => {
      const rule = css.find(([sel, body]) => sel.startsWith("[data-slot=field-label-row]") === inField && new RegExp(`(^|; )${side}: `).test(body));
      return Number(rule[1].match(new RegExp(`${side}: (-?[\\d.]+)px`))[1]);
    };
    for (const inField of [false, true]) assert.equal(18 - px(inField, "top") - px(inField, "bottom"), 44);
    // Row 20px, icon 18px: 1px below the icon, then the Field's 8px gap
    assert.equal(-px(true, "bottom"), 9);
    assert.ok(css.some(([sel, body, media]) => sel.startsWith(".md:after:hidden") && body.includes("display: none") && media));
  });

  test("a word joiner keeps the ? with the last word", async () => {
    const { HelpHint } = await ui("help-hint");
    const out = html(h("p", null, "Repeat rate", h(HelpHint, { label: "Repeat rate" }, "Buyers.")));
    assert.match(out, /Repeat rate<span data-slot="help-hint" class="[^"]*whitespace-nowrap[^"]*">\u2060<button/);
  });
});

describe("button, link variant", () => {
  test("has no fill, a 4px side padding and the usual heights", async () => {
    const { buttonVariants } = await ui("button");
    const { cn } = await server.ssrLoadModule("@/lib/utils");
    for (const size of ["sm", undefined, "lg"]) {
      const link = cn(buttonVariants({ variant: "link", size })).split(" ");
      const other = cn(buttonVariants({ variant: "ghost", size })).split(" ");
      assert.deepEqual(link.filter((c) => /^(md:)?px-/.test(c)), ["px-1", "md:px-1"], String(size));
      const heights = (list) => list.filter((c) => /^(md:)?h-/.test(c));
      assert.deepEqual(heights(link), heights(other));
      for (const cls of ["bg-transparent", "!bg-none", "border-transparent", "hover:underline"]) assert.ok(link.includes(cls), cls);
    }
  });

  test("renders a button or your own link", async () => {
    const { Button } = await ui("button");
    assert.match(html(h(Button, { variant: "link" }, "View all")), /^<button[^>]*data-variant="link"/);
    assert.match(html(h(Button, { variant: "link", render: h("a", { href: "/orders" }) }, "View all")), /^<a href="\/orders"[^>]*>View all<\/a>$/);
  });

  test("its text reads at 4.5:1 or more in both themes", async () => {
    const { buttonVariants } = await ui("button");
    const share = Number(buttonVariants({ variant: "link" }).match(/ text-\[color-mix\(in_srgb,var\(--orbit-primary\)_(\d+)%,var\(--orbit-foreground\)\)\]/)[1]) / 100;
    for (const [name, colors] of Object.entries(await themes())) {
      const text = mix(rgb(colors.primary), rgb(colors.foreground), share);
      for (const surface of ["background", "card"]) {
        const ratio = contrast(text, rgb(colors[surface]));
        assert.ok(ratio >= 4.5, `${name} on ${surface}: ${ratio.toFixed(2)}`);
      }
    }
  });
});

describe("tabs count", () => {
  const count = async (props, children) => {
    const { TabsCount } = await ui("tabs");
    const out = html(h(TabsCount, props, children));
    return {
      out,
      shown: out.match(/aria-hidden="true">([^<]*)</)?.[1],
      read: out.match(/class="sr-only">([^<]*)</)?.[1],
    };
  };

  test("shows 99+ above the max and reads the full number", async () => {
    for (const [props, children, shown, read] of [
      [null, 128, "99+", ", 128"],
      [null, 99, "99", ", 99"],
      [null, 0, "0", ", 0"],
      [{ max: 999 }, 412, "412", ", 412"],
      [{ max: 999 }, 1240, "999+", ", 1240"],
      [{ label: "unpaid orders" }, 128, "99+", ", 128 unpaid orders"],
      [null, "New", "New", ", New"],
    ]) {
      const got = await count(props, children);
      assert.deepEqual([got.shown, got.read], [shown, read]);
    }
    assert.equal((await count(null, undefined)).out, "", "nothing while the count loads");
  });

  test("a tab reads its label, then the count", async () => {
    const { Tabs, TabsList, TabsTrigger, TabsCount } = await ui("tabs");
    const out = html(
      h(Tabs, { defaultValue: "a" }, h(TabsList, null, h(TabsTrigger, { value: "a" }, "Unpaid ", h(TabsCount, null, 128))))
    );
    const spoken = out.replace(/<span aria-hidden="true"[^>]*>[^<]*<\/span>/g, "").replace(/<[^>]+>/g, "");
    assert.equal(spoken.trim(), "Unpaid , 128");
    assert.match(out, /<button[^>]*class="group\/tabs-trigger /);
  });

  test("its number reads at 4.5:1 or more in every state, in both themes", async () => {
    const { out } = await count(null, 1);
    const classes = out.match(/class="([^"]*)"/)[1].replaceAll("&amp;", "&").split(" ");
    const percent = (pattern) => Number(classes.map((c) => c.match(pattern)).find(Boolean)[1]) / 100;
    const active = String.raw`group-data-\[active\]\/tabs-trigger:`;
    for (const [name, hex] of Object.entries(await themes())) {
      const c = Object.fromEntries(Object.entries(hex).map(([key, value]) => [key, rgb(value)]));
      const tint = percent(new RegExp(`^${name === "dark" ? String.raw`\[\.dark_&\]:` : ""}${active}bg-.*primary\\)_(\\d+)%`));
      const check = (state, text, pill) => {
        const ratio = contrast(text, pill);
        assert.ok(ratio >= 4.5, `${name}, ${state}: ${ratio.toFixed(2)}`);
      };
      const idle = mix(c["muted-foreground"], c.foreground, percent(/^text-.*muted-foreground\)_(\d+)%/));
      const grey = percent(/^bg-.*foreground\)_(\d+)%/);
      const track = mix(c.muted, c.background, 0.6);
      check("inactive, segmented", idle, mix(c.foreground, track, grey));
      check("inactive, underline", idle, mix(c.foreground, c.background, grey));
      const brand = mix(c.primary, c.foreground, percent(new RegExp(`^${active}text-.*primary\\)_(\\d+)%`)));
      check("active, underline", brand, mix(c.primary, c.background, tint));
      check("active, surface", brand, mix(c.primary, c.popover, tint));
      const dark = mix(c.primary, [0, 0, 0], percent(/accent=primary.*text-.*primary\)_(\d+)%,black/));
      check("active, primary", dark, [1, 1, 1]);
    }
  });

  test("the white pill beats the tint, in the dark theme too", async () => {
    const { out } = await count(null, 1);
    const css = await rules(out.match(/class="([^"]*)"/)[1].replaceAll("&amp;", "&"));
    const weight = (sel) => (sel.replace(/\.(?:group|data|\[|text|bg)[^ ]*$/, "").match(/\[data-|\.dark|\.group/g) ?? []).length;
    const fills = css.filter(([, body]) => body.includes("background-color"));
    const white = fills.find(([, body]) => body.includes("255 255 255"));
    for (const other of fills) if (other !== white) assert.ok(weight(white[0]) > weight(other[0]), other[0]);
  });
});
