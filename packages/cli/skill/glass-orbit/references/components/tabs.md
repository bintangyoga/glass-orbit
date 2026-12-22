# Tabs

Glass segmented tabs. On phones the bar fills the width and scrolls sideways when the tabs don't fit, with 44px tap targets.

Docs: https://orbit.bintangyoga.dev/docs/components/tabs

- Add: `npx glass-orbit add tabs`
- Import from: `@/components/glass-orbit/tabs` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`, `class-variance-authority`

Exports of `tabs.tsx`:

- Components and helpers: `Tabs`, `TabsList`, `TabsTrigger`, `TabsCount`, `TabsContent`, `tabsListVariants`

## Segmented

```tsx
<Tabs defaultValue="photos">
  <TabsList>
    <TabsTrigger value="photos">Photos</TabsTrigger>
    <TabsTrigger value="albums">Albums</TabsTrigger>
    <TabsTrigger value="shared">Shared</TabsTrigger>
  </TabsList>
  <TabsContent value="photos">…</TabsContent>
</Tabs>
```

## Active tab and shape

The active pill takes the primary colour by default. `active="surface"` keeps the raised neutral pill. `shape="pill"` makes the track and pill fully round.

```tsx
<Tabs defaultValue="photos" active="surface">…</Tabs>
<Tabs defaultValue="photos" shape="pill">…</Tabs>
<Tabs defaultValue="photos" shape="pill" active="surface">…</Tabs>
```

## Underline

Plain text tabs with a gradient line under the active one.

```tsx
<TabsList variant="underline">…</TabsList>
```

## With a count

`TabsCount` shows how many items wait behind a tab. Above `max` (default 99) it reads "99+". 0 stays visible, so the row doesn't jump; leave the count out to hide it, or while it loads.

```tsx
<Tabs defaultValue="all">
  <TabsList>
    <TabsTrigger value="all">All <TabsCount>{128}</TabsCount></TabsTrigger>
    <TabsTrigger value="unpaid">Unpaid <TabsCount label="unpaid orders">{12}</TabsCount></TabsTrigger>
    <TabsTrigger value="to-ship">To ship <TabsCount>{3}</TabsCount></TabsTrigger>
    <TabsTrigger value="returns">Returns <TabsCount>{0}</TabsCount></TabsTrigger>
  </TabsList>
</Tabs>

<Tabs defaultValue="all" active="surface">…</Tabs>
<TabsList variant="underline">…</TabsList>
<Tabs defaultValue="all" size="sm">…</Tabs>
```

## Small

size="sm" makes a compact control, about 32px tall, with smaller text and tighter padding. Use it for small switches inside a card, such as Total / New on a chart. Its tabs are 24px tall on phones too, so keep the 44px default for main navigation.

```tsx
<Tabs defaultValue="total" size="sm">
  <TabsList aria-label="Chart view">
    <TabsTrigger value="total">Total</TabsTrigger>
    <TabsTrigger value="new">New</TabsTrigger>
  </TabsList>
</Tabs>
```

## Focus ring

The ring shows only when you move between tabs with the keyboard (Tab, then the arrow keys). Clicking or tapping a tab shows no ring. It uses :focus-visible, drawn inside the tab.

```tsx
<Tabs defaultValue="day" size="sm">…</Tabs>
```

## Many tabs

Swipe the bar sideways on a narrow screen. The tab you pick scrolls into view.

```tsx
<TabsList>{months.map((m) => <TabsTrigger key={m} value={m}>{m}</TabsTrigger>)}</TabsList>
```

## Disabled

A disabled tab is faded and can't be picked. Arrow keys can still land on it, so screen readers can tell it is there, but it doesn't open.

```tsx
<Tabs defaultValue="details">
  <TabsList>
    <TabsTrigger value="details">Details</TabsTrigger>
    <TabsTrigger value="payments">Payments</TabsTrigger>
    <TabsTrigger value="refunds" disabled>Refunds</TabsTrigger>
  </TabsList>
</Tabs>
```

## Installation

```bash
npx glass-orbit add tabs
```

## Usage

```tsx
import { Tabs, TabsList, TabsTrigger, TabsCount, TabsContent } from "@/components/glass-orbit/tabs"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `active` | `"primary" \| "surface"` | segmented: the active pill takes the primary colour (default) or stays a raised neutral surface. On Tabs or TabsList |
| `shape` | `"rounded" \| "pill"` | track and active pill: rounded follows --orbit-radius, pill is fully round. On Tabs or TabsList |
| `variant` | `"segmented" \| "underline"` | on TabsList (default segmented) |
| `size` | `"md" \| "sm"` | on Tabs or TabsList (default md). sm is about 32px tall; a size on TabsList wins over the one on Tabs |
| `TabsTrigger disabled` | `boolean` | fades the tab and keeps it from being picked |
| `TabsCount children` | `number \| string` | the count after the tab's label; other text, such as "New", is shown as it is |
| `TabsCount max` | `number` | above it the count reads "99+" (default 99); screen readers still get the full number |
| `TabsCount label` | `string` | words read after the number: label="unpaid orders" reads "12 unpaid orders" |
| `defaultValue / value` | `string` | on Tabs, as in Base UI Tabs |
