# Comparison List

A ranked list for one period against the one before: a value, a bar, and a sentence with the earlier value and whether it went up or down. Rows can be tapped.

Docs: https://orbit.bintangyoga.dev/docs/components/comparison-list

- Add: `npx glass-orbit add comparison-list`
- Import from: `@/components/glass-orbit/comparison-list` (use the project's own components alias)
- Brings along: `utils`, `chart`

Exports of `comparison-list.tsx`:

- Components and helpers: `ComparisonList`

## Default

```tsx
<ComparisonList
  title="Spending by category"
  items={[
    { id: "freelance", label: "Freelancers", value: 1000000, previous: 0 },
    { id: "software", label: "Software", value: 650000, previous: 520000 },
    { id: "ads", label: "Ads", value: 400000, previous: 400000 },
    { id: "transport", label: "Transport", value: 120000, previous: 310000 },
  ]}
  valueFormatter={rupiah}
  selectedId={selected}
  onSelect={(item) => setSelected(item.id)}
/>
```

Tap a row to select it, tap it again to clear. Use the list to filter something next to it, such as a table of the entries.

## Your own words

```tsx
<ComparisonList
  title="Uang keluar per kategori"
  items={items}
  valueFormatter={rupiah}
  comparison={{ previous: "Bulan lalu", up: "naik", down: "turun", same: "sama" }}
/>
```

## Without a comparison

```tsx
<ComparisonList title="Spending by category" items={items.map(({ previous, ...item }) => item)} glass={false} />
```

Rows without `previous` have no comparison line.

## Installation

```bash
npx glass-orbit add comparison-list
```

## Usage

```tsx
import { ComparisonList } from "@/components/glass-orbit/comparison-list"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `title` | `string` | accessible name of the list |
| `items` | `{ id, label, value, previous?, tone? }[]` | previous is the value in the period before |
| `onSelect` | `(item, index) => void` | makes every row a button |
| `selectedId` | `string \| null` | marks the chosen row |
| `valueFormatter` | `(value) => string` | formats the value and the earlier value |
| `comparison` | `{ previous, up, down, same }` | words for the comparison line; default "Previous", "up", "down", "same" |
| `max` | `number` | the value of a full bar; default the largest value |
| `glass` | `boolean` | false gives an opaque highlight on the chosen row |
