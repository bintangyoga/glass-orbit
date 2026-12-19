import { Field, FieldLabel } from "@registry/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@registry/select";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const durations = [
  { value: "30", label: "1 month", hint: "30 days" },
  { value: "90", label: "3 months", hint: "90 days" },
  { value: "180", label: "6 months", hint: "180 days" },
  { value: "365", label: "1 year", hint: "365 days" },
];

export default function SelectPage() {
  return (
    <DocPage
      usage={{ use: ["Picking one value from a short, known list", "A list that becomes a bottom sheet on phones"], avoid: ["Long lists you need to search: use Combobox", "Two or three options: use Radio Group"] }}
      accessibility={["Arrow keys move through the options, Enter picks, Escape closes; typing jumps to a match.", "The trigger shows the chosen value and is labelled by its Field label.", "The list is a bottom sheet on phones with 44px options."]}
      title="Select"
      description="Pick one option. A sheet with big rows on phones, a glass list under the trigger from 768px up. Built on Base UI Select."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`const durations = [
  { value: "30", label: "1 month", hint: "30 days" },
  { value: "90", label: "3 months", hint: "90 days" },
];

<Field>
  <FieldLabel>Duration</FieldLabel>
  <Select items={durations} defaultValue="30">
    <SelectTrigger>
      <SelectValue placeholder="Pick a duration" />
    </SelectTrigger>
    <SelectContent title="Duration">
      {durations.map((d) => (
        <SelectItem key={d.value} value={d.value} description={d.hint}>
          {d.label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
</Field>`}
        >
          <Field className="w-full max-w-xs">
            <FieldLabel>Duration</FieldLabel>
            <Select items={durations} defaultValue="30">
              <SelectTrigger>
                <SelectValue placeholder="Pick a duration" />
              </SelectTrigger>
              <SelectContent title="Duration">
                {durations.map((d) => (
                  <SelectItem key={d.value} value={d.value} description={d.hint}>
                    {d.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Groups">
        <ComponentPreview
          code={`<SelectContent>
  <SelectGroup>
    <SelectLabel>Status</SelectLabel>
    <SelectItem value="active">Active</SelectItem>
    <SelectItem value="redeemed">Redeemed</SelectItem>
  </SelectGroup>
  <SelectSeparator />
  <SelectItem value="all">All codes</SelectItem>
</SelectContent>`}
        >
          <Select
            items={{ active: "Active", redeemed: "Redeemed", expired: "Expired", all: "All codes" }}
            defaultValue="all"
          >
            <SelectTrigger variant="solid" className="max-w-xs" aria-label="Status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent variant="solid" title="Status">
              <SelectGroup>
                <SelectLabel>Status</SelectLabel>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="redeemed">Redeemed</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
              </SelectGroup>
              <SelectSeparator />
              <SelectItem value="all">All codes</SelectItem>
            </SelectContent>
          </Select>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="select" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/glass-orbit/select"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "SelectTrigger shape", type: '"rounded" | "pill"', description: "round or fully round field; SelectContent shape does the same for the rows (the list stays rounded)" },
          { name: "Select", type: "Base UI Select.Root", description: "items, value, onValueChange, name, required, multiple…; pass items so the trigger shows labels" },
          { name: "SelectTrigger variant / size", type: '"glass" | "solid" / "sm" | "default" | "lg"', description: "same heights as Input" },
          { name: "SelectValue placeholder", type: "ReactNode", description: "shown while nothing is picked" },
          { name: "SelectContent title", type: "ReactNode", description: "heading of the sheet on phones" },
          { name: "SelectContent layout", type: '"responsive" | "popover" | "sheet"', description: "default responsive" },
          { name: "SelectItem description / leading", type: "ReactNode", description: "a quieter second line / an icon before the label" },
        ]}
      />
    </DocPage>
  );
}
