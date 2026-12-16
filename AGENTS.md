# glass-orbit: rules for coding agents

## Design route: design first

New components, templates and any visible change start as a design in `design/glass-orbit.figcraft` (see the figdiff section below). Open the design pull request first. Write the code only after Bintang has reviewed the design, so the code follows the reviewed design. Bug fixes that bring the code back in line with the design go straight to code.

## Mobile first, adaptive on desktop

Every component works on a phone first, even in a dashboard. Below the md breakpoint (768px) a component takes its phone form; from md up it takes its desktop form. Dialog set the pattern: a bottom sheet on phones, a centered modal on desktop. Follow it for every new component:

| Component | Phone (below 768px) | Desktop (768px and up) |
| --- | --- | --- |
| Dialog | bottom sheet, swipe down to close | centered modal |
| DropdownMenu | action sheet | menu next to its button |
| Select | list in a bottom sheet | menu under the field |
| Popover, DatePicker | bottom sheet | popover next to its trigger |
| Table | each row a card, cells labelled | table with sortable headers |
| Sidebar | drawer from the left, opened from the top bar | fixed rail, 248px, collapses to 76px |
| Pagination | previous, "2 / 8", next | numbered pages |
| Toast | full width above the home indicator | stack in the bottom right corner |

How to build it:

- Overlay components take a `layout` prop: `"responsive"` (default, the table above), `"sheet"` (always a sheet) or their desktop form (`"modal"`, `"menu"`, `"popover"`).
- Switch with the shared `useIsDesktop()` hook (one media query, `(min-width: 768px)`). Server render and first paint are the phone form.
- Write the parts once and render them in either form, so people using a component never write it twice.
- Phone touch targets are at least 44px tall, and text fields use 16px text so iOS does not zoom.
- Sheets respect the safe area and the on-screen keyboard (`--orbit-safe-*`, `--orbit-keyboard-inset` from the webview helpers).
- Animations use the motion variables (`--orbit-ease-*`, `--orbit-duration-*`), stay calm by default and honour reduced motion.

## Glass on or off

Glass is the default look, and every component can turn it off, for the whole app or for one component:

- Whole app (or any part of it): `data-orbit-glass="off"` on `<html>` or on any wrapping element.
- One component: the `glass` prop, `glass={false}`. It sets the same attribute on that component, so its parts follow too.

With glass off, surfaces are solid: no backdrop blur, full opacity, the same colours, borders, radius and shadows. Build it with CSS variables so the switch needs no JavaScript:

- Glass surfaces read `--orbit-glass-blur` for the blur and `--orbit-glass-alpha` for the see-through amount, with the glass values as fallbacks.
- `[data-orbit-glass="off"]` sets `--orbit-glass-blur: 0px` and `--orbit-glass-alpha: 1`.
- Every new component takes the `glass` prop; existing components get it next to their `variant` prop (which keeps working).
- Designs show each component with glass on and off.

Where the code stands (0.4.0): components turn glass off with `variant="solid"` (Table also has `"plain"`). The `glass` prop, the `data-orbit-glass` attribute and the `--orbit-glass-*` variables are not built yet; until they are, keep `variant` working when you add them. `useIsDesktop()` is exported from `registry/ui/popover.tsx`.
## Volume and sheen

Surfaces and controls have depth, like the reference images Bintang shared (Dec 2026). The rules live in `registry/styles/depth.css` (registry item `depth`), and the design is `design/volume-sheen.figcraft`. Four rules apply to every component:

