import * as React from "react";
import { Card } from "@registry/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@registry/field";
import {
  MonthGrid,
  MonthPicker,
  MonthPickerContent,
  MonthPickerFooter,
  MonthPickerGrid,
  MonthPickerTrigger,
} from "@registry/month-picker";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

/** The month `n` months before this one. */
function monthsAgo(n: number) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() - n, 1);
}

function Billing() {
  const [month, setMonth] = React.useState<Date | null>(null);
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Billing month</FieldLabel>
      <MonthPicker value={month} onValueChange={setMonth}>
        <MonthPickerTrigger placeholder="Pick a month" />
        <MonthPickerContent title="Billing month">
          <MonthPickerGrid min={monthsAgo(20)} max={new Date()} />
        </MonthPickerContent>
      </MonthPicker>
    </Field>
  );
}

function OnAPage() {
  const [month, setMonth] = React.useState<Date | null>(null);
  return (
    <Card className="w-full max-w-md p-4">
      <MonthGrid value={month} onValueChange={setMonth} />
    </Card>
  );
}

function Confirm() {
  const [month, setMonth] = React.useState<Date | null>(null);
  return (
    <MonthPicker confirm value={month} onValueChange={setMonth} locale="id-ID">
      <MonthPickerTrigger className="max-w-xs" aria-label="Bulan tagihan" placeholder="Pilih bulan" />
      <MonthPickerContent title="Bulan tagihan" closeLabel="Tutup">
        <MonthPickerGrid labels={{ previousYear: "Tahun sebelumnya", nextYear: "Tahun berikutnya" }} />
        <MonthPickerFooter applyLabel="Simpan" cancelLabel="Batal" />
      </MonthPickerContent>
    </MonthPicker>
  );
}

function InForm() {
  const [month, setMonth] = React.useState<Date | null>(null);
  return (
    <FieldGroup className="w-full max-w-xs">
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
      <Field disabled>
        <FieldLabel>First invoice</FieldLabel>
        <MonthPicker name="first">
          <MonthPickerTrigger placeholder="Set by your plan" />
          <MonthPickerContent title="First invoice">
            <MonthPickerGrid />
          </MonthPickerContent>
        </MonthPicker>
      </Field>
    </FieldGroup>
  );
}

export default function MonthPickerPage() {
  return (
    <DocPage
      usage={{
        use: ["A billing or reporting month", "Any date where the day does not matter"],
        avoid: ["A date with a day: use Date Picker", "Several months or a period: use Date Range Picker"],
      }}
      accessibility={[
        "Left and right move a month, up and down a row, Page Up and Down a year, Home and End to January or December; Enter or Space picks.",
        "Each month is read with its full name and year, and the current month is marked.",
        "The year is read out politely when it changes.",
        "The field is read with its label and the chosen month, and focus returns to it when the panel closes.",
        "On phones months are 52px tall and the year buttons 44px.",
      ]}
      title="Month Picker"
      description="A field for a month and year: a bottom sheet on phones, a panel under the field from 768px up. MonthGrid is the same grid for on a page."
    >
      <DocSection title="Default" description="Pressing a month saves it and closes. The year buttons only change what is shown.">
        <ComponentPreview
          code={`const [month, setMonth] = React.useState<Date | null>(null);

/** The month \`n\` months before this one. */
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
</Field>`}
        >
          <Billing />
        </ComponentPreview>
      </DocSection>

      <DocSection title="On a page" description="MonthGrid alone draws no surface and fills the width it gets, so put it in a Card.">
        <ComponentPreview
          code={`<Card className="p-4">
  <MonthGrid value={month} onValueChange={setMonth} />
</Card>`}
        >
          <OnAPage />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Apply and cancel"
        description="With confirm, a press only marks the month and Apply saves it. This one is in Indonesian: locale translates the months, labels the names of the year buttons."
      >
        <ComponentPreview
          code={`<MonthPicker confirm value={month} onValueChange={setMonth} locale="id-ID">
  <MonthPickerTrigger aria-label="Bulan tagihan" placeholder="Pilih bulan" />
  <MonthPickerContent title="Bulan tagihan" closeLabel="Tutup">
    <MonthPickerGrid labels={{ previousYear: "Tahun sebelumnya", nextYear: "Tahun berikutnya" }} />
    <MonthPickerFooter applyLabel="Simpan" cancelLabel="Batal" />
  </MonthPickerContent>
</MonthPicker>`}
        >
          <Confirm />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="In a form"
        description="The Field's label, hint, error, invalid and disabled state reach the field. name sends the month as YYYY-MM, required stops the form until a month is picked, and a disabled picker sends nothing."
      >
        <ComponentPreview
          code={`<Field invalid={!month}>
  <FieldLabel required>Report month</FieldLabel>
  <MonthPicker name="report" required value={month} onValueChange={setMonth}>
    <MonthPickerTrigger placeholder="Pick a month" />
    <MonthPickerContent title="Report month">
      <MonthPickerGrid max={new Date()} />
    </MonthPickerContent>
  </MonthPicker>
  {!month && <FieldError>Pick the month to report on</FieldError>}
</Field>

<Field disabled>...</Field>`}
        >
          <InForm />
        </ComponentPreview>
      </DocSection>

      <InstallSection name="month-picker" />

      <DocSection title="Usage">
        <CodeBlock>{`import { MonthPicker, MonthPickerTrigger, MonthPickerContent, MonthPickerGrid, MonthGrid } from "@/components/glass-orbit/month-picker"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "MonthPicker value / defaultValue / onValueChange", type: "Date | null", description: "the saved month, as its 1st day" },
          { name: "MonthPicker confirm", type: "boolean", description: "a press only marks the month; MonthPickerFooter's Apply saves it" },
          { name: "MonthPicker locale / formatOptions", type: "string / Intl.DateTimeFormatOptions", description: "how names and the field read; default e.g. October 2026" },
          { name: "MonthPicker name", type: "string", description: "adds a hidden input with YYYY-MM for forms; not sent while disabled" },
          { name: "MonthPicker required / disabled", type: "boolean", description: "a form can't be sent without a month / turns the field off, as a disabled Field does" },
          { name: "MonthPicker glass", type: "boolean", description: "false gives a solid field and panel; default true" },
          { name: "MonthPickerTrigger placeholder / variant / size / shape", type: "as in DatePickerTrigger", description: 'size="sm" shortens the month, e.g. Oct 2026' },
          { name: "MonthPickerContent title / layout", type: 'ReactNode / "responsive" | "popover" | "sheet"', description: "sheet heading on phones, and the name of the panel for screen readers" },
          { name: "MonthPickerFooter applyLabel / cancelLabel", type: "ReactNode", description: "default Apply / Cancel" },
          { name: "MonthPickerGrid", type: "MonthGrid props", description: "min, max, disabled, columns, year, labels" },
          { name: "MonthGrid value / defaultValue / onValueChange", type: "Date | null", description: "the picked month; the grid moves to its year when it changes" },
          { name: "MonthGrid year / defaultYear / onYearChange", type: "number", description: "the year on screen" },
          { name: "MonthGrid min / max", type: "Date", description: "the first and last month that can be picked" },
          { name: "MonthGrid disabled", type: "(month) => boolean", description: "turn off single months" },
          { name: "MonthGrid columns", type: "3 | 4", description: "months in a row; default 3 on phones, 4 from 768px up" },
          { name: "MonthGrid labels", type: "{ previousYear, nextYear }", description: "screen reader names of the year buttons, default English" },
        ]}
      />
    </DocPage>
  );
}
