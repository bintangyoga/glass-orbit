import { useState } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@registry/field";
import {
  MultiSelect,
  MultiSelectContent,
  MultiSelectEmpty,
  MultiSelectField,
  MultiSelectItem,
  MultiSelectList,
} from "@registry/multi-select";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const CATEGORIES = ["Kitchen", "Garden", "Lighting", "Bedroom", "Bathroom", "Storage", "Outdoor", "Office", "Kids"];
const MATERIALS = ["Oak", "Linen", "Stoneware", "Recycled glass", "Wool", "Rattan", "Brass"];

interface Person {
  id: string;
  name: string;
  email: string;
}

const PEOPLE: Person[] = [
  { id: "u1", name: "Sam Carter", email: "sam@example.com" },
  { id: "u2", name: "Dewi Lestari", email: "dewi@example.com" },
  { id: "u3", name: "Noor Haddad", email: "noor@example.com" },
  { id: "u4", name: "Alex Kim", email: "alex@example.com" },
];

export default function MultiSelectPage() {
  const [categories, setCategories] = useState(["Kitchen", "Garden", "Lighting", "Storage", "Outdoor", "Office"]);
  const [materials, setMaterials] = useState(["Oak", "Linen", "Stoneware", "Recycled glass", "Wool"]);
  const [people, setPeople] = useState<Person[]>([PEOPLE[0]]);
  const [rooms, setRooms] = useState(["Kitchen"]);

  return (
    <DocPage
      usage={{
        use: ["Choosing several from a list you can search: categories, people, rooms", "A form field that shows what is chosen"],
        avoid: ["One choice: use Combobox or Select", "Two to six short options: use Checkbox or Chip", "Words that are not in a list: use Tag Input"],
      }}
      accessibility={[
        "Down or Enter on the field opens the list. Typing filters it, arrow keys move, Enter picks and the list stays open, Escape closes.",
        "From 768px up, Left on the field goes to the chips, Left and Right move between them, and Backspace or Delete takes one off. \"Garden removed, 5 selected\" is read out.",
        "The chips and the button that opens the list sit side by side, never a button in a button. On phones the closed field is one button, and chips come off in the sheet.",
        "When the limit is reached, the other options turn off and the line that says why is read out.",
        "The sheet closes with a swipe down on its grab bar or title, with Done, the X or Escape.",
        "The sheet on phones does not put the focus in the search box after a tap, so the keyboard does not cover the list.",
      ]}
      title="Multi Select"
      description="Choose several from a list you can search. A sheet with chips, Clear all and Done on phones, a list under the field on desktop."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`const [categories, setCategories] = useState(["Kitchen", "Garden", ...]);

<Field>
  <FieldLabel>Categories</FieldLabel>
  <MultiSelect items={CATEGORIES} value={categories} onValueChange={setCategories}>
    <MultiSelectField placeholder="Choose categories" />
    <MultiSelectContent title="Categories" searchPlaceholder="Search categories">
      <MultiSelectEmpty>{(query) => \`No category matches “\${query}”.\`}</MultiSelectEmpty>
      <MultiSelectList>
        {(item: string) => <MultiSelectItem key={item} value={item}>{item}</MultiSelectItem>}
      </MultiSelectList>
    </MultiSelectContent>
  </MultiSelect>
</Field>`}
        >
          <Field className="w-full max-w-sm">
            <FieldLabel>Categories</FieldLabel>
            <MultiSelect items={CATEGORIES} value={categories} onValueChange={setCategories}>
              <MultiSelectField placeholder="Choose categories" />
              <MultiSelectContent title="Categories" searchPlaceholder="Search categories">
                <MultiSelectEmpty>{(query) => `No category matches “${query}”.`}</MultiSelectEmpty>
                <MultiSelectList>
                  {(item: string) => (
                    <MultiSelectItem key={item} value={item}>
                      {item}
                    </MultiSelectItem>
                  )}
                </MultiSelectList>
              </MultiSelectContent>
            </MultiSelect>
          </Field>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          The field stays one line and shows how many more there are. On phones every tap in the sheet counts right away;
          Done, the X and Escape only close it.
        </p>
      </DocSection>

      <DocSection title="A field that grows">
        <ComponentPreview
          code={`<MultiSelect items={MATERIALS} value={materials} onValueChange={setMaterials}>
  <MultiSelectField overflow="wrap" placeholder="Choose materials" />
  ...
</MultiSelect>`}
        >
          <Field className="w-full max-w-sm">
            <FieldLabel>Materials</FieldLabel>
            <MultiSelect items={MATERIALS} value={materials} onValueChange={setMaterials}>
              <MultiSelectField overflow="wrap" placeholder="Choose materials" />
              <MultiSelectContent title="Materials" searchPlaceholder="Search materials">
                <MultiSelectEmpty>{(query) => `No material matches “${query}”.`}</MultiSelectEmpty>
                <MultiSelectList>
                  {(item: string) => (
                    <MultiSelectItem key={item} value={item}>
                      {item}
                    </MultiSelectItem>
                  )}
                </MultiSelectList>
              </MultiSelectContent>
            </MultiSelect>
          </Field>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Objects and a limit">
        <ComponentPreview
          code={`<MultiSelect
  items={PEOPLE}
  value={people}
  onValueChange={setPeople}
  itemToStringLabel={(p) => p.name}
  itemToKeywords={(p) => p.email}
  isItemEqualToValue={(a, b) => a.id === b.id}
  max={3}
>
  <MultiSelectField placeholder="Choose people" />
  <MultiSelectContent title="Reviewers" searchPlaceholder="Search name or e-mail">
    <MultiSelectEmpty>Nobody matches.</MultiSelectEmpty>
    <MultiSelectList>
      {(p: Person) => (
        <MultiSelectItem key={p.id} value={p} description={p.email}>{p.name}</MultiSelectItem>
      )}
    </MultiSelectList>
  </MultiSelectContent>
</MultiSelect>`}
        >
          <Field className="w-full max-w-sm">
            <FieldLabel>Reviewers</FieldLabel>
            <MultiSelect
              items={PEOPLE}
              value={people}
              onValueChange={setPeople}
              itemToStringLabel={(p) => p.name}
              itemToKeywords={(p) => p.email}
              isItemEqualToValue={(a, b) => a.id === b.id}
              max={3}
            >
              <MultiSelectField placeholder="Choose people" />
              <MultiSelectContent title="Reviewers" searchPlaceholder="Search name or e-mail">
                <MultiSelectEmpty>Nobody matches.</MultiSelectEmpty>
                <MultiSelectList>
                  {(p: Person) => (
                    <MultiSelectItem key={p.id} value={p} description={p.email}>
                      {p.name}
                    </MultiSelectItem>
                  )}
                </MultiSelectList>
              </MultiSelectContent>
            </MultiSelect>
            <FieldDescription>Up to 3 people.</FieldDescription>
          </Field>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Invalid and disabled">
        <ComponentPreview
          code={`<Field invalid={rooms.length < 2}>
  <FieldLabel>Rooms</FieldLabel>
  <MultiSelect items={CATEGORIES} value={rooms} onValueChange={setRooms}>...</MultiSelect>
  {rooms.length < 2 && <FieldError>Choose at least 2 rooms.</FieldError>}
</Field>

<Field disabled>
  <FieldLabel>Rooms</FieldLabel>
  <MultiSelect items={CATEGORIES} defaultValue={["Kitchen", "Garden"]}>...</MultiSelect>
</Field>`}
        >
          <div className="grid w-full max-w-sm gap-6">
            <Field invalid={rooms.length < 2}>
              <FieldLabel>Rooms</FieldLabel>
              <MultiSelect items={CATEGORIES} value={rooms} onValueChange={setRooms}>
                <MultiSelectField placeholder="Choose rooms" />
                <MultiSelectContent title="Rooms" searchPlaceholder="Search rooms">
                  <MultiSelectEmpty>No room matches.</MultiSelectEmpty>
                  <MultiSelectList>
                    {(item: string) => (
                      <MultiSelectItem key={item} value={item}>
                        {item}
                      </MultiSelectItem>
                    )}
                  </MultiSelectList>
                </MultiSelectContent>
              </MultiSelect>
              {rooms.length < 2 && <FieldError>Choose at least 2 rooms.</FieldError>}
            </Field>
            <Field disabled>
              <FieldLabel>Rooms</FieldLabel>
              <MultiSelect items={CATEGORIES} defaultValue={["Kitchen", "Garden"]}>
                <MultiSelectField placeholder="Choose rooms" />
                <MultiSelectContent title="Rooms">
                  <MultiSelectList>
                    {(item: string) => (
                      <MultiSelectItem key={item} value={item}>
                        {item}
                      </MultiSelectItem>
                    )}
                  </MultiSelectList>
                </MultiSelectContent>
              </MultiSelect>
            </Field>
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="In a form">
        <CodeBlock>{`<MultiSelect name="room" items={rooms} ...>        // posts room=Kitchen&room=Garden
<MultiSelect name="person" items={people} ...>     // objects post their value or id: person=u1&person=u4`}</CodeBlock>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          A form reset brings <code>defaultValue</code> back.
        </p>
      </DocSection>

      <DocSection title="Another language">
        <CodeBlock>{`<MultiSelect
  labels={{
    selected: (count) => \`\${count} dipilih\`,
    limit: (count, max) => \`\${count} dari \${max} dipilih. Lepas satu untuk memilih yang lain.\`,
    clearAll: "Hapus semua",
    done: "Selesai",
    chosen: "Terpilih",
    remove: (label) => \`Hapus \${label}\`,
    removed: (label, count) => \`\${label} dihapus, \${count} dipilih\`,
    cleared: "Belum ada yang dipilih",
  }}
  ...
>
  ...
  <MultiSelectContent title="Kategori" searchPlaceholder="Cari kategori" clearLabel="Kosongkan pencarian" closeLabel="Tutup">`}</CodeBlock>
      </DocSection>

      <InstallSection name="multi-select" />

      <DocSection title="Usage">
        <CodeBlock>{`import {
  MultiSelect, MultiSelectField, MultiSelectContent, MultiSelectList,
  MultiSelectItem, MultiSelectEmpty, MultiSelectGroup, MultiSelectGroupLabel,
} from "@/components/glass-orbit/multi-select"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "MultiSelect items", type: "Item[] | { value, items }[]", description: "the options, or groups of them (with MultiSelectGroup and MultiSelectGroupLabel)" },
          { name: "MultiSelect value / defaultValue", type: "Item[]", description: "what is chosen" },
          { name: "MultiSelect onValueChange", type: "(value) => void", description: "called with the new list after every change" },
          { name: "MultiSelect max", type: "number", description: "the most that can be chosen" },
          { name: "MultiSelect itemToStringLabel / itemToKeywords", type: "(item) => string", description: "for objects: the label, and more text to search. Default: the item's label and keywords fields" },
          { name: "MultiSelect isItemEqualToValue", type: "(a, b) => boolean", description: "when objects are rebuilt between renders" },
          { name: "MultiSelect name / disabled / readOnly / required", type: "string / boolean", description: "and the other props of Combobox, such as filter and onInputValueChange" },
          { name: "MultiSelect glass", type: "boolean", default: "true", description: "false gives a solid field and list" },
          { name: "MultiSelect labels", type: "Partial<MultiSelectLabels>", description: "every built-in text" },
          { name: "MultiSelectField placeholder", type: "ReactNode", description: "shown while nothing is chosen" },
          { name: "MultiSelectField overflow", type: '"count" | "wrap"', default: '"count"', description: "one line with +3 for the rest, or a field that grows" },
          { name: "MultiSelectField shape", type: '"rounded" | "pill"', description: "default: --orbit-shape, else rounded" },
          { name: "MultiSelectContent title", type: "ReactNode", description: "heading of the sheet on phones" },
          { name: "MultiSelectContent searchPlaceholder", type: "string", default: '"Search"' },
          { name: "MultiSelectContent layout", type: '"responsive" | "popover" | "sheet"', default: '"responsive"' },
          { name: "MultiSelectContent swipeToClose", type: "boolean", default: "true", description: "pull the sheet down by its grab bar or title to close it" },
          { name: "MultiSelectContent doneLabel", type: "ReactNode", default: '"Done"', description: "the button that closes the sheet" },
          { name: "MultiSelectItem value", type: "Item", description: "the option; it turns off by itself when max is reached" },
          { name: "MultiSelectItem description / leading", type: "ReactNode", description: "a second line, and something before the label" },
          { name: "MultiSelectEmpty children", type: "ReactNode | (query) => ReactNode", description: "shown when nothing matches the search" },
        ]}
      />
    </DocPage>
  );
}
