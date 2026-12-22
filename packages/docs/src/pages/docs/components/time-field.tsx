import { useState } from "react";
import { DatePicker, DatePickerCalendar, DatePickerContent, DatePickerTrigger } from "@registry/date-picker";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@registry/field";
import { TimeField, TimeFieldInput, TimeFieldList, isTimeInRange, parseTime } from "@registry/time-field";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

function OpensAt() {
  const [time, setTime] = useState<string | null>("09:30");
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Opens at</FieldLabel>
      <TimeField value={time} onValueChange={setTime} />
      <FieldDescription>Saved as {time ?? "null"}</FieldDescription>
    </Field>
  );
}

function PickUp() {
  const [time, setTime] = useState<string | null>("09:30");
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Pick-up time</FieldLabel>
      <TimeField value={time} onValueChange={setTime} min="08:00" max="17:00" step={30}>
        <TimeFieldInput />
        <TimeFieldList />
      </TimeField>
    </Field>
  );
}

function Starts() {
  const [date, setDate] = useState<Date | null>(new Date(2026, 11, 16));
  const [time, setTime] = useState<string | null>("09:30");
  return (
    <Field className="w-full max-w-sm">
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
  );
}

function Limits() {
  const [time, setTime] = useState<string | null>("08:15");
  const early = time !== null && !isTimeInRange(time, "09:00", "17:00");
  return (
    <FieldGroup className="w-full max-w-xs">
      <Field>
        <FieldLabel>Visit</FieldLabel>
        <TimeField name="visit" min="09:00" max="17:00" value={time} onValueChange={setTime} />
        {early ? <FieldError>We are open from 09:00 to 17:00</FieldError> : <FieldDescription>09:00 to 17:00</FieldDescription>}
      </Field>
      <Field disabled>
        <FieldLabel>Closes at</FieldLabel>
        <TimeField defaultValue="17:00" />
      </Field>
    </FieldGroup>
  );
}

