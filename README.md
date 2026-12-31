<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://orbit.bintangyoga.dev/brand/glass-orbit-lockup-cyan.svg">
    <img alt="glass-orbit" src="https://orbit.bintangyoga.dev/brand/glass-orbit-lockup-blue.svg" width="360">
  </picture>
</h1>

**Mobile-first glassmorphic React component library.**

Every component is designed for the phone first and adapts on desktop by itself: a Dialog is a bottom sheet you swipe away on a phone and a centered modal on a laptop, a Select opens a big-row sheet on mobile and a menu on desktop. One import, the same code for every screen. Glass surfaces with depth and a soft shine, and a solid look whenever you want it.

```bash
npx glass-orbit init
npx glass-orbit add dialog
```

**Docs:** https://orbit.bintangyoga.dev

## Why glass-orbit

- **Mobile first, adaptive on desktop.** Sheets, action sheets and full-width toasts on phones; modals, menus and popovers from 768px up. 44px touch targets, 16px inputs (no iOS zoom), safe-area and keyboard aware.
- **Glass that stays readable.** Frosted surfaces with inner depth and a gradient shine, in dark and light mode. Turn the glass off per component with `variant="solid"`.
- **One brand color.** Set `--orbit-brand` (or `"brand"` in a theme JSON) and primary, accent, focus ring and the glass gradient follow.
- **Composable, like shadcn/ui.** Small parts (`Card`, `CardHeader`, `CardTitle`...) you copy into your app and own. No runtime dependency on glass-orbit.
- **Built for real apps.** Table with sticky columns, date picker, select, color picker, toasts, pagination, plus helpers for apps inside a web view or PWA.
- **Accessible by default.** Built on Base UI primitives, with full keyboard support. Works with Next.js, Vite, React Router, Remix and Astro.
- **Agent ready.** `init` adds an Agent Skill to `.claude/skills/glass-orbit`, so Claude Code and other coding agents know every component, the theme and the mobile-first rules. It is regenerated on every change and updated by `add`. Leave it out with `--no-skill`. See [AI Agents](https://orbit.bintangyoga.dev/docs/ai-agents).

## Quick Start

```bash
npx glass-orbit init
npx glass-orbit add button
npx glass-orbit add --all
```

## Theme Customization

```bash
npx glass-orbit theme generate
npx glass-orbit theme apply glass-orbit-theme-my-custom-theme.json
npx glass-orbit theme show
```

### Custom Theme JSON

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
  "radius": "0.75rem"
}
```

### Gradient Settings

- **gradient** — main gradient color used for the glass shine line
- **gradient-highlight** — lighter version for reflections
- **gradient-shadow** — darker version for depth and glow
- **gradient-opacity** — visibility of the shine line (0-1)
- **glow-intensity** — outer glow shadow strength (0-1)

## Web View

For apps inside a native web view, an in-app browser or an installed PWA:

```bash
npx glass-orbit add webview
```

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

```tsx
import { WebViewSetup, StatusBarSpacer, useViewport, useWebView } from "@/components/glass-orbit/webview";

<WebViewSetup />      // once, near the root
<StatusBarSpacer />   // keeps content clear of the status bar
```

Safe area variables and classes (`--orbit-safe-top`, `.orbit-safe-bottom`...), a viewport height that follows the keyboard (`--orbit-viewport-height`, `useViewport()`), web view detection, theme color and an iOS-proof scroll lock. Dialog and Dropdown Menu use them. Docs: https://orbit.bintangyoga.dev/docs/web-view

## Button Variants

```tsx
import { Button } from "@/components/glass-orbit/button";

