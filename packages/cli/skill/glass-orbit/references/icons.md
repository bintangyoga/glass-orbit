# Icons

Glass Orbit has no icon set of its own. For animated icons, use iconimotion: icons that draw in and move a little on hover, with pure CSS. They take the colour of the text around them, so they fit every glass-orbit component in light and dark mode.

Docs: https://orbit.bintangyoga.dev/docs/icons

## About iconimotion

iconimotion is a separate library by the same author, installed from npm next to glass-orbit. The glass-orbit CLI does not copy or install it. These docs were checked with iconimotion **2.1.0**, released under the **MIT license**. See every icon on [iconimotion.bintangyoga.dev](https://iconimotion.bintangyoga.dev) and the source on [GitHub](https://github.com/bintangyoga/iconimotion).

## Installation

```bash
npm install iconimotion
```

It needs React 18 or newer, which glass-orbit already needs. Import icons from their category, such as `iconimotion/actions`, so a dev server loads only that group.

## In a button

Put the icon inside the button, as with any icon. The button sizes it (16px) and colours it, and the icon moves when you hover or focus the button. Nothing to wire up.

```tsx
import { PlusIcon, TrashIcon } from "iconimotion/actions"
import { ArrowRightIcon } from "iconimotion/navigation"
import { Button } from "@/components/glass-orbit/button"

<Button>
  Continue <ArrowRightIcon />
</Button>
<Button variant="secondary">
  <PlusIcon /> New code
</Button>
<Button size="icon" variant="destructive" aria-label="Delete">
  <TrashIcon />
</Button>
```

## States

`active` plays the icon's motion while it is true, for states such as liked or copied. `trigger="mount"` draws an icon in when it appears, and `trigger="loop"` keeps a loader spinning.

```tsx
<Button variant="outline" onClick={() => setCopied(true)}>
  {copied ? <CheckIcon trigger="mount" /> : <CopyIcon />}
  {copied ? "Copied" : "Copy code"}
</Button>

<Button size="icon" variant="ghost" aria-label="Like" aria-pressed={liked}>
  <HeartIcon active={liked} fill={liked ? "currentColor" : "none"} />
</Button>

<Button disabled>
  <LoaderIcon trigger="loop" /> Saving
</Button>
```

## Badges and bottom navigation

Badge sizes icons to 12px, and Bottom Navigation to 22px. Pass `active` to the current tab's icon so it moves when people switch tabs.

```tsx
<Badge variant="glass"><StarIcon /> Featured</Badge>

<BottomNavigationItem active={tab === "inbox"} onClick={() => setTab("inbox")}>
  <BottomNavigationIcon>
    <MessageCircleIcon active={tab === "inbox"} />
    <BottomNavigationBadge>3</BottomNavigationBadge>
  </BottomNavigationIcon>
  <BottomNavigationLabel>Inbox</BottomNavigationLabel>
</BottomNavigationItem>
```

## Match your theme

Icons use `currentColor`, so they already follow the text colour in light and dark mode, and they have no surface of their own, so glass on or off makes no difference. Add these lines to your global CSS so the duotone tint uses your brand colour and the motion uses the same curve as glass-orbit buttons. With `data-orbit-motion="bouncy"`, the icons get a little bounce too.

```css
/* Let iconimotion follow your glass-orbit theme */
:root,
[data-orbit-motion] {
  --im-secondary: var(--orbit-brand);           /* duotone tint */
  --im-easing: var(--orbit-ease-press, cubic-bezier(0.4, 0, 0.2, 1));
}
```

## Variants

```tsx
<WalletIcon size={32} />
<WalletIcon size={32} variant="duotone" />
<WalletIcon size={32} variant="filled" />
```

## With the color picker

`color` takes any CSS colour, so the value from the [Color Picker](components/color-picker.md) goes straight in. You can also set `--im-color` on a wrapper.

```tsx
const [color, setColor] = useState("#7c3aed")

<ColorPicker value={color} onValueChange={setColor}>
  <ColorPickerSwatchTrigger aria-label="Icon colour" />
  <ColorPickerContent title="Icon colour" />
</ColorPicker>
<WalletIcon size={32} variant="duotone" color={color} secondaryColor={color} />
```

## Defaults for the whole app

`IconiMotionProvider` sets defaults for every icon inside it, and a prop on one icon still wins. With server rendering or prerendering, import the stylesheet once and turn injection off, so the first paint is already styled.

```tsx
import "iconimotion/styles.css"
import { IconiMotionProvider } from "iconimotion/core"

<IconiMotionProvider variant="duotone" strokeWidth={1.5} injectStyles={false}>
  <App />
</IconiMotionProvider>
```

## Accessibility

Icons are hidden from screen readers unless you pass `title`, so give icon-only buttons an `aria-label`. When the device asks for reduced motion, icons only fade, with no movement.

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `size` | `number \| string` | default 24; buttons, badges and the bottom bar set their own |
| `color` | `string` | stroke colour; default currentColor |
| `variant` | `"outline" \| "duotone" \| "filled"` | default outline |
| `secondaryColor` | `string` | duotone tint; default the icon colour, or --im-secondary |
| `trigger` | `"hover" \| "focus" \| "mount" \| "inView" \| "loop" \| "none"` | or an array; default hover and focus |
| `active` | `boolean` | plays the motion while true |
| `strokeWidth` | `number` | default 1.75 |
| `title` | `string` | accessible name; without it the icon is decorative |
