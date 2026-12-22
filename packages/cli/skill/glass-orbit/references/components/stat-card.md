# Stat Card

One number that matters, with how it moved since the period before. Two to a row on phones, up to four on desktop.

Docs: https://orbit.bintangyoga.dev/docs/components/stat-card

- Add: `npx glass-orbit add stat-card`
- Import from: `@/components/glass-orbit/stat-card` (use the project's own components alias)
- Brings along: `utils`, `card`, `skeleton`
- npm packages: `lucide-react`

Exports of `stat-card.tsx`:

- Components and helpers: `StatCard`, `StatCardGrid`, `percentChange`, `formatPercentChange`, `estimateValueWidth`

## Default

```tsx
<StatCardGrid>
  <StatCard
    label="Sales"
    value="Rp 12.450.000"
    change={percentChange(12450000, 10100000)}
    changeLabel="vs last week"
    icon={<Wallet />}
  />
  <StatCard label="Orders" value="128" change={8} changeLabel="vs last week" icon={<ShoppingBag />} />
  <StatCard label="Shipped" value="117" change={0} changeLabel="vs last week" icon={<PackageCheck />} />
  <StatCard label="Returns" value="3" change={-40} invert changeLabel="vs last week" icon={<RotateCcw />} />
</StatCardGrid>
```

Up is green and down is red; `invert` flips that for numbers where down is good, like returns. The direction is also spelled out for screen readers, so it never rests on colour alone.

A long number gets smaller to stay on one line in a narrow card, and never breaks inside. The grid goes by its own width as well as the screen: beside a sidebar or in a panel it keeps fewer cards to a row.

## The change

```
percentChange(120, 100)   // 20
percentChange(80, 100)    // -20
percentChange(5, 0)       // null: nothing to compare with, so no change is shown
```

Pass `locale="id-ID"` to show "+23,3%" with a comma, and `directionLabels` for the words screen readers hear (default "up", "down", "no change").

## Glass off

```tsx
<StatCard glass={false} label="Active codes" value="42" />
<StatCard label="Stock left" value="1.204" />
```

## Installation

```bash
npx glass-orbit add stat-card
```

## Usage

```tsx
import { StatCard, StatCardGrid, percentChange } from "@/components/glass-orbit/stat-card"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `label` | `ReactNode` | what the number is |
| `value` | `ReactNode` | the number, already formatted |
| `change` | `number \| null` | percent since the period before; null hides it |
| `changeLabel` | `ReactNode` | e.g. "vs last week" |
| `invert` | `boolean` | down is good: flips the colours |
| `icon` | `ReactNode` | shown in a tile at the top right |
| `loading` | `boolean` | skeletons in place of the number and change |
| `locale / fractionDigits` | `string / number` | how the percent is written; default 1 digit |
| `glass` | `boolean` | false gives a solid card |
| `StatCardGrid columns` | `2 \| 3 \| 4` | most cards per row from 1024px, fewer when the grid itself is narrow; default 4 |
