import * as React from "react";
import { Calendar, type CalendarProps } from "@registry/calendar";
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

export default function CalendarPage() {
  return (
    <DocPage
      usage={{ use: ["Picking one day on a page", "The base for Date Picker"], avoid: ["A date in a form field: use Date Picker", "Free text dates: use Input"] }}
      accessibility={["Arrow keys move by day and week; Page Up and Down change the month.", "Each day is a button with a full date label.", "Days are 44px to tap on phones."]}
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

      <InstallSection name="calendar" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Calendar } from "@/components/glass-orbit/calendar"`}</CodeBlock>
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
        ]}
      />
    </DocPage>
  );
}
