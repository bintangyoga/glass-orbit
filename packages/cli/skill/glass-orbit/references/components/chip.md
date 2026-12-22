# Chip

Small pills for filters: chips that turn on and off, and chips with an X for what is applied.

Docs: https://orbit.bintangyoga.dev/docs/components/chip

- Add: `npx glass-orbit add chip`
- Import from: `@/components/glass-orbit/chip` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`, `class-variance-authority`, `lucide-react`

Exports of `chip.tsx`:

- Components and helpers: `ChipGroup`, `Chip`, `ChipList`, `RemovableChip`, `hiddenSides`, `focusAfterRemove`, `chipVariants`, `chipRemoveClassName`

## Filter chips

```tsx
const [status, setStatus] = useState(["open", "progress"]);

<ChipGroup aria-label="Status" value={status} onValueChange={setStatus}>
  <Chip value="open" count={12}>Open</Chip>
  <Chip value="progress" count={5}>In progress</Chip>
  <Chip value="waiting" count={3}>Waiting</Chip>
  <Chip value="done" count={48}>Done</Chip>
  <Chip value="cancelled" count={2}>Cancelled</Chip>
</ChipGroup>
```

## One row that scrolls

```tsx
<ChipGroup scroll aria-label="Status" value={status} onValueChange={setStatus}>
  <Chip value="open" count={12}>Open</Chip>
  <Chip value="progress" count={5}>In progress</Chip>
  <Chip value="waiting" count={3}>Waiting</Chip>
  <Chip value="done" count={48}>Done</Chip>
  <Chip value="cancelled" count={2}>Cancelled</Chip>
</ChipGroup>
```

On phones a group is one row by itself; from 768px up it wraps, unless you add `scroll`. Only a side that has more fades, with a mask, so it works on any background. To let the row run to the screen edge, give it the side padding of your page: `className="[--orbit-chip-bleed:1rem]"`.

## Removable chips

```tsx
const [filters, setFilters] = useState(["Due this week", "Owner: Sam", "High priority"]);

<ChipList aria-label="Applied filters">
  {filters.map((name) => (
    <RemovableChip
      key={name}
      label={name}
      onRemove={() => setFilters((all) => all.filter((item) => item !== name))}
    />
  ))}
  {filters.length > 0 && (
    <Button
      variant="ghost"
      size="sm"
      className="text-[color-mix(in_srgb,var(--orbit-primary)_65%,var(--orbit-foreground))]"
      onClick={() => setFilters([])}
    >
      Clear all
    </Button>
  )}
</ChipList>
```

## Shape and glass

```tsx
<ChipGroup shape="rounded" aria-label="Size" defaultValue={["m"]}>
  <Chip value="s">Small</Chip>
  <Chip value="m">Medium</Chip>
  <Chip value="l" disabled>Large</Chip>
</ChipGroup>

<ChipGroup glass={false} aria-label="Size" defaultValue={["m"]}>...</ChipGroup>
```

## Installation

```bash
npx glass-orbit add chip
```

## Usage

```tsx
import { Chip, ChipGroup, ChipList, RemovableChip } from "@/components/glass-orbit/chip"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `ChipGroup value / defaultValue` | `string[]` | the chips that are on |
| `ChipGroup onValueChange` | `(value, details) => void` | called with the new list |
| `ChipGroup / ChipList scroll` | `boolean` | one row that scrolls sideways. ChipGroup: on phones only by default, false always wraps. ChipList wraps by default |
| `ChipGroup shape` | `"pill" \| "rounded"` | shape of its chips |
| `ChipGroup / ChipList / RemovableChip glass` | `boolean` | false gives solid chips |
| `--orbit-chip-bleed` | `CSS length` | lets a scrolling row run over the page's side padding |
| `Chip value` | `string` | what the group's value holds; not an empty string |
| `Chip count` | `ReactNode` | a number after the label |
| `Chip icon` | `ReactNode` | before the label; the check mark takes its place while the chip is on |
| `Chip pressed / onPressedChange` | `boolean / (pressed) => void` | for one chip outside a ChipGroup |
| `RemovableChip label` | `ReactNode` | the words on the chip |
| `RemovableChip onRemove` | `() => void` | take it out of your list here |
| `RemovableChip removeLabel` | `string` | name of the X for screen readers, default "Remove " and the label |
| `RemovableChip shape` | `"pill" \| "rounded"` |  |
| `RemovableChip size` | `"default" \| "field"` | field is the small one inside a field |
