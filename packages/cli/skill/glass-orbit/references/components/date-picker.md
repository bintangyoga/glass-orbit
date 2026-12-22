# Date Picker

A date field that opens a Calendar: a bottom sheet on phones, a glass panel under the field from 768px up.

Docs: https://orbit.bintangyoga.dev/docs/components/date-picker

- Add: `npx glass-orbit add date-picker`
- Import from: `@/components/glass-orbit/date-picker` (use the project's own components alias)
- Brings along: `utils`, `popover`, `calendar`
- npm packages: `@base-ui/react`, `class-variance-authority`, `lucide-react`

Exports of `date-picker.tsx`:

- Components and helpers: `DatePicker`, `DatePickerTrigger`, `DatePickerContent`, `DatePickerCalendar`, `DatePickerPresets`, `DatePickerPreset`, `DatePickerFooter`, `DatePickerApply`, `DatePickerCancel`, `useDatePicker`

## Default

```tsx
<Field>
  <FieldLabel htmlFor="expiry">Expiry date</FieldLabel>
  <DatePicker value={date} onValueChange={setDate}>
    <DatePickerTrigger id="expiry" placeholder="Pick a date" />
    <DatePickerContent title="Expiry date">
      <DatePickerCalendar min={new Date()} />
    </DatePickerContent>
  </DatePicker>
</Field>
```

## Where it opens

From 768px up the calendar opens under the field. When it does not fit there and there is more room above, it opens above the field instead. It never moves to the side of the field, so inside a modal it stays in line with the field; when neither above nor below has room, it takes the larger one and scrolls inside. On phones it is a bottom sheet.

```
// The default, from PopoverContent. Pass your own to change it.
<DatePickerContent collisionAvoidance={{ side: "flip", align: "shift", fallbackAxisSide: "none" }}>
```

## Quick picks

Optional. Put DatePickerPresets under the field, where people see them without opening the calendar and a tap saves at once, or inside the panel. Pick one place, not both. date={null} clears the date.

```tsx
<DatePicker value={date} onValueChange={setDate}>
  <DatePickerTrigger placeholder="No end date" />
  <DatePickerContent title="Expiry date">
    <DatePickerCalendar min={inDays(1)} />
  </DatePickerContent>
  <DatePickerPresets aria-label="Quick picks">
    <DatePickerPreset date={inDays(30)}>30 days</DatePickerPreset>
    <DatePickerPreset date={inDays(90)}>3 months</DatePickerPreset>
    <DatePickerPreset date={inDays(365)}>1 year</DatePickerPreset>
    <DatePickerPreset date={null}>No end date</DatePickerPreset>
  </DatePickerPresets>
</DatePicker>
```

```tsx
<DatePickerContent title="Expiry date">
  <DatePickerPresets aria-label="Quick picks">
    <DatePickerPreset date={inDays(30)}>30 days</DatePickerPreset>
    <DatePickerPreset date={inDays(90)}>3 months</DatePickerPreset>
  </DatePickerPresets>
  <DatePickerCalendar min={inDays(1)} />
</DatePickerContent>
```

## Apply and cancel

```tsx
<DatePicker confirm value={date} onValueChange={setDate} locale="id-ID">
  <DatePickerTrigger />
  <DatePickerContent title="Ubah kedaluwarsa">
    <DatePickerCalendar
      min={new Date()}
      labels={{ previousMonth: "Bulan sebelumnya", nextMonth: "Bulan berikutnya" }}
    />
    <DatePickerFooter applyLabel="Simpan" cancelLabel="Batal" />
  </DatePickerContent>
</DatePicker>
```

## In a form

The Field's label, hint, error, invalid and disabled state reach the trigger. name sends the date as YYYY-MM-DD, required stops the form until a date is picked, and a disabled picker sends nothing.

```tsx
<Field invalid={!date}>
  <FieldLabel required>Expiry date</FieldLabel>
  <DatePicker name="expiry" required value={date} onValueChange={setDate}>
    <DatePickerTrigger placeholder="Pick a date" />
    <DatePickerContent title="Expiry date">
      <DatePickerCalendar />
    </DatePickerContent>
  </DatePicker>
  {!date && <FieldError>Pick the day the code stops working</FieldError>}
</Field>

<Field disabled>...</Field>
```

## Installation

```bash
npx glass-orbit add date-picker
```

## Usage

```tsx
import { DatePicker, DatePickerTrigger, DatePickerContent, DatePickerCalendar } from "@/components/glass-orbit/date-picker"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `DatePickerTrigger shape` | `"rounded" \| "pill"` | corner shape of the field |
| `DatePicker value / defaultValue / onValueChange` | `Date \| null` | the saved day |
| `DatePicker confirm` | `boolean` | picking only marks the day; DatePickerFooter's Apply saves it |
| `DatePicker locale / formatOptions` | `string / Intl.DateTimeFormatOptions` | how names and the trigger text read |
| `DatePicker name` | `string` | adds a hidden input with YYYY-MM-DD for forms; not sent while disabled |
| `DatePicker required` | `boolean` | a form can't be sent until a date is picked |
| `DatePicker disabled` | `boolean` | turns the trigger and quick picks off; a disabled Field does the same |
| `DatePickerTrigger placeholder / variant / size` | `ReactNode / glass \| solid / sm \| default \| lg` | same heights as Input |
| `DatePickerContent title / layout` | `ReactNode / "responsive" \| "popover" \| "sheet"` | sheet heading on phones, and the name of the calendar panel for screen readers |
| `DatePickerContent collisionAvoidance` | `Base UI Positioner prop` | default: under the field, above when it fits better, never to the side |
| `DatePickerCalendar` | `Calendar props` | min, max, disabled, weekStartsOn, labels |
| `DatePickerPresets` | `parts` | optional quick picks: inside DatePickerContent or under the trigger, not both |
| `DatePickerPreset date` | `Date \| null` | a quick-pick chip; null clears the date. Under the trigger it saves at once, also with confirm |
| `DatePickerFooter applyLabel / cancelLabel` | `ReactNode` | default Apply / Cancel |
