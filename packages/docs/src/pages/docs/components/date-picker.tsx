import * as React from "react";
import {
  DatePicker,
  DatePickerCalendar,
  DatePickerContent,
  DatePickerFooter,
  DatePickerPreset,
  DatePickerPresets,
  DatePickerTrigger,
} from "@registry/date-picker";
import { Field, FieldError, FieldGroup, FieldLabel } from "@registry/field";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

function inDays(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}

function Simple() {
  const [date, setDate] = React.useState<Date | null>(null);
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="expiry">Expiry date</FieldLabel>
      <DatePicker value={date} onValueChange={setDate}>
        <DatePickerTrigger id="expiry" placeholder="Pick a date" />
        <DatePickerContent title="Expiry date">
          <DatePickerCalendar min={new Date()} />
        </DatePickerContent>
      </DatePicker>
    </Field>
  );
}

function InForm() {
  const [date, setDate] = React.useState<Date | null>(null);
  return (
    <FieldGroup className="w-full max-w-xs">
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
      <Field disabled>
        <FieldLabel>Start date</FieldLabel>
        <DatePicker name="start">
          <DatePickerTrigger placeholder="Set by your plan" />
          <DatePickerContent title="Start date">
            <DatePickerCalendar />
          </DatePickerContent>
        </DatePicker>
      </Field>
    </FieldGroup>
  );
}

function PresetsUnderField() {
  const [date, setDate] = React.useState<Date | null>(null);
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="expiry-presets">Expiry date</FieldLabel>
      <DatePicker value={date} onValueChange={setDate}>
        <DatePickerTrigger id="expiry-presets" placeholder="No end date" />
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
    </Field>
  );
}

function PresetsInPanel() {
  const [date, setDate] = React.useState<Date | null>(null);
  return (
    <DatePicker value={date} onValueChange={setDate}>
      <DatePickerTrigger className="max-w-xs" aria-label="Expiry date" placeholder="Pick a date" />
      <DatePickerContent title="Expiry date">
        <DatePickerPresets aria-label="Quick picks">
          <DatePickerPreset date={inDays(30)}>30 days</DatePickerPreset>
          <DatePickerPreset date={inDays(90)}>3 months</DatePickerPreset>
          <DatePickerPreset date={inDays(365)}>1 year</DatePickerPreset>
        </DatePickerPresets>
        <DatePickerCalendar min={inDays(1)} />
      </DatePickerContent>
    </DatePicker>
  );
}

function Confirm() {
  const [date, setDate] = React.useState<Date | null>(null);
  // Set after mount: the prerendered page can be days old.
  React.useEffect(() => setDate(inDays(30)), []);
  return (
    <DatePicker confirm value={date} onValueChange={setDate} locale="id-ID">
      <DatePickerTrigger className="max-w-xs" aria-label="Tanggal kedaluwarsa" />
      <DatePickerContent title="Ubah kedaluwarsa">
        <DatePickerCalendar min={new Date()} labels={{ previousMonth: "Bulan sebelumnya", nextMonth: "Bulan berikutnya" }} />
        <DatePickerFooter applyLabel="Simpan" cancelLabel="Batal" />
      </DatePickerContent>
    </DatePicker>
  );
}

