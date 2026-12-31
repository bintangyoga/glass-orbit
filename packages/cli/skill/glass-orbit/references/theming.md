# Theming

Glass Orbit uses CSS variables for full color customization. Rebrand with one variable, or create your own theme with a JSON file.

Docs: https://orbit.bintangyoga.dev/docs/theming

## Use your brand color

Set one variable after the Glass Orbit theme in your global CSS. Primary, focus ring, accent and the glass gradient are all derived from it, in light and dark mode. Try it on this page:

`globals.css`:

```css
/* globals.css, after the glass-orbit theme block */
:root {
  --orbit-brand: #e11d48;
}
```

Or put it in a theme file and apply it. The file can be this small:

```
// brand.json
{ "brand": "#e11d48" }

npx glass-orbit theme apply brand.json
```

Any single color can still be set on its own, for example `--orbit-primary-foreground` for text on the brand color, `--orbit-overlay` for the backdrop behind sheets (half as strong behind a side drawer, or set `--orbit-drawer-overlay`), `--orbit-surface-opacity` for how solid sheets and menus are (0 to 1), or `--orbit-shadow` for shadow color. Cards have no drop shadow; set `--orbit-card-shadow` to its strength, for example `25%`, to turn one on. Components use no fixed colors of their own.

Dialogs and sheets have their own edge, so they stand out from the page in dark mode: `--orbit-dialog-border` for the border and `--orbit-dialog-highlight-opacity` for the light line along the top (0 to 1). The dark theme sets them to `#3a3a66` and `0.18`. Left unset, as in light mode, they use `--orbit-border` and `--orbit-highlight-opacity`.

Illustrations have four dark mode colors of their own: `--orbit-illustration-surface`, `--orbit-illustration-muted`, `--orbit-illustration-line` and `--orbit-illustration-ink`. The dark theme sets them to `#1e1e34`, `#32325a`, `#565688` and `#a8a8d0`, so panels and outlines stand out from the page. Left unset, as in light mode, they are mixed from `--orbit-background` and `--orbit-foreground` as before.

Every control that can be pressed (buttons, tabs, switches, checkboxes, menu items, select and date triggers, calendar days) shows the pointer cursor on hover, and no pointer when disabled. For the operating system's arrow everywhere instead, set `--orbit-cursor: default` in `:root`. One control can still take a `cursor-*` class of its own.

Animations are customizable the same way. See [Motion](motion.md) for the bouncy preset and the timing variables.

## Fields

Every text field, picker and select, from Input and Date Picker to Number Field and Tag Input, shares one look: near white with a clear border in light mode, a little lighter than the page in dark mode. A grey field with muted text is disabled; the same grey with normal text is read-only. The border gets a little darker on hover (lighter in dark mode), unless the field is disabled, read-only, in error or has the focus. Six optional variables change it for every field at once. The theme does not set them; left unset, fields mix their colors from the theme.

`--orbit-field`: the fill. Default 1% of the foreground on the background, 7% in dark mode. `variant="solid"` does not use it and stays the page color

`--orbit-field-border`: the border. Default 36% of the foreground on `--orbit-input`, 18% in dark mode. Focus and errors keep their own colors

`--orbit-field-disabled`: the fill of a disabled field. Default 7% of the foreground on the background, 2.5% in dark mode

`--orbit-field-disabled-border`: its border. Default `--orbit-border`

`--orbit-field-readonly`: the fill of a read-only field. Default the same as a disabled one

`--orbit-field-hover`: how much of the foreground the border takes on hover. Default `20%`; `0%` turns it off

A value in `:root` holds in dark mode too, so set it in `.dark` as well when the two differ. To get the earlier grey fill and softer border back in light mode, add this after the theme block:

`globals.css`:

```css
:root,
.dark {
  --orbit-field: color-mix(in srgb, var(--orbit-foreground) 7%, var(--orbit-background));
  --orbit-field-border: color-mix(in srgb, var(--orbit-foreground) 18%, var(--orbit-input));
}
```

In light mode a ready and a disabled field then have the same fill again. For one field, set the variable on it: `<Input className="[--orbit-field:transparent]" />` works in both modes, while a `bg-*` or `border-*` color class does not reach dark mode.

## Custom Themes

Create a JSON file with your theme definition:

`my-theme.json`:

```json
{
  "name": "my-theme",
  "colors": {
    "background": "#0a0a0f",
    "foreground": "#fafafa",
    "primary": "#3087ed",
    "primary-foreground": "#ffffff",
    "border": "#1e1e3a",
    "ring": "#3087ed"
  },
  "gradient": {
    "gradient": "#3087ed",
    "gradient-highlight": "#3dc3fb",
    "gradient-shadow": "#015ecb",
    "gradient-opacity": 0.6,
    "glow-intensity": 0.3
  },
  "depth": {
    "highlight": "#ffffff",
    "highlight-opacity": 0.08,
    "inner-shadow": 0.3,
    "inner-gradient-direction": "to-bottom"
  },
  "radius": "0.5rem"
}
```

Or answer a few prompts and let the CLI write the file, then apply it to your global CSS:

