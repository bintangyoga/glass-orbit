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
import { Field, FieldLabel } from "@registry/field";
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
          <DatePickerPresets>
            <DatePickerPreset date={inDays(30)}>+30 days</DatePickerPreset>
            <DatePickerPreset date={inDays(90)}>+90 days</DatePickerPreset>
            <DatePickerPreset date={inDays(365)}>+1 year</DatePickerPreset>
          </DatePickerPresets>
          <DatePickerCalendar min={new Date()} />
        </DatePickerContent>
      </DatePicker>
    </Field>
  );
}

function Confirm() {
  const [date, setDate] = React.useState<Date | null>(inDays(30));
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
      <DatePickerPresets>
        <DatePickerPreset date={inDays(30)}>+30 days</DatePickerPreset>
        <DatePickerPreset date={inDays(90)}>+90 days</DatePickerPreset>
      </DatePickerPresets>
      <DatePickerCalendar min={new Date()} />
    </DatePickerContent>
  </DatePicker>
</Field>`}
        >
          <Simple />
        </ComponentPreview>
      </DocSection>

      <DocSection title="Apply and cancel">
        <ComponentPreview
          code={`<DatePicker confirm value={date} onValueChange={setDate} locale="id-ID">
  <DatePickerTrigger />
  <DatePickerContent title="Ubah kedaluwarsa">
    <DatePickerCalendar min={new Date()} />
    <DatePickerFooter applyLabel="Simpan" cancelLabel="Batal" />
  </DatePickerContent>
</DatePicker>`}
        >
          <Confirm />
        </ComponentPreview>
      </DocSection>

      <InstallSection name="date-picker" />

      <DocSection title="Usage">
        <CodeBlock>{`import { DatePicker, DatePickerTrigger, DatePickerContent, DatePickerCalendar } from "@/components/glass-orbit/date-picker"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "DatePicker value / defaultValue / onValueChange", type: "Date | null", description: "the saved day" },
          { name: "DatePicker confirm", type: "boolean", description: "picking only marks the day; DatePickerFooter's Apply saves it" },
          { name: "DatePicker locale / formatOptions", type: "string / Intl.DateTimeFormatOptions", description: "how names and the trigger text read" },
          { name: "DatePicker name", type: "string", description: "adds a hidden input with YYYY-MM-DD for forms" },
          { name: "DatePickerTrigger placeholder / variant / size", type: "ReactNode / glass | solid / sm | default | lg", description: "same heights as Input" },
          { name: "DatePickerContent title / layout", type: 'ReactNode / "responsive" | "popover" | "sheet"', description: "sheet heading on phones" },
          { name: "DatePickerCalendar", type: "Calendar props", description: "min, max, disabled, weekStartsOn, labels" },
          { name: "DatePickerPreset date", type: "Date", description: "a quick-pick chip" },
          { name: "DatePickerFooter applyLabel / cancelLabel", type: "ReactNode", description: "default Apply / Cancel" },
        ]}
      />
    </DocPage>
  );
}
