import { useState } from "react";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from "@registry/combobox";
import { Field, FieldLabel } from "@registry/field";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

interface Product {
  id: string;
  name: string;
  sku: string;
}

const PRODUCTS: Product[] = [
  { id: "p1", name: "Tomato sleepsuit", sku: "SS-TMT" },
  { id: "p2", name: "Muslin bib", sku: "BB-MSL" },
  { id: "p3", name: "Knit beanie", sku: "HT-KNT" },
  { id: "p4", name: "Swaddle blanket", sku: "SW-BLK" },
  { id: "p5", name: "Cotton socks, 3 pairs", sku: "SK-CT3" },
  { id: "p6", name: "Romper with snaps", sku: "RM-SNP" },
  { id: "p7", name: "Burp cloth", sku: "BC-001" },
  { id: "p8", name: "Hooded towel", sku: "TW-HOD" },
];

const VARIANTS = [
  { value: "Tomato sleepsuit", items: ["0–3 months", "3–6 months", "6–12 months"] },
  { value: "Knit beanie", items: ["Red", "Cream", "Sage"] },
];

export default function ComboboxPage() {
  const [product, setProduct] = useState<Product | null>(null);

  return (
    <DocPage
      usage={{ use: ["Choosing from a long list you can search", "Free text with suggestions"], avoid: ["Short lists: use Select", "Two or three options: use Radio Group"] }}
      accessibility={["Typing filters the list; arrow keys move, Enter picks, Escape closes.", "The input has the combobox role and announces the number of results.", "The list is a bottom sheet on phones."]}
      title="Combobox"
      description="A select with a search box, for long lists like products, variants and customers. A sheet with big rows on phones, a list under the field on desktop."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<Field>
  <FieldLabel>Product</FieldLabel>
  <Combobox
    items={products}
    value={product}
    onValueChange={setProduct}
    itemToStringLabel={(p) => p.name}
    isItemEqualToValue={(a, b) => a.id === b.id}
  >
    <ComboboxTrigger>
      <ComboboxValue placeholder="Pick a product" />
    </ComboboxTrigger>
    <ComboboxContent title="Product" searchPlaceholder="Search name or SKU">
      <ComboboxEmpty>No product matches.</ComboboxEmpty>
      <ComboboxList>
        {(p: Product) => (
          <ComboboxItem key={p.id} value={p} description={p.sku}>
            {p.name}
          </ComboboxItem>
        )}
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
</Field>`}
        >
          <Field className="w-full max-w-xs">
            <FieldLabel>Product</FieldLabel>
            <Combobox
              items={PRODUCTS}
              value={product}
              onValueChange={(next) => setProduct(next as Product | null)}
              itemToStringLabel={(p: Product) => p.name}
              isItemEqualToValue={(a: Product, b: Product) => a.id === b.id}
            >
              <ComboboxTrigger>
                <ComboboxValue placeholder="Pick a product" />
              </ComboboxTrigger>
              <ComboboxContent title="Product" searchPlaceholder="Search name or SKU">
                <ComboboxEmpty>No product matches.</ComboboxEmpty>
                <ComboboxList>
                  {(p: Product) => (
                    <ComboboxItem key={p.id} value={p} description={p.sku}>
                      {p.name}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </Field>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          The search box takes focus when it opens. Arrows move, Enter picks and Escape closes. On phones the sheet
          keeps the same height as the list gets shorter, and rides above the keyboard.
        </p>
      </DocSection>

      <DocSection title="Groups">
        <ComponentPreview
          code={`<Combobox items={[{ value: "Tomato sleepsuit", items: ["0–3 months", ...] }, ...]}>
  ...
  <ComboboxList>
    {(group) => (
      <ComboboxGroup key={group.value} items={group.items}>
        <ComboboxGroupLabel>{group.value}</ComboboxGroupLabel>
        {group.items.map((v) => <ComboboxItem key={v} value={v}>{v}</ComboboxItem>)}
      </ComboboxGroup>
    )}
  </ComboboxList>
</Combobox>`}
        >
          <div className="w-full max-w-xs">
            <Combobox items={VARIANTS}>
              <ComboboxTrigger aria-label="Variant">
                <ComboboxValue placeholder="Pick a variant" />
              </ComboboxTrigger>
              <ComboboxContent title="Variant" searchPlaceholder="Search variants">
                <ComboboxEmpty>No variant matches.</ComboboxEmpty>
                <ComboboxList>
                  {(group: (typeof VARIANTS)[number]) => (
                    <ComboboxGroup key={group.value} items={group.items}>
                      <ComboboxGroupLabel>{group.value}</ComboboxGroupLabel>
                      {group.items.map((v) => (
                        <ComboboxItem key={v} value={v}>
                          {v}
                        </ComboboxItem>
                      ))}
                    </ComboboxGroup>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Search on your server">
        <CodeBlock>{`const [query, setQuery] = useState("");
const { data: customers = [], isFetching } = useCustomers(query);

<Combobox
  items={customers}
  filter={null}                      // the server already filtered
  onInputValueChange={setQuery}
  itemToStringLabel={(c) => c.name}
>
  ...
  <ComboboxContent title="Customer" searchPlaceholder="Name or phone">
    <ComboboxStatus>{isFetching ? "Loading…" : null}</ComboboxStatus>
    <ComboboxEmpty>{query ? "No customer found." : "Type to search."}</ComboboxEmpty>
    <ComboboxList>{(c) => <ComboboxItem key={c.id} value={c} description={c.phone}>{c.name}</ComboboxItem>}</ComboboxList>
  </ComboboxContent>
</Combobox>`}</CodeBlock>
      </DocSection>

      <InstallSection name="combobox" />

      <DocSection title="Usage">
        <CodeBlock>{`import {
  Combobox, ComboboxTrigger, ComboboxValue, ComboboxContent,
  ComboboxList, ComboboxItem, ComboboxEmpty, ComboboxGroup, ComboboxGroupLabel, ComboboxStatus,
} from "@/components/glass-orbit/combobox"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "ComboboxTrigger shape / ComboboxContent shape", type: '"rounded" | "pill"', description: "field and list rows; the list itself stays rounded" },
          { name: "Combobox", type: "Base UI Combobox.Root", description: "items, value, onValueChange, multiple, filter, name..." },
          { name: "itemToStringLabel", type: "(item) => string", description: "the label shown and searched, for objects" },
          { name: "isItemEqualToValue", type: "(a, b) => boolean", description: "when objects are rebuilt between renders" },
          { name: "ComboboxTrigger variant / size", type: '"glass" | "solid" / "sm" | "default" | "lg"', description: "same as SelectTrigger" },
          { name: "ComboboxContent title", type: "ReactNode", description: "heading of the sheet on phones" },
          { name: "ComboboxContent searchPlaceholder", type: "string", description: 'default "Search"' },
          { name: "ComboboxContent layout", type: '"responsive" | "popover" | "sheet"', description: 'default "responsive"' },
          { name: "ComboboxItem description / leading", type: "ReactNode", description: "second line, and something before the label" },
        ]}
      />
    </DocPage>
  );
}
