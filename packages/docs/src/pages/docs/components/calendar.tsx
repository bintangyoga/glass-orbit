import * as React from "react";
import { Calendar } from "@registry/calendar";
import { Card } from "@registry/card";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

function Demo({ locale }: { locale?: string }) {
  const [date, setDate] = React.useState<Date | null>(null);
  const [today] = React.useState(() => new Date());
  return (
    <Card className="w-full max-w-sm p-3">
      <Calendar value={date} onValueChange={setDate} min={today} locale={locale} />
    </Card>
  );
}

export default function CalendarPage() {
  return (
    <DocPage
      usage={{ use: ["Picking a date or a range on a page", "The base for Date Picker"], avoid: ["A date in a form field: use Date Picker", "Free text dates: use Input"] }}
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

      <DocSection title="Another language">
        <ComponentPreview code={`<Calendar locale="id-ID" weekStartsOn={1} />`}>
          <Demo locale="id-ID" />
        </ComponentPreview>
      </DocSection>

      <InstallSection name="calendar" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Calendar } from "@/components/glass-orbit/calendar"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "value / defaultValue / onValueChange", type: "Date | null", description: "the picked day" },
          { name: "month / defaultMonth / onMonthChange", type: "Date", description: "the month on screen" },
          { name: "min / max", type: "Date", description: "earliest and latest day that can be picked" },
          { name: "disabled", type: "(date) => boolean", description: "turn off single days, e.g. weekends" },
          { name: "locale", type: "string", description: 'BCP 47 tag, e.g. "id-ID"; default the browser\'s' },
          { name: "weekStartsOn", type: "0 – 6", description: "default 1 (Monday)" },
          { name: "Keyboard", type: "arrows, PageUp/PageDown, Home/End, Enter", description: "Shift+PageUp/PageDown moves a year" },
        ]}
      />
    </DocPage>
  );
}