```bash
npx glass-orbit theme generate
npx glass-orbit theme apply glass-orbit-theme-my-theme.json
```

## Gradient Settings

**gradient** — main gradient color used for the glass shine line

**gradient-highlight** — lighter version for reflections

**gradient-shadow** — darker version for depth and glow

**gradient-opacity** — visibility of the shine line (0-1)

**glow-intensity** — how far the primary button lifts off the page (0-1). 0 gives a flat button with only a 1px contact shadow

## Shape

Set `data-orbit-shape="pill"` on `<html>` (or any parent) and buttons, fields, tabs, pagination, list rows, checkboxes and badges turn fully round. Without it they follow `--orbit-radius`. Cards, dialogs, popovers, toasts and tables keep their corners.

A component's own `shape` prop wins: `<Button shape="rounded" />` stays rounded inside a pill app. The Orbit panel has a Shape control to try it.

## Default theme variables

What `npx glass-orbit init` writes to the global CSS file. Override any of them after this block.

```css
/* glass-orbit theme — generated by glass-orbit CLI */
/* Rebrand: set --orbit-brand (below, or in your own :root after this block), */
/* or "brand" in your theme JSON and run: npx glass-orbit theme apply <file> */

:root {
  /* ── glass-orbit-light ── */
  color-scheme: light;
  --orbit-brand: #0090fe;
  --orbit-background: #ffffff;
  --orbit-foreground: #0a0a0f;
  --orbit-card: #f8f8fa;
  --orbit-card-foreground: #0a0a0f;
  --orbit-popover: #ffffff;
  --orbit-popover-foreground: #0a0a0f;
  --orbit-primary: var(--orbit-brand);
  --orbit-primary-foreground: #ffffff;
  --orbit-secondary: #f0f0f5;
  --orbit-secondary-foreground: #0a0a0f;
  --orbit-muted: #f0f0f5;
  --orbit-muted-foreground: #6b6b80;
  --orbit-accent: var(--orbit-gradient-highlight);
  --orbit-accent-foreground: #0a0a0f;
  --orbit-destructive: #ef4444;
  --orbit-destructive-foreground: #ffffff;
  --orbit-border: #e0e0ea;
  --orbit-input: #e0e0ea;
  --orbit-ring: var(--orbit-primary);
  --orbit-gradient: var(--orbit-primary);
  --orbit-gradient-highlight: color-mix(in oklab, var(--orbit-brand) 55%, white);
  --orbit-gradient-shadow: color-mix(in oklab, var(--orbit-brand) 65%, black);
  --orbit-gradient-opacity: 0.5;
  --orbit-glow-intensity: 0.2;
  --orbit-highlight: #ffffff;
  --orbit-highlight-opacity: 0.7;
  --orbit-inner-shadow: 0.1;
  --orbit-inner-gradient-direction: to-bottom;
  --orbit-shadow: #0a0a1f;
  --orbit-overlay: rgb(10 10 31 / 0.35);
  --orbit-surface-opacity: 0.94;
  --orbit-radius: 0.5rem;
}

.dark {
  /* ── glass-orbit-dark ── */
  color-scheme: dark;
  --orbit-background: #0a0a0f;
  --orbit-foreground: #fafafa;
  --orbit-card: #0f0f18;
  --orbit-card-foreground: #fafafa;
  --orbit-popover: #0f0f18;
  --orbit-popover-foreground: #fafafa;
  --orbit-primary: color-mix(in oklab, var(--orbit-brand) 88%, white);
  --orbit-primary-foreground: #ffffff;
  --orbit-secondary: #1a1a2e;
  --orbit-secondary-foreground: #fafafa;
  --orbit-muted: #16162a;
  --orbit-muted-foreground: #8888aa;
  --orbit-accent: var(--orbit-gradient-highlight);
  --orbit-accent-foreground: #ffffff;
  --orbit-destructive: #ef4444;
  --orbit-destructive-foreground: #ffffff;
  --orbit-border: #1e1e3a;
  --orbit-input: #1e1e3a;
  --orbit-ring: var(--orbit-primary);
  --orbit-gradient: var(--orbit-primary);
  --orbit-gradient-highlight: color-mix(in oklab, var(--orbit-brand) 55%, white);
  --orbit-gradient-shadow: color-mix(in oklab, var(--orbit-brand) 65%, black);
  --orbit-gradient-opacity: 0.6;
  --orbit-glow-intensity: 0.3;
  --orbit-highlight: #ffffff;
  --orbit-highlight-opacity: 0.08;
  --orbit-inner-shadow: 0.3;
  --orbit-inner-gradient-direction: to-bottom;
  --orbit-shadow: #000000;
  --orbit-overlay: rgb(0 0 0 / 0.6);
  --orbit-surface-opacity: 0.85;
  --orbit-dialog-border: #3a3a66;
  --orbit-dialog-highlight-opacity: 0.18;
  --orbit-illustration-surface: #1e1e34;
  --orbit-illustration-muted: #32325a;
  --orbit-illustration-line: #565688;
  --orbit-illustration-ink: #a8a8d0;
  --orbit-radius: 0.5rem;
}
/* glass-orbit theme:end */
```
