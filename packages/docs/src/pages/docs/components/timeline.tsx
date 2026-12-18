import { Truck } from "lucide-react";
import { Timeline, TimelineDescription, TimelineItem, TimelineTime, TimelineTitle } from "@registry/timeline";
import { Card, CardContent, CardHeader, CardTitle } from "@registry/card";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function TimelinePage() {
  return (
    <DocPage
      usage={{ use: ["Events in order: activity, history, status", "A vertical list with dates"], avoid: ["Tabular data: use Table", "Steps in a form: use a stepper"] }}
      accessibility={["It is an ordered list, so screen readers read the order.", "Each event has text; colour is not the only signal."]}
      title="Timeline"
      description="The history of one thing, step by step: an order, a premium code, a return. Done, current, upcoming and failed steps, told in words as well as colour."
    >
      <DocSection title="Order history">
        <ComponentPreview
          code={`<Timeline aria-label="Order history">
  <TimelineItem status="done">
    <TimelineTitle>Paid</TimelineTitle>
    <TimelineTime dateTime="2026-12-16T09:12">16 Dec, 09:12</TimelineTime>
  </TimelineItem>
  <TimelineItem status="done">
    <TimelineTitle>Packed</TimelineTitle>
    <TimelineTime dateTime="2026-12-16T13:40">16 Dec, 13:40</TimelineTime>
    <TimelineDescription>By Rina</TimelineDescription>
  </TimelineItem>
  <TimelineItem status="current" icon={<Truck />}>
    <TimelineTitle>Shipped</TimelineTitle>
    <TimelineDescription>JNE REG · JP1234567890</TimelineDescription>
  </TimelineItem>
  <TimelineItem status="upcoming">
    <TimelineTitle>Delivered</TimelineTitle>
  </TimelineItem>
</Timeline>`}
        >
          <Timeline aria-label="Order history" className="w-full max-w-sm">
            <TimelineItem status="done">
              <TimelineTitle>Paid</TimelineTitle>
              <TimelineTime dateTime="2026-12-16T09:12">16 Dec, 09:12</TimelineTime>
            </TimelineItem>
            <TimelineItem status="done">
              <TimelineTitle>Packed</TimelineTitle>
              <TimelineTime dateTime="2026-12-16T13:40">16 Dec, 13:40</TimelineTime>
              <TimelineDescription>By Rina</TimelineDescription>
            </TimelineItem>
            <TimelineItem status="current" icon={<Truck />}>
              <TimelineTitle>Shipped</TimelineTitle>
              <TimelineDescription>JNE REG · JP1234567890</TimelineDescription>
            </TimelineItem>
            <TimelineItem status="upcoming">
              <TimelineTitle>Delivered</TimelineTitle>
            </TimelineItem>
          </Timeline>
        </ComponentPreview>
      </DocSection>

      <DocSection title="A failed step, small in a card">
        <ComponentPreview
          code={`<Timeline size="sm" aria-label="Code history">
  <TimelineItem status="done">...</TimelineItem>
  <TimelineItem status="error">
    <TimelineTitle>Redeem failed</TimelineTitle>
    <TimelineDescription>The code was for another email.</TimelineDescription>
  </TimelineItem>
</Timeline>`}
        >
          <Card className="w-full max-w-sm">
            <CardHeader>
              <CardTitle>BT-7KQ2-M3XA</CardTitle>
            </CardHeader>
            <CardContent>
              <Timeline size="sm" aria-label="Code history">
                <TimelineItem status="done">
                  <TimelineTitle>Made</TimelineTitle>
                  <TimelineTime>12 Dec</TimelineTime>
                </TimelineItem>
                <TimelineItem status="done">
                  <TimelineTitle>Sent to dina@example.com</TimelineTitle>
                  <TimelineTime>12 Dec</TimelineTime>
                </TimelineItem>
                <TimelineItem status="error">
                  <TimelineTitle>Redeem failed</TimelineTitle>
                  <TimelineDescription>The code was for another email.</TimelineDescription>
                </TimelineItem>
              </Timeline>
            </CardContent>
          </Card>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Screen readers">
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          It is an ordered list. Each step starts with its status in words ("Done", "Current", "Upcoming", "Failed") and
          the current one has <code>aria-current="step"</code>. Change the words with <code>statusLabels</code>:
        </p>
        <CodeBlock>{`<Timeline statusLabels={{ done: "Selesai", current: "Sekarang", upcoming: "Berikutnya", error: "Gagal" }}>`}</CodeBlock>
      </DocSection>

      <InstallSection name="timeline" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Timeline, TimelineItem, TimelineTitle, TimelineTime, TimelineDescription } from "@/components/glass-orbit/timeline"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "Timeline size", type: '"sm" | "default"', description: "sm is tighter, for a card" },
          { name: "Timeline statusLabels", type: "Partial<Record<status, string>>", description: "words read for each status" },
          { name: "TimelineItem status", type: '"done" | "current" | "upcoming" | "error"', description: 'default "done"' },
          { name: "TimelineItem icon", type: "ReactNode", description: "your own mark in the dot" },
          { name: "TimelineTime dateTime", type: "string", description: "machine-readable time for the <time> element" },
        ]}
      />
    </DocPage>
  );
}