export default function DatePickerPage() {
  return (
    <DocPage
      usage={{ use: ["A date in a form", "A calendar that opens as a bottom sheet on phones"], avoid: ["Showing a calendar on a page: use Calendar", "Birth dates far in the past: use an Input people can type in"] }}
      accessibility={["The field is read with its label and the chosen date, and the calendar takes the title or the field's label as its name.", "The date is picked in the calendar, also from the keyboard; it cannot be typed.", "Focus returns to the field when the calendar closes.", "Days are 44px to tap on phones."]}
      title="Date Picker"
      description="A date field that opens a Calendar: a bottom sheet on phones, a glass panel under the field from 768px up."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<Field>
  <FieldLabel htmlFor="expiry">Expiry date</FieldLabel>
  <DatePicker value={date} onValueChange={setDate}>
    <DatePickerTrigger id="expiry" placeholder="Pick a date" />
    <DatePickerContent title="Expiry date">
      <DatePickerCalendar min={new Date()} />
    </DatePickerContent>
  </DatePicker>
</Field>`}
        >
          <Simple />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Where it opens"
        description="From 768px up the calendar opens under the field. When it does not fit there and there is more room above, it opens above the field instead. It never moves to the side of the field, so inside a modal it stays in line with the field; when neither above nor below has room, it takes the larger one and scrolls inside. On phones it is a bottom sheet."
      >
        <CodeBlock>{`// The default, from PopoverContent. Pass your own to change it.
<DatePickerContent collisionAvoidance={{ side: "flip", align: "shift", fallbackAxisSide: "none" }}>`}</CodeBlock>
      </DocSection>

      <DocSection
        title="Quick picks"
        description="Optional. Put DatePickerPresets under the field, where people see them without opening the calendar and a tap saves at once, or inside the panel. Pick one place, not both. date={null} clears the date."
      >
        <ComponentPreview
          code={`<DatePicker value={date} onValueChange={setDate}>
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
</DatePicker>`}
        >
          <PresetsUnderField />
        </ComponentPreview>
        <ComponentPreview
          code={`<DatePickerContent title="Expiry date">
  <DatePickerPresets aria-label="Quick picks">
    <DatePickerPreset date={inDays(30)}>30 days</DatePickerPreset>
    <DatePickerPreset date={inDays(90)}>3 months</DatePickerPreset>
  </DatePickerPresets>
  <DatePickerCalendar min={inDays(1)} />
</DatePickerContent>`}
        >
          <PresetsInPanel />
        </ComponentPreview>
      </DocSection>

      <DocSection title="Apply and cancel">
        <ComponentPreview
          code={`<DatePicker confirm value={date} onValueChange={setDate} locale="id-ID">
  <DatePickerTrigger />
  <DatePickerContent title="Ubah kedaluwarsa">
    <DatePickerCalendar
      min={new Date()}
      labels={{ previousMonth: "Bulan sebelumnya", nextMonth: "Bulan berikutnya" }}
    />
    <DatePickerFooter applyLabel="Simpan" cancelLabel="Batal" />
  </DatePickerContent>
</DatePicker>`}
        >
          <Confirm />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="In a form"
        description="The Field's label, hint, error, invalid and disabled state reach the trigger. name sends the date as YYYY-MM-DD, required stops the form until a date is picked, and a disabled picker sends nothing."
      >
        <ComponentPreview
          code={`<Field invalid={!date}>
  <FieldLabel required>Expiry date</FieldLabel>
  <DatePicker name="expiry" required value={date} onValueChange={setDate}>
    <DatePickerTrigger placeholder="Pick a date" />
    <DatePickerContent title="Expiry date">
      <DatePickerCalendar />
    </DatePickerContent>
  </DatePicker>
  {!date && <FieldError>Pick the day the code stops working</FieldError>}
</Field>

<Field disabled>...</Field>`}
        >
          <InForm />
        </ComponentPreview>
      </DocSection>

      <InstallSection name="date-picker" />

      <DocSection title="Usage">
        <CodeBlock>{`import { DatePicker, DatePickerTrigger, DatePickerContent, DatePickerCalendar } from "@/components/glass-orbit/date-picker"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "DatePickerTrigger shape", type: '"rounded" | "pill"', description: "corner shape of the field" },
          { name: "DatePicker value / defaultValue / onValueChange", type: "Date | null", description: "the saved day" },
          { name: "DatePicker confirm", type: "boolean", description: "picking only marks the day; DatePickerFooter's Apply saves it" },
          { name: "DatePicker locale / formatOptions", type: "string / Intl.DateTimeFormatOptions", description: "how names and the trigger text read" },
          { name: "DatePicker name", type: "string", description: "adds a hidden input with YYYY-MM-DD for forms; not sent while disabled" },
          { name: "DatePicker required", type: "boolean", description: "a form can't be sent until a date is picked" },
          { name: "DatePicker disabled", type: "boolean", description: "turns the trigger and quick picks off; a disabled Field does the same" },
          { name: "DatePickerTrigger placeholder / variant / size", type: "ReactNode / glass | solid / sm | default | lg", description: "same heights as Input" },
          { name: "DatePickerContent title / layout", type: 'ReactNode / "responsive" | "popover" | "sheet"', description: "sheet heading on phones, and the name of the calendar panel for screen readers" },
          { name: "DatePickerContent collisionAvoidance", type: "Base UI Positioner prop", description: "default: under the field, above when it fits better, never to the side" },
          { name: "DatePickerCalendar", type: "Calendar props", description: "min, max, disabled, weekStartsOn, labels" },
          { name: "DatePickerPresets", type: "parts", description: "optional quick picks: inside DatePickerContent or under the trigger, not both" },
          { name: "DatePickerPreset date", type: "Date | null", description: "a quick-pick chip; null clears the date. Under the trigger it saves at once, also with confirm" },
          { name: "DatePickerFooter applyLabel / cancelLabel", type: "ReactNode", description: "default Apply / Cancel" },
        ]}
      />
    </DocPage>
  );
}
