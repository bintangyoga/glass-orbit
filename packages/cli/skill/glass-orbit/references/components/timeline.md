# Timeline

The history of one thing, step by step: an order, a premium code, a return. Done, current, upcoming and failed steps, told in words as well as colour.

Docs: https://orbit.bintangyoga.dev/docs/components/timeline

- Add: `npx glass-orbit add timeline`
- Import from: `@/components/glass-orbit/timeline` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `lucide-react`

Exports of `timeline.tsx`:

- Components and helpers: `Timeline`, `TimelineDescription`, `TimelineItem`, `TimelineTime`, `TimelineTitle`

## Order history

```tsx
<Timeline aria-label="Order history">
  <TimelineItem status="done">
    <TimelineTitle>Paid</TimelineTitle>
    <TimelineTime dateTime="2026-12-16T09:12">16 Dec, 09:12</TimelineTime>
  </TimelineItem>
  <TimelineItem status="done">
    <TimelineTitle>Packed</TimelineTitle>
    <TimelineTime dateTime="2026-12-16T13:40">16 Dec, 13:40</TimelineTime>
    <TimelineDescription>By Rina</TimelineDescription>
  </TimelineItem>
  <TimelineItem status="current" icon={<Truck />}>
    <TimelineTitle>Shipped</TimelineTitle>
    <TimelineDescription>JNE REG · JP1234567890</TimelineDescription>
  </TimelineItem>
  <TimelineItem status="upcoming">
    <TimelineTitle>Delivered</TimelineTitle>
  </TimelineItem>
</Timeline>
```

## A failed step, small in a card

```tsx
<Timeline size="sm" aria-label="Code history">
  <TimelineItem status="done">...</TimelineItem>
  <TimelineItem status="error">
    <TimelineTitle>Redeem failed</TimelineTitle>
    <TimelineDescription>The code was for another email.</TimelineDescription>
  </TimelineItem>
</Timeline>
```

## Screen readers

It is an ordered list. Each step starts with its status in words ("Done", "Current", "Upcoming", "Failed") and the current one has `aria-current="step"`. Change the words with `statusLabels`:

```tsx
<Timeline statusLabels={{ done: "Selesai", current: "Sekarang", upcoming: "Berikutnya", error: "Gagal" }}>
```

## Installation

```bash
npx glass-orbit add timeline
```

## Usage

```tsx
import { Timeline, TimelineItem, TimelineTitle, TimelineTime, TimelineDescription } from "@/components/glass-orbit/timeline"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `Timeline size` | `"sm" \| "default"` | sm is tighter, for a card |
| `Timeline statusLabels` | `Partial<Record<status, string>>` | words read for each status |
| `TimelineItem status` | `"done" \| "current" \| "upcoming" \| "error"` | default "done" |
| `TimelineItem icon` | `ReactNode` | your own mark in the dot |
| `TimelineTime dateTime` | `string` | machine-readable time for the <time> element |