1. **Gradient rim with inner depth.** Cards, popovers, menus, toasts and the floating bottom nav get a rim that is light along the top and fades into the border colour, plus a soft tinted glow inside. Use `orbit-rim` (a masked `::after`) on surfaces that do not scroll or clip and are positioned; use `orbit-rim-edge` (border colours only) on anything that scrolls, clips with `overflow`, or is a field. Add `orbit-depth` for the inner glow and drop shadow. A `tint` (Card's `tint` prop, or `--orbit-rim-tint`) colours both.
2. **Fade where content is cut off.** A scroll area that cuts content fades it instead: `orbit-fade-y` or `orbit-fade-x`, with padding equal to `--orbit-fade-size` so the first and last items are not faded at rest. Do not put a fade mask on an element whose own border or background is the glass surface (it would fade the border too); wrap the scrolling list instead. Floating bars get a gradient scrim behind them.
3. **Shiny glass.** Glass surfaces get `orbit-sheen`, a soft highlight from the top left (`--orbit-sheen`, `--orbit-sheen-angle`). It turns itself off for `prefers-reduced-transparency`.
4. **3D buttons and controls.** Filled buttons use `orbit-volume` with `--orbit-volume-base` set to their colour: a fill that is lighter at the top and darker at the bottom, a darker border, an inner highlight and a coloured shadow. Controls use `orbit-volume-on`, which applies only while they are checked, selected or active. Tracks that things sit in (switch, segmented tabs) use `orbit-sunken`.

How to build it:

- Every default is derived from `--orbit-highlight-opacity` and `--orbit-inner-shadow`, so themes need no new values; light is subtle, dark is deeper. Expose a token only when a component needs to differ (checkbox and radio set lighter `--orbit-volume-*` values).
- Offsets and blurs of volume and sunken shadows are in `em`, so every size gets the same proportions. A control sets `[font-size:…]` on itself to scale the effect; 1px hairlines stay 1px.
- Every box-shadow keeps `var(--tw-ring-offset-shadow)` and `var(--tw-ring-shadow)` so focus rings still show, and `orbit-rim-edge` and `orbit-volume-on` step aside for `:focus-visible` and invalid states.
- Only standard CSS: `color-mix()`, `mask-composite` with the `-webkit-` fallback inside `@supports`, static gradients. No scroll-driven animations or other features that look different between Chromium, WebKit and Firefox.
- `data-orbit-depth="flat"` on any element or wrapper turns all of it off. `prefers-contrast: more` swaps the gradient rim for a solid one.
- Check new components in light and dark at 1440px and 500px, and in more than one browser engine when you can.


## Agent skill

`packages/cli/skill/glass-orbit` is the skill that `glass-orbit init` puts in users' repos. It is generated from the registry, the CLI and the docs pages by `packages/cli/scripts/generate-skill.mjs`, with the hand-written parts in `packages/cli/skill-src/SKILL.template.md`. Don't edit the generated files. After changing a component, its docs page or the CLI, run `npm run skill --workspace=packages/cli` and commit the result. On a pull request, the Agent skill workflow does this for you.

<!-- figdiff:start (added by figdiff init; rerun with --force to update) -->
# Design files in this repository: instructions for coding agents

This repository has FigCraft design files (`.figcraft`). Design changes are made on a branch and opened as a pull request. The figdiff Action then comments on the pull request with what changed and before/after images, and people review it there or on the figdiff website.

## Ask before you build UI: design first?

This applies when the repository also holds code (the app, the website or its components). Before you make a visible change in code, ask the person once which design route to take. A visible change is anything a user of the app would see: a new screen, a changed layout, a colour, an icon, even a renamed button label. Name the file and the frame you would change:

> This changes what people see. Should I update the design in `design/app.figcraft` (frame "Sign up") first, do the design and the code together in one pull request, or go straight to the code?

The three design routes:

- **Design first:** make the design change as described below and open its pull request. Write the code once the person is happy with the design, so the code follows the reviewed design.
- **Together:** change the `.figcraft` file and the code on the same branch and open one pull request, so the figdiff comment and the code are reviewed side by side.
- **Code only:** change only the code, and say in the pull request that the design file was not updated. This route does not need `figcraft-cli`.

If no `.figcraft` file covers that screen yet, say so when you ask, and offer to add a frame for it.

Do not ask when:

- the repository's own instructions (in `AGENTS.md`, `CLAUDE.md` or similar) already set a design route: follow that route;
- the request already says which route (for example "design only" or "skip the design");
- the change has no visible effect (logic, tests, a refactor, a dependency update);
- the change is a bug fix that brings the code back in line with the existing design: fix the code and name the frame you matched in the pull request;
- the request is itself a design change;
- no one can answer (for example an automated run): take the code only route and say so in the pull request.

In a repository that only holds design files, every request is a design change: follow the steps below.

## Tools

- `figcraft-cli`: FigCraft without a window. `figcraft-cli commands` lists every command and its parameters.
- `figdiff`: compares two versions of a `.figcraft` file.

In a Claude Code cloud session, `.claude/hooks/session-start.sh` installs both when the session starts. Anywhere else, check with `figcraft-cli --version` and `figdiff --help`. figdiff installs from npm (`npm install -g figdiff`, or run it with `npx figdiff`). figcraft-cli comes from the official FigCraft release at https://github.com/storytold/figcraft/releases. If design work is needed (the design first or together route, or a design-only request) and figcraft-cli is not installed and you cannot install it, say so and stop that design work. Code only work goes on without it.

Never edit the bytes of a `.figcraft` file by hand or with another tool.

## How to make a design change

1. Start a branch for the request (one request per branch and pull request).
2. Look before you change anything:
   - `figcraft-cli info design/<file>.figcraft` lists pages and top-level frames.
   - Find layers with a script of `node.find` steps (by `name`, `type` or `text`), then read them with `node.get` (`fields` such as `name`, `characters`, `fills`, `width`).
3. Write the change as a script: a JSON array of `{"command": ..., "params": {...}}`. Keep scripts, renders and other scratch files outside the repository (for example in `$TMPDIR`). Run it on the file in place:

   ```sh
   figcraft-cli run --in design/app.figcraft --out design/app.figcraft "$TMPDIR/change.json"
   ```

   The whole script is one step: if any command fails, nothing is saved.
4. Check what you changed, against the base branch:

   ```sh
   figdiff design/app.figcraft --against origin/main
   ```

   Every line should be something the request asked for. If anything else changed, start again from the base version of the file (`git checkout origin/main -- design/app.figcraft`).
5. Look at the result before you open the pull request: `figcraft-cli export design/app.figcraft --node "<frame name>" --out "$TMPDIR/after.png"`, then open the PNG.
6. Commit only the `.figcraft` file(s), push the branch and open a pull request. Describe the change in plain words, frame by frame, and say anything you could not do.
7. Revisions go on the same branch. Every push updates the figdiff comment.

## Rules that keep the diff readable

figdiff matches layers by their ids, so:

- Change layers in place with `node.set` (fills, size, position, auto layout, text style) and `text.set` (words). Do not delete a layer and draw a new one to change it.
- Add new layers only when the request asks for something new, and give them clear names (`name`).
- Do not convert, reformat or re-save files the request does not touch.
- Use colours, styles and variables already in the file where they fit, rather than new raw values.
- Do not delete frames, pages or components unless the request asks for exactly that.

## Useful commands

| Goal | Command (inside a `run` script) |
| --- | --- |
| Find layers | `{"command": "node.find", "params": {"name": "Button", "type": "frame"}}` |
| Read a layer | `{"command": "node.get", "params": {"id": 12, "fields": ["name", "fills"]}}` |
| Change words | `{"command": "text.set", "params": {"id": 18, "characters": "Get started"}}` |
| Change a fill | `{"command": "node.set", "params": {"id": 12, "fill": "#1E6F5C"}}` |
| Change size or corners | `{"command": "node.set", "params": {"id": 12, "width": 240, "cornerRadius": 12}}` |
| Find and replace text | `{"command": "edit.findReplace", "params": {"find": "Sign up", "replace": "Join"}}` |

`figcraft-cli run` prints one JSON line per step with the result, including the ids that `node.find` returns.
<!-- figdiff:end -->
