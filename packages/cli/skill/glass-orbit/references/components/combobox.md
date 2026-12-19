# Combobox

A select with a search box, for long lists like products, variants and customers. A sheet with big rows on phones, a list under the field on desktop.

Docs: https://orbit.bintangyoga.dev/docs/components/combobox

- Add: `npx glass-orbit add combobox`
- Import from: `@/components/glass-orbit/combobox` (use the project's own components alias)
- Brings along: `utils`, `motion`
- npm packages: `@base-ui/react`, `class-variance-authority`, `lucide-react`

Exports of `combobox.tsx`:

- Components and helpers: `Combobox`, `ComboboxContent`, `ComboboxEmpty`, `ComboboxGroup`, `ComboboxGroupLabel`, `ComboboxItem`, `ComboboxList`, `ComboboxStatus`, `ComboboxTrigger`, `ComboboxValue`

## Default

```tsx
<Field>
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
</Field>
```

The search box takes focus when it opens. Arrows move, Enter picks and Escape closes. On phones the sheet keeps the same height as the list gets shorter, and rides above the keyboard.

## Groups

```tsx
<Combobox items={[{ value: "Tomato sleepsuit", items: ["0–3 months", ...] }, ...]}>
  ...
  <ComboboxList>
    {(group) => (
      <ComboboxGroup key={group.value} items={group.items}>
        <ComboboxGroupLabel>{group.value}</ComboboxGroupLabel>
        {group.items.map((v) => <ComboboxItem key={v} value={v}>{v}</ComboboxItem>)}
      </ComboboxGroup>
    )}
  </ComboboxList>
</Combobox>
```

## Search on your server

```
const [query, setQuery] = useState("");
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
</Combobox>
```

## Installation

```bash
npx glass-orbit add combobox
```

## Usage

```tsx
import {
  Combobox, ComboboxTrigger, ComboboxValue, ComboboxContent,
  ComboboxList, ComboboxItem, ComboboxEmpty, ComboboxGroup, ComboboxGroupLabel, ComboboxStatus,
} from "@/components/glass-orbit/combobox"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `ComboboxTrigger shape / ComboboxContent shape` | `"rounded" \| "pill"` | field and list rows; the list itself stays rounded |
| `Combobox` | `Base UI Combobox.Root` | items, value, onValueChange, multiple, filter, name... |
| `itemToStringLabel` | `(item) => string` | the label shown and searched, for objects |
| `isItemEqualToValue` | `(a, b) => boolean` | when objects are rebuilt between renders |
| `ComboboxTrigger variant / size` | `"glass" \| "solid" / "sm" \| "default" \| "lg"` | same as SelectTrigger |
| `ComboboxContent title` | `ReactNode` | heading of the sheet on phones |
| `ComboboxContent searchPlaceholder` | `string` | default "Search" |
| `ComboboxContent layout` | `"responsive" \| "popover" \| "sheet"` | default "responsive" |
| `ComboboxItem description / leading` | `ReactNode` | second line, and something before the label |
