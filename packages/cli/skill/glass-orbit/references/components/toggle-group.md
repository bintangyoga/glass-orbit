# Toggle Group

Buttons joined in one strip. Icons, text or both, with one choice or several.

Docs: https://orbit.bintangyoga.dev/docs/components/toggle-group

- Add: `npx glass-orbit add toggle-group`
- Import from: `@/components/glass-orbit/toggle-group` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`, `class-variance-authority`

Exports of `toggle-group.tsx`:

- Components and helpers: `ToggleGroup`, `ToggleGroupItem`, `toggleGroupVariants`, `toggleGroupItemVariants`

## One choice

```tsx
const [view, setView] = useState("grid");

<ToggleGroup aria-label="View" value={view} onValueChange={setView}>
  <ToggleGroupItem value="grid"><LayoutGrid /> Grid</ToggleGroupItem>
  <ToggleGroupItem value="list"><List /> List</ToggleGroupItem>
  <ToggleGroupItem value="map"><Map /> Map</ToggleGroupItem>
</ToggleGroup>
```

The value is a string. Pressing the item that is on does nothing, so one always stays chosen. With `allowEmpty` people can turn it off, and the value is then `null`.

## Icons

```tsx
<ToggleGroup aria-label="Text alignment" value={align} onValueChange={setAlign}>
  <ToggleGroupItem value="left" aria-label="Left"><AlignLeft /></ToggleGroupItem>
  <ToggleGroupItem value="center" aria-label="Centre"><AlignCenter /></ToggleGroupItem>
  <ToggleGroupItem value="right" aria-label="Right"><AlignRight /></ToggleGroupItem>
</ToggleGroup>
```

## Several choices

```tsx
const [marks, setMarks] = useState(["bold", "italic"]);

<ToggleGroup multiple aria-label="Text style" value={marks} onValueChange={setMarks}>
  <ToggleGroupItem value="bold" aria-label="Bold"><Bold /></ToggleGroupItem>
  <ToggleGroupItem value="italic" aria-label="Italic"><Italic /></ToggleGroupItem>
  <ToggleGroupItem value="underline" aria-label="Underline"><Underline /></ToggleGroupItem>
</ToggleGroup>
```

## Full width

```tsx
<ToggleGroup fullWidth aria-label="View" value={view} onValueChange={setView}>
  <ToggleGroupItem value="grid"><LayoutGrid /> Grid</ToggleGroupItem>
  <ToggleGroupItem value="list"><List /> List</ToggleGroupItem>
  <ToggleGroupItem value="map"><Map /> Map</ToggleGroupItem>
</ToggleGroup>
```

Text that does not fit is cut short. Without `fullWidth`, a strip wider than its container scrolls sideways.

## Size, shape and glass

```tsx
<ToggleGroup size="sm" defaultValue="day" aria-label="Period">
  <ToggleGroupItem value="day">Day</ToggleGroupItem>
  <ToggleGroupItem value="week">Week</ToggleGroupItem>
  <ToggleGroupItem value="month" disabled>Month</ToggleGroupItem>
</ToggleGroup>

<ToggleGroup shape="pill" defaultValue="day" aria-label="Period">...</ToggleGroup>
<ToggleGroup glass={false} defaultValue="day" aria-label="Period">...</ToggleGroup>
```

`size="sm"` is 32px tall from 768px up and 44px on phones, like the default size.

## Installation

```bash
npx glass-orbit add toggle-group
```

## Usage

```tsx
import { ToggleGroup, ToggleGroupItem } from "@/components/glass-orbit/toggle-group"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `ToggleGroup value / defaultValue` | `string \| null` | the item that is on; with multiple, a list of strings |
| `ToggleGroup onValueChange` | `(value, details) => void` | a string; string or null with allowEmpty; a list with multiple |
| `ToggleGroup multiple` | `boolean` | several items can be on |
| `ToggleGroup allowEmpty` | `boolean` | one choice: pressing the item that is on turns it off |
| `ToggleGroup size` | `"sm" \| "default"` | 32px or 40px tall from 768px up; 44px on phones |
| `ToggleGroup shape` | `"rounded" \| "pill"` | default: --orbit-shape, else rounded |
| `ToggleGroup fullWidth` | `boolean` | as wide as its container, items share it evenly and long text is cut short |
| `ToggleGroup glass` | `boolean` | false gives a solid surface |
| `ToggleGroup disabled` | `boolean` | turns the whole group off |
| `ToggleGroupItem value` | `string` | what the group's value holds; not an empty string |
| `ToggleGroupItem disabled / render` | `boolean / ReactElement` | props of Base UI Toggle |
