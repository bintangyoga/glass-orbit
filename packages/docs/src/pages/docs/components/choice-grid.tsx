import { useState } from "react";
import { Laptop, Megaphone, Car, Utensils, Users, Ellipsis } from "lucide-react";
import { ChoiceGrid, ChoiceGridItem } from "@registry/choice-grid";
import { Field, FieldError, FieldLabel } from "@registry/field";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const OPTIONS = [
  { value: "software", icon: <Laptop />, title: "Software", example: "e.g. Canva, Google Workspace" },
  { value: "ads", icon: <Megaphone />, title: "Ads", example: "e.g. Instagram ads, printed flyers" },
  { value: "transport", icon: <Car />, title: "Transport", example: "e.g. fuel, parking, taxi" },
  { value: "meals", icon: <Utensils />, title: "Meals", example: "e.g. a meeting with a client" },
  { value: "freelance", icon: <Users />, title: "Freelancers", example: "e.g. a designer, video editing" },
  { value: "other", icon: <Ellipsis />, title: "Other", example: "anything that fits nowhere else" },
];

export default function ChoiceGridPage() {
  const [value, setValue] = useState("ads");
  const [empty, setEmpty] = useState<string | null>(null);

  return (
    <DocPage
      usage={{
        use: ["Choosing one of four to nine options that need an explanation, such as a category", "When an example under the name helps people choose"],
        avoid: ["Plain options with only a label: use Radio Group", "Many options: use Select or Combobox"],
      }}
      accessibility={[
        "It is a radio group: arrow keys move between cards, and the whole card is the tap target.",
        "Give the group a name with `label`, or with a FieldLabel in a Field. Each card is named by its title. The chosen card has a check mark as well as a border.",
        "Invalid sets aria-invalid on the group; show the message next to it.",
      ]}
      title="Choice Grid"
      description="Pick one option from cards with an icon, a title and a short example. Two columns on phones, three from 768px. Built on Base UI Radio Group."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<ChoiceGrid label="What is it for?" value={value} onValueChange={setValue}>
  <ChoiceGridItem value="software" icon={<Laptop />} description="e.g. Canva, Google Workspace">
    Software
  </ChoiceGridItem>
  <ChoiceGridItem value="ads" icon={<Megaphone />} description="e.g. Instagram ads, printed flyers">
    Ads
  </ChoiceGridItem>
  …
</ChoiceGrid>`}
        >
          <ChoiceGrid label="What is it for?" value={value} onValueChange={(v) => setValue(String(v))} className="w-full">
            {OPTIONS.map((o) => (
              <ChoiceGridItem key={o.value} value={o.value} icon={o.icon} description={o.example}>
                {o.title}
              </ChoiceGridItem>
            ))}
          </ChoiceGrid>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          Make the window narrower than 768px: the grid goes to two columns. Use the arrow keys to move the choice.
        </p>
      </DocSection>

      <DocSection title="In a Field">
        <ComponentPreview
          code={`<Field invalid>
  <FieldLabel>What is it for?</FieldLabel>
  <ChoiceGrid>
    <ChoiceGridItem value="software" icon={<Laptop />} description="e.g. Canva, Google Workspace">
      Software
    </ChoiceGridItem>
    …
  </ChoiceGrid>
  <FieldError>Choose one.</FieldError>
</Field>`}
        >
          <Field invalid className="w-full">
            <FieldLabel>What is it for?</FieldLabel>
            <ChoiceGrid columns={2}>
              {OPTIONS.slice(0, 4).map((o) => (
                <ChoiceGridItem key={o.value} value={o.value} icon={o.icon} description={o.example}>
                  {o.title}
                </ChoiceGridItem>
              ))}
            </ChoiceGrid>
            <FieldError>Choose one.</FieldError>
          </Field>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Invalid and disabled">
        <ComponentPreview
          code={`<ChoiceGrid label="What is it for?" invalid value={value} onValueChange={setValue}>…</ChoiceGrid>
<ChoiceGrid label="What is it for?" disabled defaultValue="ads">…</ChoiceGrid>`}
        >
          <div className="grid w-full gap-6">
            <div className="grid gap-2">
              <p role="alert" className="text-sm text-[var(--orbit-destructive)]">Choose one</p>
              <ChoiceGrid label="What is it for?" invalid value={empty} onValueChange={(v) => setEmpty(String(v))} columns={2}>
                {OPTIONS.slice(0, 4).map((o) => (
                  <ChoiceGridItem key={o.value} value={o.value} icon={o.icon} description={o.example}>
                    {o.title}
                  </ChoiceGridItem>
                ))}
              </ChoiceGrid>
            </div>
            <ChoiceGrid label="Locked choice" disabled defaultValue="ads" columns={2}>
              {OPTIONS.slice(0, 4).map((o) => (
                <ChoiceGridItem key={o.value} value={o.value} icon={o.icon} description={o.example}>
                  {o.title}
                </ChoiceGridItem>
              ))}
            </ChoiceGrid>
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Glass off">
        <ComponentPreview code={`<ChoiceGrid glass={false} …>…</ChoiceGrid>`}>
          <ChoiceGrid label="What is it for?" glass={false} defaultValue="software" columns={2} className="w-full">
            {OPTIONS.slice(0, 4).map((o) => (
              <ChoiceGridItem key={o.value} value={o.value} icon={o.icon} description={o.example}>
                {o.title}
              </ChoiceGridItem>
            ))}
          </ChoiceGrid>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="choice-grid" />

      <DocSection title="Usage">
        <CodeBlock>{`import { ChoiceGrid, ChoiceGridItem } from "@/components/glass-orbit/choice-grid"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "label", type: "string", description: "name for screen readers when there is no visible legend" },
          { name: "value / defaultValue", type: "string", description: "the chosen option" },
          { name: "onValueChange", type: "(value) => void", description: "called with the new value" },
          { name: "columns", type: "2 | 3 | 4", description: "columns from 768px up; phones always get two; default 3" },
          { name: "invalid", type: "boolean", description: "red border on the cards and aria-invalid on the group" },
          { name: "glass", type: "boolean", description: "false gives opaque cards" },
          { name: "name, disabled, readOnly, required", type: "from Base UI", description: "work as on Radio Group" },
          { name: "ChoiceGridItem value", type: "string", description: "the value this card stands for" },
          { name: "ChoiceGridItem icon", type: "ReactNode", description: "small icon before the title" },
          { name: "ChoiceGridItem description", type: "ReactNode", description: "a short example under the title, cut after two lines" },
        ]}
      />
    </DocPage>
  );
}
