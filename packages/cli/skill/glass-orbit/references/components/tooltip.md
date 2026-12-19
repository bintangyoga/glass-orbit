# Tooltip

A short glass hint for icon buttons. It opens on hover or keyboard focus, and on phones when you press and hold. Built on Base UI Tooltip.

Docs: https://orbit.bintangyoga.dev/docs/components/tooltip

- Add: `npx glass-orbit add tooltip`
- Import from: `@/components/glass-orbit/tooltip` (use the project's own components alias)
- Brings along: `utils`, `motion`
- npm packages: `@base-ui/react`

Exports of `tooltip.tsx`:

- Components and helpers: `Tooltip`, `TooltipProvider`, `TooltipTrigger`, `TooltipContent`, `TooltipShortcut`

## Default

Hover the button, focus it with the keyboard, or on a phone press and hold it for half a second.

```tsx
<Tooltip>
  <TooltipTrigger render={<Button size="icon" variant="outline" aria-label="Copy code" />}>
    <Copy />
  </TooltipTrigger>
  <TooltipContent>
    Copy code <TooltipShortcut>⌘C</TooltipShortcut>
  </TooltipContent>
</Tooltip>
```

## On phones

Phones have no hover, so a tooltip opens when you press and hold the button for half a second. The press then does not count as a tap, and the tooltip hides 1.5s after you let go (`touchDuration`). A normal tap still runs the button straight away. `touch="off"` turns this off. Because many people never press and hold, a tooltip should only repeat what the button already says: give icon buttons an `aria-label`. For a hint people must read, use a [Popover](popover.md) instead.

## A toolbar

Wrap a group of buttons in `TooltipProvider`: after the first tooltip opens, moving to the next button opens its tooltip without waiting.

```tsx
<TooltipProvider>
  <div className="flex gap-2">
    <Tooltip>
      <TooltipTrigger render={<Button size="icon" variant="ghost" aria-label="Edit" />}>
        <Pencil />
      </TooltipTrigger>
      <TooltipContent>Edit</TooltipContent>
    </Tooltip>
    …
  </div>
</TooltipProvider>
```

## Side

```tsx
<TooltipContent side="bottom">Download CSV</TooltipContent>
```

## Glass off

```tsx
<TooltipContent glass={false}>Download CSV</TooltipContent>
```

## Installation

```bash
npx glass-orbit add tooltip
```

## Usage

```tsx
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipShortcut,
  TooltipTrigger,
} from "@/components/glass-orbit/tooltip"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `Tooltip touch` | `"long-press" \| "off"` | how touch opens it; default long-press |
| `Tooltip touchDuration` | `number` | ms it stays after a long press; default 1500 |
| `Tooltip open / defaultOpen / onOpenChange` | `boolean / (open) => void` | controlled or starting state |
| `TooltipTrigger delay` | `number` | ms of hover before it opens; default 400 |
| `TooltipTrigger render` | `ReactElement` | your button, e.g. <Button size="icon" /> |
| `TooltipContent side / align` | `"top" \| "right" \| "bottom" \| "left"` | default top, centered |
| `TooltipContent sideOffset` | `number` | gap to the trigger; default 8 |
| `TooltipContent glass` | `boolean` | default true; false gives a solid bubble |
| `TooltipShortcut` | `kbd` | a keyboard shortcut at the end of the hint |
