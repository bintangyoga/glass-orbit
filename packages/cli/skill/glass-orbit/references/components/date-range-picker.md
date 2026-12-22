# Date Range Picker

A field for a period: a bottom sheet with one month on phones, and a panel with quick picks and two months from 768px up. Nothing is saved until Apply.

Docs: https://orbit.bintangyoga.dev/docs/components/date-range-picker

- Add: `npx glass-orbit add date-range-picker`
- Import from: `@/components/glass-orbit/date-range-picker` (use the project's own components alias)
- Brings along: `utils`, `calendar`, `date-picker`, `popover`

Exports of `date-range-picker.tsx`:

- Components and helpers: `DateRangePicker`, `DateRangePickerTrigger`, `DateRangePickerContent`, `DateRangePickerPresets`, `DateRangePickerPreset`, `DateRangePickerCalendar`, `DateRangePickerFooter`, `DateRangePickerApply`, `DateRangePickerCancel`, `useDateRangePicker`
- Types: `DateRange`

## Default

```tsx
const [range, setRange] = React.useState<DateRange>({ from: null, to: null });

function lastDays(n: number): DateRange {
  const to = new Date();
  return { from: new Date(to.getFullYear(), to.getMonth(), to.getDate() - n + 1), to };
}

/** The month so far, or a whole earlier month. */
function month(back = 0): DateRange {
  const now = new Date();
  const from = new Date(now.getFullYear(), now.getMonth() - back, 1);
  return { from, to: back === 0 ? now : new Date(now.getFullYear(), now.getMonth() - back + 1, 0) };
}

<Field>
  <FieldLabel>Reporting period</FieldLabel>
  <DateRangePicker value={range} onValueChange={setRange}>
    <DateRangePickerTrigger placeholder="Pick a period" />
    <DateRangePickerContent title="Reporting period">
      <DateRangePickerPresets aria-label="Quick picks">
        <DateRangePickerPreset range={lastDays(1)}>Today</DateRangePickerPreset>
        <DateRangePickerPreset range={lastDays(7)}>Last 7 days</DateRangePickerPreset>
        <DateRangePickerPreset range={month()}>This month</DateRangePickerPreset>
        <DateRangePickerPreset range={month(1)}>Last month</DateRangePickerPreset>
      </DateRangePickerPresets>
      <DateRangePickerCalendar max={new Date()} />
      <DateRangePickerFooter />
    </DateRangePickerContent>
  </DateRangePicker>
</Field>
```

## Picking

The first press sets the start, the second the end, and a third begins a new range. A press before the start moves the start, and pressing the same day twice gives a range of one day. A quick pick fills in both ends and moves the calendar to them. Apply saves the range; it is off until both ends are set. Cancel, Escape, the X or a press outside puts the old range back.

```
// onValueChange runs on Apply only, with both ends set.
<DateRangePicker value={range} onValueChange={({ from, to }) => load(from, to)}>
```

## Limits

They go on DateRangePickerCalendar. A range can't cross a disabled day: once the start is picked, every day after the next disabled one is off. minDays and maxDays limit the length. A quick pick that breaks a limit is off too, so end a “this month” quick pick today when max is today.

```tsx
<DateRangePicker value={range} onValueChange={setRange}>
  <DateRangePickerTrigger placeholder="Pick 2 to 5 days" />
  <DateRangePickerContent title="Rental">
    <DateRangePickerCalendar
      min={new Date()}
      disabled={(date) => date.getDay() === 0 || date.getDay() === 6}
      minDays={2}
      maxDays={5}
    />
    <DateRangePickerFooter />
  </DateRangePickerContent>
</DateRangePicker>
```

## In a form

The Field's label, hint, error, invalid and disabled state reach the field. name posts two hidden inputs with YYYY-MM-DD: name.from and name.to, so leave.from and leave.to here. required stops the form until a range is picked, and a disabled picker sends nothing.

```tsx
<Field invalid={!range.to}>
  <FieldLabel required>Leave</FieldLabel>
  <DateRangePicker name="leave" required value={range} onValueChange={setRange}>
    <DateRangePickerTrigger placeholder="Pick a period" />
    <DateRangePickerContent title="Leave">
      <DateRangePickerCalendar />
      <DateRangePickerFooter />
    </DateRangePickerContent>
  </DateRangePicker>
  {!range.to && <FieldError>Pick the first and last day</FieldError>}
</Field>

<Field disabled>...</Field>
```

## Another language

locale translates the dates and the month and day names. The other words come from labels.

```tsx
<DateRangePicker
  value={range}
  onValueChange={setRange}
  locale="id-ID"
  labels={{
    pickStart: "Pilih tanggal mulai",
    pickEnd: (start) => `${start} – pilih tanggal akhir`,
    days: (count) => `${count} hari`,
  }}
>
  <DateRangePickerTrigger aria-label="Periode laporan" placeholder="Pilih periode" />
  <DateRangePickerContent title="Periode laporan" closeLabel="Tutup">
    <DateRangePickerPresets aria-label="Pilihan cepat">
      <DateRangePickerPreset range={lastDays(7)}>7 hari terakhir</DateRangePickerPreset>
      <DateRangePickerPreset range={month()}>Bulan ini</DateRangePickerPreset>
    </DateRangePickerPresets>
    <DateRangePickerCalendar
      max={new Date()}
      labels={{
        previousMonth: "Bulan sebelumnya",
        nextMonth: "Bulan berikutnya",
        rangeStart: "awal periode",
        rangeEnd: "akhir periode",
        rangeOneDay: "awal dan akhir periode",
      }}
    />
    <DateRangePickerFooter applyLabel="Terapkan" cancelLabel="Batal" />
  </DateRangePickerContent>
</DateRangePicker>
```

## Installation

```bash
npx glass-orbit add date-range-picker
```

## Usage

```tsx
import {
  DateRangePicker,
  DateRangePickerTrigger,
  DateRangePickerContent,
  DateRangePickerPresets,
  DateRangePickerPreset,
  DateRangePickerCalendar,
  DateRangePickerFooter,
  type DateRange,
} from "@/components/glass-orbit/date-range-picker"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `DateRangePicker value / defaultValue / onValueChange` | `{ from: Date \| null; to: Date \| null }` | the saved range; onValueChange runs on Apply |
| `DateRangePicker locale / formatOptions` | `string / Intl.DateTimeFormatOptions` | how names and the range read, e.g. 18 Nov – 9 Dec 2026 |
| `DateRangePicker name` | `string` | adds two hidden inputs with YYYY-MM-DD, name.from and name.to; not sent while disabled |
| `DateRangePicker required / disabled` | `boolean` | a form can't be sent without a range / turns the field off, as a disabled Field does |
| `DateRangePicker labels` | `{ pickStart, pickEnd(start), days(count) }` | the words around the range, default English |
| `DateRangePicker glass` | `boolean` | false gives a solid field and panel; default true |
| `DateRangePicker open / defaultOpen / onOpenChange` | `boolean` | each opening starts from the saved range |
| `DateRangePickerTrigger placeholder / variant / size / shape` | `as in DatePickerTrigger` | while the panel is open the field follows the range being picked |
| `DateRangePickerContent title / layout` | `ReactNode / "responsive" \| "popover" \| "sheet"` | sheet heading on phones, and the name of the panel for screen readers |
| `DateRangePickerPreset range` | `DateRange` | a quick pick: chips on phones, a list left of the calendar from 768px up |
| `DateRangePickerCalendar min / max / disabled` | `Date / Date / (date) => boolean` | days that can't be picked; a range can't cross them |
| `DateRangePickerCalendar minDays / maxDays` | `number` | shortest and longest range in days |
| `DateRangePickerCalendar numberOfMonths` | `number` | default 1 on phones and in a sheet, 2 from 768px up |
| `DateRangePickerCalendar weekStartsOn / labels` | `0 – 6 / RangeCalendar labels` | first day of the week, default 1 (Monday), and words for screen readers |
| `DateRangePickerFooter applyLabel / cancelLabel` | `ReactNode` | default Apply / Cancel; Cancel shows from 768px up. Or put DateRangePickerApply and DateRangePickerCancel inside |
