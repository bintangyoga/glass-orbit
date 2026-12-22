import { useState } from "react";
import { Button } from "@registry/button";
import { Chip, ChipGroup, ChipList, RemovableChip } from "@registry/chip";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const FILTERS = ["Due this week", "Owner: Sam", "High priority"];

export default function ChipPage() {
  const [status, setStatus] = useState(["open", "progress"]);
  const [row, setRow] = useState(["open", "progress"]);
  const [filters, setFilters] = useState(FILTERS);

  return (
    <DocPage
      usage={{
        use: ["Filtering a list, with any number of filters on", "Showing which filters are applied, each with an X"],
        avoid: ["A label that does nothing: use Badge", "A setting with one choice: use Toggle Group", "Choosing from a long list: use Multi Select"],
      }}
      accessibility={[
        "Filter chips are a group of buttons that say pressed or not pressed. The count is read with the label: \"Open, 12\".",
        "Tab goes into the group, arrow keys move, Home and End jump, Space or Enter presses. A chip reached with the keyboard scrolls into view.",
        "The X of a removable chip is named after it: \"Remove Due this week\". After a removal the focus goes to the next chip.",
        "Chips are 36px tall on phones with a 44px touch area; on a removable chip the whole chip is the button.",
        "On is shown with a check mark, not only with colour. With reduced motion the mark is simply there.",
      ]}
      title="Chip"
      description="Small pills for filters: chips that turn on and off, and chips with an X for what is applied."
    >
      <DocSection title="Filter chips">
        <ComponentPreview
          code={`const [status, setStatus] = useState(["open", "progress"]);

<ChipGroup aria-label="Status" value={status} onValueChange={setStatus}>
  <Chip value="open" count={12}>Open</Chip>
  <Chip value="progress" count={5}>In progress</Chip>
  <Chip value="waiting" count={3}>Waiting</Chip>
  <Chip value="done" count={48}>Done</Chip>
  <Chip value="cancelled" count={2}>Cancelled</Chip>
</ChipGroup>`}
        >
          <ChipGroup aria-label="Status" value={status} onValueChange={setStatus} className="max-w-full">
            <Chip value="open" count={12}>
              Open
            </Chip>
            <Chip value="progress" count={5}>
              In progress
            </Chip>
            <Chip value="waiting" count={3}>
              Waiting
            </Chip>
            <Chip value="done" count={48}>
              Done
            </Chip>
            <Chip value="cancelled" count={2}>
              Cancelled
            </Chip>
          </ChipGroup>
        </ComponentPreview>
      </DocSection>

      <DocSection title="One row that scrolls">
        <ComponentPreview
          code={`<ChipGroup scroll aria-label="Status" value={status} onValueChange={setStatus}>
  <Chip value="open" count={12}>Open</Chip>
  <Chip value="progress" count={5}>In progress</Chip>
  <Chip value="waiting" count={3}>Waiting</Chip>
  <Chip value="done" count={48}>Done</Chip>
  <Chip value="cancelled" count={2}>Cancelled</Chip>
</ChipGroup>`}
        >
          <div className="w-full max-w-xs">
            <ChipGroup scroll aria-label="Status" value={row} onValueChange={setRow}>
              <Chip value="open" count={12}>
                Open
              </Chip>
              <Chip value="progress" count={5}>
                In progress
              </Chip>
              <Chip value="waiting" count={3}>
                Waiting
              </Chip>
              <Chip value="done" count={48}>
                Done
              </Chip>
              <Chip value="cancelled" count={2}>
                Cancelled
              </Chip>
            </ChipGroup>
          </div>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          On phones a group is one row by itself; from 768px up it wraps, unless you add <code>scroll</code>. Only a side
          that has more fades, with a mask, so it works on any background. To let the row run to the screen edge, give it
          the side padding of your page: <code>className="[--orbit-chip-bleed:1rem]"</code>.
        </p>
      </DocSection>

      <DocSection title="Removable chips">
        <ComponentPreview
          code={`const [filters, setFilters] = useState(["Due this week", "Owner: Sam", "High priority"]);

<ChipList aria-label="Applied filters">
  {filters.map((name) => (
    <RemovableChip
      key={name}
      label={name}
      onRemove={() => setFilters((all) => all.filter((item) => item !== name))}
    />
  ))}
  {filters.length > 0 && (
    <Button
      variant="ghost"
      size="sm"
      className="text-[color-mix(in_srgb,var(--orbit-primary)_65%,var(--orbit-foreground))]"
      onClick={() => setFilters([])}
    >
      Clear all
    </Button>
  )}
</ChipList>`}
        >
          <ChipList aria-label="Applied filters">
            {filters.map((name) => (
              <RemovableChip
                key={name}
                label={name}
                onRemove={() => setFilters((all) => all.filter((item) => item !== name))}
              />
            ))}
            {filters.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="text-[color-mix(in_srgb,var(--orbit-primary)_65%,var(--orbit-foreground))]"
                onClick={() => setFilters([])}
              >
                Clear all
              </Button>
            )}
            {filters.length === 0 && (
              <Button variant="outline" size="sm" onClick={() => setFilters(FILTERS)}>
                Bring them back
              </Button>
            )}
          </ChipList>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Shape and glass">
        <ComponentPreview
          code={`<ChipGroup shape="rounded" aria-label="Size" defaultValue={["m"]}>
  <Chip value="s">Small</Chip>
  <Chip value="m">Medium</Chip>
  <Chip value="l" disabled>Large</Chip>
</ChipGroup>

<ChipGroup glass={false} aria-label="Size" defaultValue={["m"]}>...</ChipGroup>`}
        >
          <div className="flex flex-col items-center gap-4">
            {([{ shape: "rounded" }, { glass: false }] as const).map((props, index) => (
              <ChipGroup key={index} {...props} aria-label="Size" defaultValue={["m"]}>
                <Chip value="s">Small</Chip>
                <Chip value="m">Medium</Chip>
                <Chip value="l" disabled>
                  Large
                </Chip>
              </ChipGroup>
            ))}
          </div>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="chip" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Chip, ChipGroup, ChipList, RemovableChip } from "@/components/glass-orbit/chip"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "ChipGroup value / defaultValue", type: "string[]", description: "the chips that are on" },
          { name: "ChipGroup onValueChange", type: "(value, details) => void", description: "called with the new list" },
          { name: "ChipGroup / ChipList scroll", type: "boolean", description: "one row that scrolls sideways. ChipGroup: on phones only by default, false always wraps. ChipList wraps by default" },
          { name: "ChipGroup shape", type: '"pill" | "rounded"', default: '"pill"', description: "shape of its chips" },
          { name: "ChipGroup / ChipList / RemovableChip glass", type: "boolean", default: "true", description: "false gives solid chips" },
          { name: "--orbit-chip-bleed", type: "CSS length", default: "0px", description: "lets a scrolling row run over the page's side padding" },
          { name: "Chip value", type: "string", description: "what the group's value holds; not an empty string" },
          { name: "Chip count", type: "ReactNode", description: "a number after the label" },
          { name: "Chip icon", type: "ReactNode", description: "before the label; the check mark takes its place while the chip is on" },
          { name: "Chip pressed / onPressedChange", type: "boolean / (pressed) => void", description: "for one chip outside a ChipGroup" },
          { name: "RemovableChip label", type: "ReactNode", description: "the words on the chip" },
          { name: "RemovableChip onRemove", type: "() => void", description: "take it out of your list here" },
          { name: "RemovableChip removeLabel", type: "string", description: 'name of the X for screen readers, default "Remove " and the label' },
          { name: "RemovableChip shape", type: '"pill" | "rounded"', default: '"pill"' },
          { name: "RemovableChip size", type: '"default" | "field"', default: '"default"', description: "field is the small one inside a field" },
        ]}
      />
    </DocPage>
  );
}
