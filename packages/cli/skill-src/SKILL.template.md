---
name: glass-orbit
description: Build and change UI with glass-orbit, the glass-style, mobile-first React component library (Base UI, CVA and Tailwind CSS) that the glass-orbit CLI copies into this project. Use it when adding, composing, theming or fixing glass-orbit components (Button, Card, Dialog, Select, Table, Toast, DatePicker, illustrations and the rest), when the project has a glass-orbit.json file or a components/glass-orbit folder, or when asked to build screens, forms, sheets or empty states in an app that uses glass-orbit.
metadata:
  version: "{{version}}"
  generated-by: glass-orbit
---

# glass-orbit

glass-orbit is a set of React components with a glass look, built mobile first: overlays are bottom sheets on phones and modals or menus from 768px up, with the same code. The CLI copies each component's source into this project, so the code is the project's own and can be edited. Components are built on Base UI, CVA and Tailwind CSS, and every colour comes from `--orbit-*` CSS variables.

This skill was generated from glass-orbit {{version}}. Its files are rewritten when the skill is updated, so keep project notes elsewhere.

## Before you write UI

1. Read `glass-orbit.json` at the project root (`orbit-ui.json` in older projects). `aliases.components` is where components live and how to import them, `aliases.utils` is the `cn()` helper, `tailwind.css` is the global CSS file with the theme.
2. Look in the components folder for what is already there, and import from it with the project's alias. The examples in this skill use the default alias, `@/components/glass-orbit/<file>`: swap it for the project's own.
3. When a component is missing, add it with the CLI rather than writing it by hand. It also adds the parts it depends on, installs npm packages and appends the CSS it needs:

   ```bash
   npx glass-orbit add dialog select
   npx glass-orbit list          # every component, with a one-line description
   ```

4. To update a component the project already has, run `npx glass-orbit@latest add <name> --overwrite`. It replaces the file, local edits included, so check `git diff` afterwards and put back any changes the project made on purpose.
5. Read the component's reference file (table below) before using it: it has every example and prop from the docs.

## Rules that keep it looking right

- **Mobile first.** Build for a phone first. Dialog, DropdownMenu, Select, Popover, DatePicker and ColorPicker switch form at 768px by themselves (sheet on phones; modal, menu or popover on desktop). Use the `layout` prop only to force one form (`"sheet"`, or the desktop form). Table stacks rows into cards on phones; Pagination shows "2 / 8" on phones.
- **Compose the parts.** Components are small parts, like shadcn/ui: `Card`, `CardHeader`, `CardTitle`, `CardContent`, `CardFooter`. Every part takes `className` (merged with `cn()`) and carries a `data-slot` to style it by.
- **Render prop, not asChild.** Base UI parts take `render` to become another element: `<DialogTrigger render={<Button />}>Open</DialogTrigger>`, `<Button render={<a href="/x" />}>Link</Button>`.
- **Colours from variables only.** Use `var(--orbit-primary)`, `var(--orbit-muted-foreground)`, `var(--orbit-border)` and the rest; no hex colours or Tailwind palette colours in components. To rebrand, set `--orbit-brand` after the theme block, or run `npx glass-orbit theme apply <file>.json`. Light and dark both come from the theme.
- **Depth and glass are built in.** Filled buttons look raised, surfaces have a light rim and glass a sheen. Do not add shadows or gradients of your own on top. `data-orbit-depth="flat"` on any wrapper turns depth off; for an opaque surface use the component's own option (most take `variant="solid"`, BottomNavigation takes `glass={false}`).
- **Touch first.** Keep tap targets at least 44px tall on phones, and text fields at 16px text so iOS does not zoom. Give icon-only buttons an `aria-label`, and give every `DialogContent` a `DialogTitle`.
- **Motion.** Animations use the `--orbit-ease-*` and `--orbit-duration-*` variables and respect reduced motion; reuse them for anything you animate next to a component.
- **Web views and PWAs.** Add the `webview` item and mount `<WebViewSetup />` once near the root; sheets then respect the safe area and the on-screen keyboard. See the Web View guide.
- **Leave the CSS blocks alone.** The theme block and the blocks that `add` appends to the global CSS start with a marker comment the CLI looks for. Override variables after them instead of editing them.

## Components

{{componentCount}} items. Add any of them with `npx glass-orbit add <name>`.

{{componentTable}}

## Guides

{{guideTable}}

## Styles and helpers

These come along with the components that need them; you rarely add them yourself.

{{styleItems}}

## Keeping this skill current

`npx glass-orbit skill` installs or updates this skill to the CLI's version, and `npx glass-orbit add` updates it when it is older than the CLI. `npx glass-orbit skill remove` takes it out and stops `add` from putting it back. Docs: {{site}}/docs/ai-agents
