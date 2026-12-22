# Time Field

A time people type: 0930 gives 09:30. On phones a tap opens the phone's own time picker. The value is always 24-hour HH:mm.

Docs: https://orbit.bintangyoga.dev/docs/components/time-field

- Add: `npx glass-orbit add time-field`
- Import from: `@/components/glass-orbit/time-field` (use the project's own components alias)
- Brings along: `utils`, `popover`
- npm packages: `@base-ui/react`, `class-variance-authority`, `lucide-react`

Exports of `time-field.tsx`:

- Components and helpers: `TimeField`, `TimeFieldInput`, `TimeFieldList`, `parseTime`, `isTimeInRange`, `timeOptions`, `localeHourCycle`

## Default

```tsx
const [time, setTime] = useState<string | null>("09:30");

<Field>
  <FieldLabel>Opens at</FieldLabel>
  <TimeField value={time} onValueChange={setTime} />
  <FieldDescription>Saved as {time ?? "null"}</FieldDescription>
</Field>
```

A pasted "9:30 pm" fills all of it. While a part is still empty the value is `null`.

## With a list

TimeFieldList adds a button that opens the times from min to max, every step minutes. The list opens only from its button, so it never covers someone who is typing. Phones and touch tablets keep their own picker and have no button.

```tsx
<TimeField value={time} onValueChange={setTime} min="08:00" max="17:00" step={30}>
  <TimeFieldInput />
  <TimeFieldList />
</TimeField>
```

## 12 or 24 hours

The locale decides, or you do with hourCycle. This is about what the field shows: the value stays 24-hour. On phones and touch tablets the device's own setting decides.

```tsx
<TimeField hourCycle={24} defaultValue="21:30" aria-label="24-hour" />
<TimeField hourCycle={12} defaultValue="21:30" aria-label="12-hour" />
<TimeField locale="id-ID" defaultValue="21:30" aria-label="Indonesian" />
```

## Next to a Date Picker

Put both in one Field with one label. Give each its own id and aria-label, so a screen reader can tell them apart.

```tsx
<Field>
  <FieldLabel>Starts</FieldLabel>
  <div className="grid grid-cols-[3fr_2fr] gap-2">
    <DatePicker value={date} onValueChange={setDate} locale="en-GB">
      <DatePickerTrigger id="starts-date" aria-label="Starts, date" />
      <DatePickerContent title="Starts">
        <DatePickerCalendar />
      </DatePickerContent>
    </DatePicker>
    <TimeField id="starts-time" aria-label="Starts, time" value={time} onValueChange={setTime} />
  </div>
</Field>
```

## Limits and forms

min and max do not block typing. A time outside them, or a half filled one, turns the field invalid when it loses focus; the message is yours to write. name posts HH:mm, and required, min, max and a half filled time also stop the form in the browser. A form reset brings defaultValue back.

```tsx
const early = time !== null && !isTimeInRange(time, "09:00", "17:00");

<Field>
  <FieldLabel>Visit</FieldLabel>
  <TimeField name="visit" min="09:00" max="17:00" value={time} onValueChange={setTime} />
  {early ? (
    <FieldError>We are open from 09:00 to 17:00</FieldError>
  ) : (
    <FieldDescription>09:00 to 17:00</FieldDescription>
  )}
</Field>

<Field disabled>
  <FieldLabel>Closes at</FieldLabel>
  <TimeField defaultValue="17:00" />
</Field>
```

The value of a half filled field is already `null`, so setting it to `null` again changes nothing. To empty the field from outside, give it a new `key`:

```tsx
<TimeField key={round} value={time} onValueChange={setTime} />
<Button onClick={() => { setTime(null); setRound(round + 1); }}>Clear</Button>
```

## Sizes and glass

The same heights as Input: 36, 44 and 56px on phones, 32, 40 and 48px from 768px up.

```tsx
<TimeField size="sm" defaultValue="09:30" aria-label="Small" />
<TimeField defaultValue="09:30" aria-label="Default" />
<TimeField size="lg" defaultValue="09:30" aria-label="Large" />
<TimeField glass={false} defaultValue="09:30" aria-label="Solid" />
```

## Helpers

```
parseTime("9:30 pm")                          // "${parseTime("9:30 pm")}"
parseTime("0930")                             // "${parseTime("0930")}"
isTimeInRange("08:15", "09:00", "17:00")      // ${isTimeInRange("08:15", "09:00", "17:00")}
isTimeInRange("01:00", "22:00", "04:00")      // ${isTimeInRange("01:00", "22:00", "04:00")}, past midnight
timeOptions("08:00", "09:00", 30)             // ["08:00", "08:30", "09:00"]
```

## Installation

```bash
npx glass-orbit add time-field
```

## Usage

```tsx
import { TimeField, TimeFieldInput, TimeFieldList } from "@/components/glass-orbit/time-field"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `value / defaultValue` | `string \| null` | 24-hour "HH:mm"; null is empty |
| `onValueChange` | `(value: string \| null) => void` | called once every part is filled in, and with null when a part is cleared |
| `min / max` | `string` | "HH:mm". Marks other times invalid and bounds the list; a min later than max runs past midnight |
| `step` | `number` | minutes between the times in the list (default 30), and what Up and Down add to the minutes (default 1) |
| `hourCycle` | `12 \| 24` | default from locale; phones and touch tablets use the device's setting |
| `locale` | `string` | BCP 47 tag for the hour cycle and the AM / PM names; default the browser's |
| `name` | `string` | posts HH:mm in a form; not sent while disabled |
| `required / disabled / readOnly` | `boolean` | a disabled Field does the same as disabled |
| `size` | `"sm" \| "default" \| "lg"` | same heights as Input |
| `shape` | `"rounded" \| "pill"` | corner shape; without it, data-orbit-shape decides |
| `glass` | `boolean` | false gives a solid field and list |
| `icon` | `ReactNode` | replaces the clock; null hides it |
| `labels` | `Partial<TimeFieldLabels>` | hour, minute, period, empty, list, am, pm, and incomplete: the browser's message for a half filled time |
| `TimeFieldInput` | `part` | the time itself; TimeField renders it for you when it has no children |
| `TimeFieldList` | `part` | the button and its list, desktop only; className goes to the list, triggerClassName to the button |
