import * as React from "react";
import {
  DateRangePicker,
  DateRangePickerCalendar,
  DateRangePickerContent,
  DateRangePickerFooter,
  DateRangePickerPreset,
  DateRangePickerPresets,
  DateRangePickerTrigger,
  type DateRange,
} from "@registry/date-range-picker";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@registry/field";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const EMPTY: DateRange = { from: null, to: null };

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

const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

function Report() {
  const [range, setRange] = React.useState(EMPTY);
  return (
    <Field className="w-full max-w-xs">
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
  );
}

function Limits() {
  const [range, setRange] = React.useState(EMPTY);
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Rental</FieldLabel>
      <DateRangePicker value={range} onValueChange={setRange}>
        <DateRangePickerTrigger placeholder="Pick 2 to 5 days" />
        <DateRangePickerContent title="Rental">
          <DateRangePickerCalendar min={new Date()} disabled={isWeekend} minDays={2} maxDays={5} />
          <DateRangePickerFooter />
        </DateRangePickerContent>
      </DateRangePicker>
      <FieldDescription>Weekdays only, 2 to 5 days</FieldDescription>
    </Field>
  );
}

function InForm() {
  const [range, setRange] = React.useState(EMPTY);
  return (
    <FieldGroup className="w-full max-w-xs">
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
      <Field disabled>
        <FieldLabel>Contract</FieldLabel>
        <DateRangePicker name="contract">
          <DateRangePickerTrigger placeholder="Set by your plan" />
          <DateRangePickerContent title="Contract">
            <DateRangePickerCalendar />
            <DateRangePickerFooter />
          </DateRangePickerContent>
        </DateRangePicker>
      </Field>
    </FieldGroup>
  );
}

function Indonesian() {
  const [range, setRange] = React.useState(EMPTY);
  return (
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
      <DateRangePickerTrigger className="max-w-xs" aria-label="Periode laporan" placeholder="Pilih periode" />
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
  );
}

export default function DateRangePickerPage() {
  return (
    <DocPage
      usage={{
        use: ["A period in a report or filter", "A stay, a rental or leave, with days that are taken"],
        avoid: ["One date: use Date Picker", "A whole month: use Month Picker", "A calendar that stays on the page: use RangeCalendar from Calendar"],
      }}
      accessibility={[
        "Arrow keys move by day and week, also from one month into the next; Page Up and Down move a month, with Shift a year; Home and End go to the start or end of the week; Enter or Space picks.",
        "The first and last day say start or end of range after their date, and the days between are marked as selected.",
        "The range in words is read out politely whenever it changes.",
        "The field is read with its label and the chosen range, and focus returns to it when the panel closes.",
        "Days and quick picks are 44px to tap on phones.",
      ]}
      title="Date Range Picker"
      description="A field for a period: a bottom sheet with one month on phones, and a panel with quick picks and two months from 768px up. Nothing is saved until Apply."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`const [range, setRange] = React.useState<DateRange>({ from: null, to: null });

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
</Field>`}
        >
          <Report />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Picking"
        description="The first press sets the start, the second the end, and a third begins a new range. A press before the start moves the start, and pressing the same day twice gives a range of one day. A quick pick fills in both ends and moves the calendar to them. Apply saves the range; it is off until both ends are set. Cancel, Escape, the X or a press outside puts the old range back."
      >
        <CodeBlock>{`// onValueChange runs on Apply only, with both ends set.
<DateRangePicker value={range} onValueChange={({ from, to }) => load(from, to)}>`}</CodeBlock>
      </DocSection>

      <DocSection
        title="Limits"
        description="They go on DateRangePickerCalendar. A range can't cross a disabled day: once the start is picked, every day after the next disabled one is off. minDays and maxDays limit the length. A quick pick that breaks a limit is off too, so end a “this month” quick pick today when max is today."
      >
        <ComponentPreview
          code={`<DateRangePicker value={range} onValueChange={setRange}>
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
</DateRangePicker>`}
        >
          <Limits />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="In a form"
        description="The Field's label, hint, error, invalid and disabled state reach the field. name posts two hidden inputs with YYYY-MM-DD: name.from and name.to, so leave.from and leave.to here. required stops the form until a range is picked, and a disabled picker sends nothing."
      >
        <ComponentPreview
          code={`<Field invalid={!range.to}>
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

<Field disabled>...</Field>`}
        >
          <InForm />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Another language"
        description="locale translates the dates and the month and day names. The other words come from labels."
      >
        <ComponentPreview
          code={`<DateRangePicker
  value={range}
  onValueChange={setRange}
  locale="id-ID"
  labels={{
    pickStart: "Pilih tanggal mulai",
    pickEnd: (start) => \`\${start} – pilih tanggal akhir\`,
    days: (count) => \`\${count} hari\`,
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
</DateRangePicker>`}
        >
          <Indonesian />
        </ComponentPreview>
      </DocSection>

      <InstallSection name="date-range-picker" />

      <DocSection title="Usage">
        <CodeBlock>{`import {
  DateRangePicker,
  DateRangePickerTrigger,
  DateRangePickerContent,
  DateRangePickerPresets,
  DateRangePickerPreset,
  DateRangePickerCalendar,
  DateRangePickerFooter,
  type DateRange,
} from "@/components/glass-orbit/date-range-picker"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "DateRangePicker value / defaultValue / onValueChange", type: "{ from: Date | null; to: Date | null }", description: "the saved range; onValueChange runs on Apply" },
          { name: "DateRangePicker locale / formatOptions", type: "string / Intl.DateTimeFormatOptions", description: "how names and the range read, e.g. 18 Nov – 9 Dec 2026" },
          { name: "DateRangePicker name", type: "string", description: "adds two hidden inputs with YYYY-MM-DD, name.from and name.to; not sent while disabled" },
          { name: "DateRangePicker required / disabled", type: "boolean", description: "a form can't be sent without a range / turns the field off, as a disabled Field does" },
          { name: "DateRangePicker labels", type: "{ pickStart, pickEnd(start), days(count) }", description: "the words around the range, default English" },
          { name: "DateRangePicker glass", type: "boolean", description: "false gives a solid field and panel; default true" },
          { name: "DateRangePicker open / defaultOpen / onOpenChange", type: "boolean", description: "each opening starts from the saved range" },
          { name: "DateRangePickerTrigger placeholder / variant / size / shape", type: "as in DatePickerTrigger", description: "while the panel is open the field follows the range being picked" },
          { name: "DateRangePickerContent title / layout", type: 'ReactNode / "responsive" | "popover" | "sheet"', description: "sheet heading on phones, and the name of the panel for screen readers" },
          { name: "DateRangePickerPreset range", type: "DateRange", description: "a quick pick: chips on phones, a list left of the calendar from 768px up" },
          { name: "DateRangePickerCalendar min / max / disabled", type: "Date / Date / (date) => boolean", description: "days that can't be picked; a range can't cross them" },
          { name: "DateRangePickerCalendar minDays / maxDays", type: "number", description: "shortest and longest range in days" },
          { name: "DateRangePickerCalendar numberOfMonths", type: "number", description: "default 1 on phones and in a sheet, 2 from 768px up" },
          { name: "DateRangePickerCalendar weekStartsOn / labels", type: "0 – 6 / RangeCalendar labels", description: "first day of the week, default 1 (Monday), and words for screen readers" },
          { name: "DateRangePickerFooter applyLabel / cancelLabel", type: "ReactNode", description: "default Apply / Cancel; Cancel shows from 768px up. Or put DateRangePickerApply and DateRangePickerCancel inside" },
        ]}
      />
    </DocPage>
  );
}