<Button>Click me</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="destructive">Delete</Button>
<Button variant="glass">Glass</Button>
```

## Components

Mobile first, one import per component: you write the same code for every screen, and each component picks its phone or desktop form itself. Touch targets are at least 44px on phones, with safe-area insets.

| Component | On phones | From 768px up |
| --- | --- | --- |
| `button` | 44px tall | compact |
| `badge` | small status label | same |
| `card` | glass surface, tight padding | more padding |
| `input` | 44px, 16px text (no iOS zoom) | compact |
| `textarea` | 16px text (no iOS zoom), optional auto-resize | compact |
| `field` | label, hint and error linked for screen readers | same |
| `switch` | 48×28px, the whole row taps | 40×24px |
| `checkbox` | 22px box in a 44px row, indeterminate state | 18px box |
| `radio-group` | 22px circles in 44px rows, arrow keys | 18px circles |
| `dialog` | bottom sheet, swipe down to close | centered modal, or a side drawer |
| `dropdown-menu` | action sheet with Cancel | menu next to its button |
| `select` | list in a bottom sheet, big rows | glass list under the field |
| `popover` | bottom sheet | glass panel next to its trigger |
| `tooltip` | press and hold to show, tap still works | hover or focus |
| `date-picker` | calendar in a bottom sheet | panel under the field |
| `calendar` | 44px days | 36px days |
| `color-picker` | bottom sheet | glass panel by its trigger |
| `table` | each row folds into a short item that opens on tap, stacks into a card, or scrolls sideways; sticky columns | table with sortable headers |
| `pagination` | 44px targets, optional "2 / 9" | numbered pages |
| `toast` | full width at the bottom, swipe to dismiss | stack in the corner |
| `tabs` | full width, swipe sideways | fits its tabs |
| `bottom-navigation` | tab bar on the bottom edge, safe-area padding | hidden (sidebar takes over) |
| `skeleton` | loading placeholders with a soft shimmer | same |
| `app-shell` | top bar and a sidebar drawer | sidebar with submenus that collapses to icons, flush, floating or inset, left or right |
| `stat-card` | figure with its change up or down, two to a row | up to four in a row |
| `currency-input` | numeric keypad, thousands grouped as you type (Rp 1.250.000), whole number value | same |
| `empty-state` | illustration, title and full-width actions | actions in a row |
| `image-upload` | 3 photos to a row, first one is the cover, move buttons | drag to reorder, up to 5 to a row |
| `image-preview` | full screen, swipe between images, pinch to zoom, pull down to close | arrows, a zoom toolbar and thumbnails |
| `combobox` | searchable list in a bottom sheet above the keyboard | searchable list under the field |
| `alert` | icon, title and text; the action goes under the text, full width | action on the right |
| `otp-field` | one box per digit, 52px tall, boxes share the width | 40 x 44px boxes |
| `chart` | full width; axis labels thin out, tap a point for its value | value axis, tooltip follows the mouse |
| `timeline` | steps with done, current, upcoming and failed | same |
| `bulk-action-bar` | bar above the bottom edge when rows are picked | floating pill |
| `print` | A4, A5, A6 and 100×150 label pages, preview scaled to fit | same |
| `confirm-dialog` | bottom sheet with two full-width buttons | small modal, buttons on the right |
| `help-hint` | small ? next to a label, opens a short text on tap | same |
| `input-group` | icon, unit or button inside a 44px field; search, password and copy fields | compact |
| `description-list` | label above or beside its value, copy buttons | rows, or two pairs side by side |
| `list` | rows at least 56px tall: a link, a button or plain | value and status on one line |
| `breadcrumb` | one back link | full trail, the middle folds into a menu |
| `page-header` | actions under the title | actions on the right |
| `accordion` | 44px headers that open and close | same |
| `collapsible` | one trigger, one panel | same |
| `date-range-picker` | quick picks and one month in a bottom sheet, saved with Apply | two months in a panel under the field |
| `month-picker` | months in a bottom sheet | panel under the field |
| `time-field` | the phone's own time picker | type 0930, or pick from a list |
| `number-field` | big minus and plus buttons on both sides | same, with a compact size for tables |
| `toggle-group` | 44px buttons joined in one strip | compact |
| `chip` | filter chips in one row that scrolls sideways | chips wrap |
| `multi-select` | searchable list in a bottom sheet with Clear all and Done | list under the field |
| `tag-input` | free words as tags, Enter or a comma adds one | same |
| `stepper` | "Step 2 of 4" with a progress bar, Back and Next at the bottom | row of steps |
| `avatar` | photo, initials or icon, with status and groups | same |
| `separator` | thin line, with optional text | same |
| `spinner` | loading ring with a label and a delay | same |
| `video-player` | big play button in the middle, short bar, settings in a bottom sheet | one bar with every control, settings in a panel |

```bash
npx glass-orbit add dialog dropdown-menu tabs
```

`responsive-sheet` is now part of `dialog`. The old `ResponsiveSheet*` names still work and use `Dialog` underneath.

## Icons

glass-orbit has no icon set of its own. For animated icons, use [iconimotion](https://iconimotion.bintangyoga.dev) (MIT, checked with 2.1.0), a separate library you install from npm. Icons take the text colour, so they fit every component in light and dark mode, and they move when their button is hovered or focused.

```bash
npm install iconimotion
```

```tsx
import { ArrowRightIcon } from "iconimotion/navigation";

