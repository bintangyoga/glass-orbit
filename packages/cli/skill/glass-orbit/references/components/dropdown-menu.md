# Dropdown Menu

An action sheet that slides up from the bottom on phones, and a menu next to its button from 768px up. You write the items once.

Docs: https://orbit.bintangyoga.dev/docs/components/dropdown-menu

- Add: `npx glass-orbit add dropdown-menu`
- Import from: `@/components/glass-orbit/dropdown-menu` (use the project's own components alias)
- Brings along: `utils`, `motion`
- npm packages: `@base-ui/react`, `lucide-react`

Exports of `dropdown-menu.tsx`:

- Components and helpers: `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup`, `DropdownMenuRadioItem`, `DropdownMenuLabel`, `DropdownMenuSeparator`, `DropdownMenuGroup`, `DropdownMenuShortcut`, `moveIndex`, `matchIndex`, `useIsDesktop`

## Default

On a phone the items become large touch rows with a separate Cancel button. Keyboard shortcuts only show in the desktop menu.

```tsx
<DropdownMenu>
  <DropdownMenuTrigger render={<Button variant="glass" size="icon" aria-label="More" />}><MoreHorizontal /></DropdownMenuTrigger>
  <DropdownMenuContent title="Photo">
    <DropdownMenuItem><Pencil /> Edit <DropdownMenuShortcut>⌘E</DropdownMenuShortcut></DropdownMenuItem>
    <DropdownMenuItem><Copy /> Duplicate</DropdownMenuItem>
    <DropdownMenuItem><Share2 /> Share</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem variant="destructive"><Trash2 /> Delete</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

## Checkbox items and labels

```tsx
<DropdownMenuContent title="View">
  <DropdownMenuLabel>Show</DropdownMenuLabel>
  <DropdownMenuCheckboxItem checked={grid} onCheckedChange={setGrid}>Grid</DropdownMenuCheckboxItem>
  <DropdownMenuCheckboxItem checked={captions} onCheckedChange={setCaptions}>Captions</DropdownMenuCheckboxItem>
</DropdownMenuContent>
```

## Radio items

Pick one of a few options, like a sort order. Works the same on the phone sheet and the desktop menu.

```tsx
<DropdownMenuContent title="Sort by">
  <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
    <DropdownMenuRadioItem value="newest">Newest</DropdownMenuRadioItem>
    <DropdownMenuRadioItem value="oldest">Oldest</DropdownMenuRadioItem>
    <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
  </DropdownMenuRadioGroup>
</DropdownMenuContent>
```

## Custom check icon

Any icon works, on the phone sheet and the desktop menu alike. Set `checkIcon` and `uncheckedIcon` on `DropdownMenu` for every item, or `icon` and `uncheckedIcon` on one item. Checked icons take the primary color.

```tsx
import { SquareCheck, Square, CircleCheck, Circle } from "lucide-react"

<DropdownMenu checkIcon={<SquareCheck />} uncheckedIcon={<Square />}>
  <DropdownMenuTrigger render={<Button variant="outline" />}>Connections</DropdownMenuTrigger>
  <DropdownMenuContent title="Connections">
    <DropdownMenuCheckboxItem checked={wifi} onCheckedChange={setWifi}>Wi-Fi</DropdownMenuCheckboxItem>
    <DropdownMenuCheckboxItem checked={bluetooth} onCheckedChange={setBluetooth}>Bluetooth</DropdownMenuCheckboxItem>
    {/* One item with its own icons */}
    <DropdownMenuCheckboxItem checked={sync} onCheckedChange={setSync}
      icon={<CircleCheck />} uncheckedIcon={<Circle />}>
      Sync
    </DropdownMenuCheckboxItem>
  </DropdownMenuContent>
</DropdownMenu>
```

## Layout

`layout="responsive"` is the default. Use `"menu"` or `"sheet"` to keep one form on every screen.

```tsx
<DropdownMenu layout="sheet">…</DropdownMenu>
```

## Installation

```bash
npx glass-orbit add dropdown-menu
```

## Usage

```tsx
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuCheckboxItem, DropdownMenuRadioGroup,
  DropdownMenuRadioItem, DropdownMenuLabel, DropdownMenuGroup,
  DropdownMenuSeparator, DropdownMenuShortcut,
} from "@/components/glass-orbit/dropdown-menu"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `DropdownMenuContent shape` | `"rounded" \| "pill"` | shape of the rows; the menu itself stays rounded |
| `layout` | `"responsive" \| "menu" \| "sheet"` | on DropdownMenu (default responsive) |
| `checkIcon` | `ReactNode` | on DropdownMenu: icon of every checked checkbox item (default a check mark) |
| `uncheckedIcon` | `ReactNode` | on DropdownMenu: icon of every unchecked checkbox item (default none) |
| `icon` | `ReactNode` | on DropdownMenuCheckboxItem: this item's checked icon, wins over checkIcon |
| `uncheckedIcon (item)` | `ReactNode` | on DropdownMenuCheckboxItem: this item's unchecked icon |
| `disabled` | `boolean` | on any item, or on DropdownMenuRadioGroup for all its items |
| `textValue` | `string` | on items: the text typing matches, when it differs from the item's own text |
| `title` | `string` | on DropdownMenuContent: the sheet heading, and the menu's label for screen readers |
| `cancelLabel` | `string \| null` | on DropdownMenuContent: text of the sheet's Cancel button, null hides it |
| `variant` | `"default" \| "destructive"` | on DropdownMenuItem |
| `onSelect` | `(event: Event) => void` | on items; call event.preventDefault() to keep it open |
| `value / onValueChange` | `string` | on DropdownMenuRadioGroup; value on each DropdownMenuRadioItem |
