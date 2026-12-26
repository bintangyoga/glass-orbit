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
      usage={{ use: ["Choosing from a long list you can search", "Finding an item by its name or a code, like a SKU"], avoid: ["Short lists: use Select", "Two or three options: use Radio Group", "Free text: the value is always an item from the list, so use Input"] }}
      accessibility={["Typing filters the list and highlights the first match; arrow keys move, Enter picks, Escape closes.", "The input has the combobox role. ComboboxEmpty and ComboboxStatus are read out when their text changes; the number of results is not announced unless you put it in ComboboxStatus.", "The list is a bottom sheet on phones, named by its title. It closes with a swipe down, the close button or Escape."]}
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
    itemToKeywords={(p) => p.sku}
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
              itemToKeywords={(p: Product) => p.sku}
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
          The search looks in the label and in <code>itemToKeywords</code>, here the SKU; the{" "}
          <code>description</code> is only shown. The first match is highlighted as you type, so Enter picks it. The X
          empties the search and keeps the choice; "Clear selection" under the list removes the choice. On phones the
          sheet keeps the same height as the list gets shorter, and rides above the keyboard.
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

      <DocSection title="In a form">
        <CodeBlock>{`<Combobox name="product" items={products} itemToStringLabel={(p) => p.name}>   // posts product=p1

// Something else than the item's value or id:
<Combobox name="product" itemToStringValue={(p) => p.sku} ...>                  // posts product=SS-TMT`}</CodeBlock>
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
          { name: "itemToKeywords", type: "(item) => string | string[]", description: "more text to search, e.g. a SKU; default the item's keywords field. Not used with your own filter" },
          { name: "itemToStringValue", type: "(item) => string", description: "what a form posts; default the item's value, else its id, else the item (objects as JSON)" },
          { name: "autoHighlight", type: "boolean", description: "highlight the first match while typing, so Enter picks it; default true, false with filter={null}" },
          { name: "isItemEqualToValue", type: "(a, b) => boolean", description: "when objects are rebuilt between renders" },
          { name: "ComboboxTrigger variant / size", type: '"glass" | "solid" / "sm" | "default" | "lg"', description: "same as SelectTrigger" },
          { name: "ComboboxContent title", type: "ReactNode", description: "heading of the sheet on phones" },
          { name: "ComboboxContent searchPlaceholder", type: "string", description: 'default "Search"' },
          { name: "ComboboxContent clearLabel", type: "string", description: 'label of the X in the search box, default "Clear search"' },
          { name: "ComboboxContent clearSelectionLabel", type: "ReactNode", description: 'button that removes the choice, default "Clear selection"; null for none' },
          { name: "ComboboxContent showCloseButton / closeLabel", type: "boolean / string", description: 'the X of the sheet on phones, default true / "Close"' },
          { name: "ComboboxContent swipeToClose", type: "boolean", description: "pull the sheet down by its grab bar or title to close it, default true" },
          { name: "ComboboxContent layout", type: '"responsive" | "popover" | "sheet"', description: 'default "responsive"' },
          { name: "ComboboxItem description / leading", type: "ReactNode", description: "second line, and something before the label" },
        ]}
      />
    </DocPage>
  );
}
