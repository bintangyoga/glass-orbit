# Bulk Action Bar

The bar that comes up when rows are selected, with what can be done to all of them at once. A bar across the bottom on phones, a floating pill on desktop.

Docs: https://orbit.bintangyoga.dev/docs/components/bulk-action-bar

- Add: `npx glass-orbit add bulk-action-bar`
- Import from: `@/components/glass-orbit/bulk-action-bar` (use the project's own components alias)
- Brings along: `utils`, `depth`
- npm packages: `lucide-react`

Exports of `bulk-action-bar.tsx`:

- Components and helpers: `BulkActionBar`

## Default

```tsx
<BulkActionBar
  count={selected.length}
  onClear={() => setSelected([])}
  label={(n) => `${n} orders selected`}
>
  <Button size="sm" variant="outline"><Printer /> Print slips</Button>
  <Button size="sm"><Truck /> Mark shipped</Button>
</BulkActionBar>
```

This preview uses `position="inline"` to stay in the box. In an app the default, `"fixed"`, puts it across the bottom of a phone screen (pass `aboveBottomNavigation` when there is a BottomNavigation) and floats it as a pill from 768px.

## Accessibility

The count is read out as it changes, the bar is a region named "Bulk actions", Escape inside it clears the selection and the clear button has a label. While no rows are selected it is hidden and out of the tab order. Change the words with `label`, `announcement`, `clearLabel` and `aria-label`.

## Installation

```bash
npx glass-orbit add bulk-action-bar
```

## Usage

```tsx
import { BulkActionBar } from "@/components/glass-orbit/bulk-action-bar"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `count` | `number` | selected rows; the bar shows while it is above 0 |
| `onClear` | `() => void` | the X button and Escape; leave out to hide the X |
| `label` | `(n) => ReactNode` | default `${n} selected` |
| `announcement` | `(n) => string` | what screen readers hear, if not the label |
| `position` | `"fixed" \| "inline"` | default "fixed" |
| `aboveBottomNavigation` | `boolean` | sit on top of a BottomNavigation on phones |
| `clearLabel / aria-label` | `string` | "Clear selection" / "Bulk actions" |
| `glass` | `boolean` | default true; false gives a solid bar |
