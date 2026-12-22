# Calendar

A month grid for picking one day, with full keyboard support and month names from the browser. No date library.

Docs: https://orbit.bintangyoga.dev/docs/components/calendar

- Add: `npx glass-orbit add calendar`
- Import from: `@/components/glass-orbit/calendar` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `lucide-react`

Exports of `calendar.tsx`:

- Components and helpers: `PLACEHOLDER_MONTH`, `Calendar`, `RangeCalendar`, `startOfDay`, `addDays`, `addMonths`, `isSameDay`, `isSameMonth`, `startOfMonth`, `toKey`, `useHydrated`, `dateFormat`, `calendarNavButton`, `normalizeRange`, `isSameRange`, `countDays`, `isRangeAllowed`, `pickRangeDay`, `canPickRangeDay`, `firstMonthFor`

## Default

```tsx
const [date, setDate] = React.useState<Date | null>(null);

<Calendar value={date} onValueChange={setDate} min={new Date()} />
```

## Another language

locale translates the month and day names. The names of the two month buttons, which only screen readers hear, come from labels.

```tsx
<Calendar
  locale="id-ID"
  weekStartsOn={1}
  labels={{ previousMonth: "Bulan sebelumnya", nextMonth: "Bulan berikutnya" }}
/>
```

## A period

RangeCalendar picks a start and an end. The first press sets the start, the second the end, and a third begins again; a press before the start moves the start. Until the end is picked, a lighter band shows the range up to the day under the pointer or with focus. A range can't cross a disabled day, and minDays and maxDays limit its length.

```tsx
const [range, setRange] = React.useState<DateRange>({ from: null, to: null });

<RangeCalendar value={range} onValueChange={setRange} min={new Date()} maxDays={14} />
```

## Installation

```bash
npx glass-orbit add calendar
```

## Usage

```tsx
import { Calendar, RangeCalendar, type DateRange } from "@/components/glass-orbit/calendar"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `value / defaultValue / onValueChange` | `Date \| null` | the picked day; the calendar moves to its month when it changes |
| `month / defaultMonth / onMonthChange` | `Date` | the month on screen |
| `min / max` | `Date` | earliest and latest day that can be picked |
| `disabled` | `(date) => boolean` | turn off single days, e.g. weekends |
| `locale` | `string` | BCP 47 tag, e.g. "id-ID"; default the browser's |
| `weekStartsOn` | `0 – 6` | default 1 (Monday) |
| `labels` | `{ previousMonth, nextMonth }` | screen reader names of the month buttons, default English |
| `Keyboard` | `arrows, PageUp/PageDown, Home/End, Enter` | Shift+PageUp/PageDown moves a year |
| `RangeCalendar value / defaultValue / onValueChange` | `{ from: Date \| null; to: Date \| null }` | the picked range; to is null while only the start is picked |
| `RangeCalendar minDays / maxDays` | `number` | shortest and longest range in days; one day counts as 1 |
| `RangeCalendar numberOfMonths` | `number` | months side by side from 768px up, below each other on phones; default 1 |
| `RangeCalendar labels` | `{ previousMonth, nextMonth, rangeStart, rangeEnd, rangeOneDay }` | words for screen readers, default English |
| `RangeCalendar min / max / disabled / month / locale / weekStartsOn` | `as in Calendar` | a range can't cross a disabled day |
