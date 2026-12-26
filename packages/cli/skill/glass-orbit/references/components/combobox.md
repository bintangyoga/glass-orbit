# Combobox

A select with a search box, for long lists like products, variants and customers. A sheet with big rows on phones, a list under the field on desktop.

Docs: https://orbit.bintangyoga.dev/docs/components/combobox

- Add: `npx glass-orbit add combobox`
- Import from: `@/components/glass-orbit/combobox` (use the project's own components alias)
- Brings along: `utils`, `motion`
- npm packages: `@base-ui/react`, `class-variance-authority`, `lucide-react`

Exports of `combobox.tsx`:

- Components and helpers: `Combobox`, `ComboboxContent`, `ComboboxEmpty`, `ComboboxGroup`, `ComboboxGroupLabel`, `ComboboxItem`, `ComboboxList`, `ComboboxStatus`, `ComboboxTrigger`, `ComboboxValue`, `matchesKeywords`, `comboboxFormValue`

## Default

```tsx
<Field>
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
</Field>
```

The search looks in the label and in `itemToKeywords`, here the SKU; the `description` is only shown. The first match is highlighted as you type, so Enter picks it. The X empties the search and keeps the choice; "Clear selection" under the list removes the choice. On phones the sheet keeps the same height as the list gets shorter, and rides above the keyboard.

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

## In a form

```tsx
<Combobox name="product" items={products} itemToStringLabel={(p) => p.name}>   // posts product=p1

// Something else than the item's value or id:
<Combobox name="product" itemToStringValue={(p) => p.sku} ...>                  // posts product=SS-TMT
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
| `itemToKeywords` | `(item) => string \| string[]` | more text to search, e.g. a SKU; default the item's keywords field. Not used with your own filter |
| `itemToStringValue` | `(item) => string` | what a form posts; default the item's value, else its id, else the item (objects as JSON) |
| `autoHighlight` | `boolean` | highlight the first match while typing, so Enter picks it; default true, false with filter={null} |
| `isItemEqualToValue` | `(a, b) => boolean` | when objects are rebuilt between renders |
| `ComboboxTrigger variant / size` | `"glass" \| "solid" / "sm" \| "default" \| "lg"` | same as SelectTrigger |
| `ComboboxContent title` | `ReactNode` | heading of the sheet on phones |
| `ComboboxContent searchPlaceholder` | `string` | default "Search" |
| `ComboboxContent clearLabel` | `string` | label of the X in the search box, default "Clear search" |
| `ComboboxContent clearSelectionLabel` | `ReactNode` | button that removes the choice, default "Clear selection"; null for none |
| `ComboboxContent showCloseButton / closeLabel` | `boolean / string` | the X of the sheet on phones, default true / "Close" |
| `ComboboxContent swipeToClose` | `boolean` | pull the sheet down by its grab bar or title to close it, default true |
| `ComboboxContent layout` | `"responsive" \| "popover" \| "sheet"` | default "responsive" |
| `ComboboxItem description / leading` | `ReactNode` | second line, and something before the label |