<Button>Continue <ArrowRightIcon /></Button>
```

To match your theme, add `--im-secondary: var(--orbit-brand)` and `--im-easing: var(--orbit-ease-press)` to your global CSS. See [Icons](https://orbit.bintangyoga.dev/docs/icons) for more examples.

## Illustrations

32 spot illustrations for empty states, dialogs, onboarding and status moments, each with a mini spot for 32 to 96px places and 5 more scenes of the same subject. They follow your theme's primary colour in light and dark mode, or take any accent.

```bash
npx glass-orbit add illustration
```

```tsx
import { Illustration } from "@/components/glass-orbit/illustration";

<Illustration name="no-results" className="w-48" />
<Illustration name="empty-cart" variant="mini-spot" accent="green" className="size-12" />
<Illustration name="folder" scene={2} className="w-48" />
```

They can move too. `animate` makes the picture float gently while its small parts move (a lid lifts, a check draws itself, dots blink). It plays always, on hover or focus (`animate="hover"`) or once it scrolls into view (`animate="in-view"`). `loop={false}` plays it once, `paused` freezes it and `speed` sets the pace. Motion stops for people who ask their device for reduced motion, and under any parent with `data-orbit-motion="off"`.

```tsx
<Illustration name="success" animate />
<Illustration name="no-results" animate="hover" speed={0.75} />
<Illustration name="celebrate" animate="in-view" loop={false} />
```

Search, recolour, copy and download them on [Illustrations](https://orbit.bintangyoga.dev/docs/illustrations).

## Included Theme Presets

- **Glass Orbit Dark** — cyan-blue on dark
- **Glass Orbit Light** — blue on white
- **Ocean Night** — teal on deep blue
- **Sunset Ember** — orange on warm dark
- **Emerald Dream** — emerald on dark green

## Architecture

```
glass-orbit/
├── packages/
│   ├── cli/                 ← CLI tool (published as glass-orbit on npm)
│   │   ├── registry/        ← component sources (.tsx) that `add` copies
│   │   ├── skill-src/       ← template for the agent skill
│   │   └── skill/           ← generated agent skill (don't edit, run `npm run skill`)
│   └── docs/                ← Documentation website (Vite, prerendered)
├── templates/               ← Theme presets (JSON)
└── README.md
```

## How It Works

Like shadcn/ui, glass-orbit is **not a dependency**. When you run `glass-orbit add button`:

1. Reads your `glass-orbit.json` config
2. Fetches the component from the registry
3. Resolves dependencies (recursively)
4. Writes the actual `.tsx` files to your project
5. Installs any required npm packages

You own the code. Modify it however you want.

## Tech Stack

- **CLI**: Commander.js + TypeScript
- **Components**: React + Base UI + CVA
- **Styling**: Tailwind CSS + CSS Variables
- **Theme**: JSON config → CSS variables

## License

MIT
