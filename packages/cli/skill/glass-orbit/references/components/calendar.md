# Calendar

A month grid for picking one day, with full keyboard support and month names from the browser. No date library.

Docs: https://orbit.bintangyoga.dev/docs/components/calendar

- Add: `npx glass-orbit add calendar`
- Import from: `@/components/glass-orbit/calendar` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `lucide-react`

Exports of `calendar.tsx`:

- Components and helpers: `Calendar`, `startOfDay`, `addDays`, `addMonths`, `isSameDay`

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

## Installation

```bash
npx glass-orbit add calendar
```

## Usage

```tsx
import { Calendar } from "@/components/glass-orbit/calendar"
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
