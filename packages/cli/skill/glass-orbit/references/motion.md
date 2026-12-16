# Motion

Glass Orbit moves calmly by default. Switch to the bouncy preset for a small overshoot that settles, or tune each animation with CSS variables. Closing always stays quick.

Docs: https://orbit.bintangyoga.dev/docs/motion

## Try it

Pick a preset, then open the dialog and the menu, switch tabs and press the button. On a phone, or below 768px, the dialog and menu are sheets.

## Bouncy preset

Put the attribute on <html> so dialogs and menus, which render at the end of <body>, get it too. Leave it off and nothing changes.

`index.html`:

```html
<!-- index.html, or your root layout -->
<html data-orbit-motion="bouncy">
```

You can also put it on one component, for example `<DialogContent data-orbit-motion="bouncy">` or `<Button data-orbit-motion="bouncy">`, to make only that one bouncy.

## Your own timing

Every animation reads its curve and duration from a variable, with the default shown here as the fallback. Set any of them in your global CSS, after the Glass Orbit styles.

`globals.css`:

```css
/* globals.css */
:root {
  --orbit-ease-tabs: cubic-bezier(0.34, 1.56, 0.64, 1);
  --orbit-duration-tabs: 450ms;
}
```

A curve that overshoots (its second number above 1) makes a sheet rise past the bottom edge for a moment. Set `--orbit-sheet-overscroll` to about `2rem` with it so no gap shows under the sheet. The bouncy preset does this for you.

## Reduced motion

When a phone or computer asks for reduced motion, the bouncy preset is skipped, sheets and menus appear without sliding, and the tabs indicator jumps instead of sliding. Variables you set yourself still apply, so wrap them in @media (prefers-reduced-motion: no-preference) if they bounce.

```css
@media (prefers-reduced-motion: no-preference) {
  :root { --orbit-ease-press: cubic-bezier(0.34, 1.56, 0.64, 1); }
}
```

## Already using Glass Orbit?

Components added before motion options existed keep their old timing. Add them again with the CLI (--overwrite replaces your copies, so save any edits of your own first), and replace the glass-orbit motion block in your global CSS with the new one (the CLI does not overwrite it), to use the preset and the variables.

```bash
npx glass-orbit add dialog dropdown-menu tabs button card --overwrite
```