export default function TimeFieldPage() {
  return (
    <DocPage
      title="Time Field"
      description="A time people type: 0930 gives 09:30. On phones a tap opens the phone's own time picker. The value is always 24-hour HH:mm."
      usage={{
        use: ["Opening hours, pick-up times, reminders", "A time beside a Date Picker"],
        avoid: ["A few fixed slots: use Choice Grid or Select", "A length of time, such as 45 minutes: use Number Field"],
      }}
      accessibility={[
        "On phones and touch tablets it is a native time input.",
        "On desktop it is a named group with a spin button for hours, minutes and AM / PM. Each reads its name and value, such as \"hours, 09\" or \"minutes, empty\".",
        "Digits fill a part and move on, Up and Down change it, Left and Right move, Home and End go to its lowest and highest value, Backspace clears it, A and P set AM and PM.",
        "The list button is named \"Choose a time\". In the list, the arrows, Home, End and typed digits move, Enter picks, Escape closes.",
        "Say min and max in a hint: the field turns invalid outside them but does not explain why.",
      ]}
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`const [time, setTime] = useState<string | null>("09:30");

<Field>
  <FieldLabel>Opens at</FieldLabel>
  <TimeField value={time} onValueChange={setTime} />
  <FieldDescription>Saved as {time ?? "null"}</FieldDescription>
</Field>`}
        >
          <OpensAt />
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          A pasted "9:30 pm" fills all of it. While a part is still empty the value is <code>null</code>.
        </p>
      </DocSection>

      <DocSection
        title="With a list"
        description="TimeFieldList adds a button that opens the times from min to max, every step minutes. The list opens only from its button, so it never covers someone who is typing. Phones and touch tablets keep their own picker and have no button."
      >
        <ComponentPreview
          code={`<TimeField value={time} onValueChange={setTime} min="08:00" max="17:00" step={30}>
  <TimeFieldInput />
  <TimeFieldList />
</TimeField>`}
        >
          <PickUp />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="12 or 24 hours"
        description="The locale decides, or you do with hourCycle. This is about what the field shows: the value stays 24-hour. On phones and touch tablets the device's own setting decides."
      >
        <ComponentPreview
          code={`<TimeField hourCycle={24} defaultValue="21:30" aria-label="24-hour" />
<TimeField hourCycle={12} defaultValue="21:30" aria-label="12-hour" />
<TimeField locale="id-ID" defaultValue="21:30" aria-label="Indonesian" />`}
        >
          <div className="flex w-full max-w-xs flex-col gap-3">
            <TimeField hourCycle={24} defaultValue="21:30" aria-label="24-hour" />
            <TimeField hourCycle={12} defaultValue="21:30" aria-label="12-hour" />
            <TimeField locale="id-ID" defaultValue="21:30" aria-label="Indonesian" />
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Next to a Date Picker"
        description="Put both in one Field with one label. Give each its own id and aria-label, so a screen reader can tell them apart."
      >
        <ComponentPreview
          code={`<Field>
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
</Field>`}
        >
          <Starts />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Limits and forms"
        description="min and max do not block typing. A time outside them, or a half filled one, turns the field invalid when it loses focus; the message is yours to write. name posts HH:mm, and required, min, max and a half filled time also stop the form in the browser. A form reset brings defaultValue back."
      >
        <ComponentPreview
          code={`const early = time !== null && !isTimeInRange(time, "09:00", "17:00");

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
</Field>`}
        >
          <Limits />
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          The value of a half filled field is already <code>null</code>, so setting it to <code>null</code> again changes
          nothing. To empty the field from outside, give it a new <code>key</code>:
        </p>
        <CodeBlock>{`<TimeField key={round} value={time} onValueChange={setTime} />
<Button onClick={() => { setTime(null); setRound(round + 1); }}>Clear</Button>`}</CodeBlock>
      </DocSection>

      <DocSection title="Sizes and glass" description="The same heights as Input: 36, 44 and 56px on phones, 32, 40 and 48px from 768px up.">
        <ComponentPreview
          code={`<TimeField size="sm" defaultValue="09:30" aria-label="Small" />
<TimeField defaultValue="09:30" aria-label="Default" />
<TimeField size="lg" defaultValue="09:30" aria-label="Large" />
<TimeField glass={false} defaultValue="09:30" aria-label="Solid" />`}
        >
          <div className="flex w-full max-w-xs flex-col gap-3">
            <TimeField size="sm" defaultValue="09:30" aria-label="Small" />
            <TimeField defaultValue="09:30" aria-label="Default" />
            <TimeField size="lg" defaultValue="09:30" aria-label="Large" />
            <TimeField glass={false} defaultValue="09:30" aria-label="Solid" />
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Helpers">
        <CodeBlock>{`parseTime("9:30 pm")                          // "${parseTime("9:30 pm")}"
parseTime("0930")                             // "${parseTime("0930")}"
isTimeInRange("08:15", "09:00", "17:00")      // ${isTimeInRange("08:15", "09:00", "17:00")}
isTimeInRange("01:00", "22:00", "04:00")      // ${isTimeInRange("01:00", "22:00", "04:00")}, past midnight
timeOptions("08:00", "09:00", 30)             // ["08:00", "08:30", "09:00"]`}</CodeBlock>
      </DocSection>

      <InstallSection name="time-field" />

      <DocSection title="Usage">
        <CodeBlock>{`import { TimeField, TimeFieldInput, TimeFieldList } from "@/components/glass-orbit/time-field"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "value / defaultValue", type: "string | null", description: '24-hour "HH:mm"; null is empty' },
          { name: "onValueChange", type: "(value: string | null) => void", description: "called once every part is filled in, and with null when a part is cleared" },
          { name: "min / max", type: "string", description: '"HH:mm". Marks other times invalid and bounds the list; a min later than max runs past midnight' },
          { name: "step", type: "number", description: "minutes between the times in the list (default 30), and what Up and Down add to the minutes (default 1)" },
          { name: "hourCycle", type: "12 | 24", description: "default from locale; phones and touch tablets use the device's setting" },
          { name: "locale", type: "string", description: "BCP 47 tag for the hour cycle and the AM / PM names; default the browser's" },
          { name: "name", type: "string", description: "posts HH:mm in a form; not sent while disabled" },
          { name: "required / disabled / readOnly", type: "boolean", description: "a disabled Field does the same as disabled" },
          { name: "size", type: '"sm" | "default" | "lg"', description: "same heights as Input" },
          { name: "shape", type: '"rounded" | "pill"', description: "corner shape; without it, data-orbit-shape decides" },
          { name: "glass", type: "boolean", description: "false gives a solid field and list" },
          { name: "icon", type: "ReactNode", description: "replaces the clock; null hides it" },
          { name: "labels", type: "Partial<TimeFieldLabels>", description: "hour, minute, period, empty, list, am, pm, and incomplete: the browser's message for a half filled time" },
          { name: "TimeFieldInput", type: "part", description: "the time itself; TimeField renders it for you when it has no children" },
          { name: "TimeFieldList", type: "part", description: "the button and its list, desktop only; className goes to the list, triggerClassName to the button" },
        ]}
      />
    </DocPage>
  );
}
