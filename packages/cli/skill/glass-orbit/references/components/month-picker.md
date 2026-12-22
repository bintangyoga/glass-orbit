# Month Picker

A field for a month and year: a bottom sheet on phones, a panel under the field from 768px up. MonthGrid is the same grid for on a page.

Docs: https://orbit.bintangyoga.dev/docs/components/month-picker

- Add: `npx glass-orbit add month-picker`
- Import from: `@/components/glass-orbit/month-picker` (use the project's own components alias)
- Brings along: `utils`, `calendar`, `date-picker`, `popover`
- npm packages: `lucide-react`

Exports of `month-picker.tsx`:

- Components and helpers: `MonthGrid`, `MonthPicker`, `MonthPickerTrigger`, `MonthPickerContent`, `MonthPickerGrid`, `MonthPickerFooter`, `MonthPickerApply`, `MonthPickerCancel`

## Default

Pressing a month saves it and closes. The year buttons only change what is shown.

```tsx
const [month, setMonth] = React.useState<Date | null>(null);

/** The month `n` months before this one. */
function monthsAgo(n: number) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() - n, 1);
}

<Field>
  <FieldLabel>Billing month</FieldLabel>
  <MonthPicker value={month} onValueChange={setMonth}>
    <MonthPickerTrigger placeholder="Pick a month" />
    <MonthPickerContent title="Billing month">
      <MonthPickerGrid min={monthsAgo(20)} max={new Date()} />
    </MonthPickerContent>
  </MonthPicker>
</Field>
```

## On a page

MonthGrid alone draws no surface and fills the width it gets, so put it in a Card.

```tsx
<Card className="p-4">
  <MonthGrid value={month} onValueChange={setMonth} />
</Card>
```

## Apply and cancel

With confirm, a press only marks the month and Apply saves it. This one is in Indonesian: locale translates the months, labels the names of the year buttons.

```tsx
<MonthPicker confirm value={month} onValueChange={setMonth} locale="id-ID">
  <MonthPickerTrigger aria-label="Bulan tagihan" placeholder="Pilih bulan" />
  <MonthPickerContent title="Bulan tagihan" closeLabel="Tutup">
    <MonthPickerGrid labels={{ previousYear: "Tahun sebelumnya", nextYear: "Tahun berikutnya" }} />
    <MonthPickerFooter applyLabel="Simpan" cancelLabel="Batal" />
  </MonthPickerContent>
</MonthPicker>
```

## In a form

The Field's label, hint, error, invalid and disabled state reach the field. name sends the month as YYYY-MM, required stops the form until a month is picked, and a disabled picker sends nothing.

```tsx
<Field invalid={!month}>
  <FieldLabel required>Report month</FieldLabel>
  <MonthPicker name="report" required value={month} onValueChange={setMonth}>
    <MonthPickerTrigger placeholder="Pick a month" />
    <MonthPickerContent title="Report month">
      <MonthPickerGrid max={new Date()} />
    </MonthPickerContent>
  </MonthPicker>
  {!month && <FieldError>Pick the month to report on</FieldError>}
</Field>

<Field disabled>...</Field>
```

## Installation

```bash
npx glass-orbit add month-picker
```

## Usage

```tsx
import { MonthPicker, MonthPickerTrigger, MonthPickerContent, MonthPickerGrid, MonthGrid } from "@/components/glass-orbit/month-picker"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `MonthPicker value / defaultValue / onValueChange` | `Date \| null` | the saved month, as its 1st day |
| `MonthPicker confirm` | `boolean` | a press only marks the month; MonthPickerFooter's Apply saves it |
| `MonthPicker locale / formatOptions` | `string / Intl.DateTimeFormatOptions` | how names and the field read; default e.g. October 2026 |
| `MonthPicker name` | `string` | adds a hidden input with YYYY-MM for forms; not sent while disabled |
| `MonthPicker required / disabled` | `boolean` | a form can't be sent without a month / turns the field off, as a disabled Field does |
| `MonthPicker glass` | `boolean` | false gives a solid field and panel; default true |
| `MonthPickerTrigger placeholder / variant / size / shape` | `as in DatePickerTrigger` | size="sm" shortens the month, e.g. Oct 2026 |
| `MonthPickerContent title / layout` | `ReactNode / "responsive" \| "popover" \| "sheet"` | sheet heading on phones, and the name of the panel for screen readers |
| `MonthPickerFooter applyLabel / cancelLabel` | `ReactNode` | default Apply / Cancel |
| `MonthPickerGrid` | `MonthGrid props` | min, max, disabled, columns, year, labels |
| `MonthGrid value / defaultValue / onValueChange` | `Date \| null` | the picked month; the grid moves to its year when it changes |
| `MonthGrid year / defaultYear / onYearChange` | `number` | the year on screen |
| `MonthGrid min / max` | `Date` | the first and last month that can be picked |
| `MonthGrid disabled` | `(month) => boolean` | turn off single months |
| `MonthGrid columns` | `3 \| 4` | months in a row; default 3 on phones, 4 from 768px up |
| `MonthGrid labels` | `{ previousYear, nextYear }` | screen reader names of the year buttons, default English |
