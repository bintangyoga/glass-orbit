import * as React from "react";
import { Calendar, RangeCalendar, type CalendarProps, type DateRange } from "@registry/calendar";
import { Card } from "@registry/card";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

function Demo({ locale, labels }: Pick<CalendarProps, "locale" | "labels">) {
  const [date, setDate] = React.useState<Date | null>(null);
  const [today] = React.useState(() => new Date());
  return (
    <Card className="w-full max-w-sm p-3">
      <Calendar value={date} onValueChange={setDate} min={today} locale={locale} labels={labels} />
    </Card>
  );
}

function RangeDemo() {
  const [range, setRange] = React.useState<DateRange>({ from: null, to: null });
  const [today] = React.useState(() => new Date());
  return (
    <Card className="w-full max-w-sm p-3">
      <RangeCalendar value={range} onValueChange={setRange} min={today} maxDays={14} />
    </Card>
  );
}

export default function CalendarPage() {
  return (
    <DocPage
      usage={{ use: ["Picking one day, or a period, on a page", "The base for Date Picker and Date Range Picker"], avoid: ["A date in a form field: use Date Picker", "A period in a form field: use Date Range Picker", "Free text dates: use Input"] }}
      accessibility={["Arrow keys move by day and week; Page Up and Down change the month.", "Each day is a button with a full date label.", "In RangeCalendar the first and last day also say start or end of range, and the days between are marked as selected.", "Days are 44px to tap on phones."]}
      title="Calendar"
      description="A month grid for picking one day, with full keyboard support and month names from the browser. No date library."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`const [date, setDate] = React.useState<Date | null>(null);

<Calendar value={date} onValueChange={setDate} min={new Date()} />`}
        >
          <Demo />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Another language"
        description="locale translates the month and day names. The names of the two month buttons, which only screen readers hear, come from labels."
      >
        <ComponentPreview
          code={`<Calendar
  locale="id-ID"
  weekStartsOn={1}
  labels={{ previousMonth: "Bulan sebelumnya", nextMonth: "Bulan berikutnya" }}
/>`}
        >
          <Demo locale="id-ID" labels={{ previousMonth: "Bulan sebelumnya", nextMonth: "Bulan berikutnya" }} />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="A period"
        description="RangeCalendar picks a start and an end. The first press sets the start, the second the end, and a third begins again; a press before the start moves the start. Until the end is picked, a lighter band shows the range up to the day under the pointer or with focus. A range can't cross a disabled day, and minDays and maxDays limit its length."
      >
        <ComponentPreview
          code={`const [range, setRange] = React.useState<DateRange>({ from: null, to: null });

<RangeCalendar value={range} onValueChange={setRange} min={new Date()} maxDays={14} />`}
        >
          <RangeDemo />
        </ComponentPreview>
      </DocSection>

      <InstallSection name="calendar" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Calendar, RangeCalendar, type DateRange } from "@/components/glass-orbit/calendar"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "value / defaultValue / onValueChange", type: "Date | null", description: "the picked day; the calendar moves to its month when it changes" },
          { name: "month / defaultMonth / onMonthChange", type: "Date", description: "the month on screen" },
          { name: "min / max", type: "Date", description: "earliest and latest day that can be picked" },
          { name: "disabled", type: "(date) => boolean", description: "turn off single days, e.g. weekends" },
          { name: "locale", type: "string", description: 'BCP 47 tag, e.g. "id-ID"; default the browser\'s' },
          { name: "weekStartsOn", type: "0 – 6", description: "default 1 (Monday)" },
          { name: "labels", type: "{ previousMonth, nextMonth }", description: "screen reader names of the month buttons, default English" },
          { name: "Keyboard", type: "arrows, PageUp/PageDown, Home/End, Enter", description: "Shift+PageUp/PageDown moves a year" },
          { name: "RangeCalendar value / defaultValue / onValueChange", type: "{ from: Date | null; to: Date | null }", description: "the picked range; to is null while only the start is picked" },
          { name: "RangeCalendar minDays / maxDays", type: "number", description: "shortest and longest range in days; one day counts as 1" },
          { name: "RangeCalendar numberOfMonths", type: "number", description: "months side by side from 768px up, below each other on phones; default 1" },
          { name: "RangeCalendar labels", type: "{ previousMonth, nextMonth, rangeStart, rangeEnd, rangeOneDay }", description: "words for screen readers, default English" },
          { name: "RangeCalendar min / max / disabled / month / locale / weekStartsOn", type: "as in Calendar", description: "a range can't cross a disabled day" },
        ]}
      />
    </DocPage>
  );
}
