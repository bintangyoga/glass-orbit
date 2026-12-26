# Multi Select

Choose several from a list you can search. A sheet with chips, Clear all and Done on phones, a list under the field on desktop.

Docs: https://orbit.bintangyoga.dev/docs/components/multi-select

- Add: `npx glass-orbit add multi-select`
- Import from: `@/components/glass-orbit/multi-select` (use the project's own components alias)
- Brings along: `utils`, `button`, `chip`, `combobox`, `popover`
- npm packages: `@base-ui/react`, `lucide-react`

Exports of `multi-select.tsx`:

- Components and helpers: `MultiSelect`, `MultiSelectContent`, `MultiSelectEmpty`, `MultiSelectField`, `MultiSelectGroup`, `MultiSelectGroupLabel`, `MultiSelectItem`, `MultiSelectList`, `countThatFits`

## Default

```tsx
const [categories, setCategories] = useState(["Kitchen", "Garden", ...]);

<Field>
  <FieldLabel>Categories</FieldLabel>
  <MultiSelect items={CATEGORIES} value={categories} onValueChange={setCategories}>
    <MultiSelectField placeholder="Choose categories" />
    <MultiSelectContent title="Categories" searchPlaceholder="Search categories">
      <MultiSelectEmpty>{(query) => `No category matches “${query}”.`}</MultiSelectEmpty>
      <MultiSelectList>
        {(item: string) => <MultiSelectItem key={item} value={item}>{item}</MultiSelectItem>}
      </MultiSelectList>
    </MultiSelectContent>
  </MultiSelect>
</Field>
```

The field stays one line and shows how many more there are. On phones every tap in the sheet counts right away; Done, the X and Escape only close it.

## A field that grows

```tsx
<MultiSelect items={MATERIALS} value={materials} onValueChange={setMaterials}>
  <MultiSelectField overflow="wrap" placeholder="Choose materials" />
  ...
</MultiSelect>
```

## Objects and a limit

```tsx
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
        <MultiSelectItem key={p.id} value={p} description={p.email}>{p.name}</MultiSelectItem>
      )}
    </MultiSelectList>
  </MultiSelectContent>
</MultiSelect>
```

## Invalid and disabled

```tsx
<Field invalid={rooms.length < 2}>
  <FieldLabel>Rooms</FieldLabel>
  <MultiSelect items={CATEGORIES} value={rooms} onValueChange={setRooms}>...</MultiSelect>
  {rooms.length < 2 && <FieldError>Choose at least 2 rooms.</FieldError>}
</Field>

<Field disabled>
  <FieldLabel>Rooms</FieldLabel>
  <MultiSelect items={CATEGORIES} defaultValue={["Kitchen", "Garden"]}>...</MultiSelect>
</Field>
```

## In a form

```tsx
<MultiSelect name="room" items={rooms} ...>        // posts room=Kitchen&room=Garden
<MultiSelect name="person" items={people} ...>     // objects post their value or id: person=u1&person=u4
```

A form reset brings `defaultValue` back.

## Another language

```tsx
<MultiSelect
  labels={{
    selected: (count) => `${count} dipilih`,
    limit: (count, max) => `${count} dari ${max} dipilih. Lepas satu untuk memilih yang lain.`,
    clearAll: "Hapus semua",
    done: "Selesai",
    chosen: "Terpilih",
    remove: (label) => `Hapus ${label}`,
    removed: (label, count) => `${label} dihapus, ${count} dipilih`,
    cleared: "Belum ada yang dipilih",
  }}
  ...
>
  ...
  <MultiSelectContent title="Kategori" searchPlaceholder="Cari kategori" clearLabel="Kosongkan pencarian" closeLabel="Tutup">
```

## Installation

```bash
npx glass-orbit add multi-select
```

## Usage

```tsx
import {
  MultiSelect, MultiSelectField, MultiSelectContent, MultiSelectList,
  MultiSelectItem, MultiSelectEmpty, MultiSelectGroup, MultiSelectGroupLabel,
} from "@/components/glass-orbit/multi-select"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `MultiSelect items` | `Item[] \| { value, items }[]` | the options, or groups of them (with MultiSelectGroup and MultiSelectGroupLabel) |
| `MultiSelect value / defaultValue` | `Item[]` | what is chosen |
| `MultiSelect onValueChange` | `(value) => void` | called with the new list after every change |
| `MultiSelect max` | `number` | the most that can be chosen |
| `MultiSelect itemToStringLabel / itemToKeywords` | `(item) => string` | for objects: the label, and more text to search. Default: the item's label and keywords fields |
| `MultiSelect isItemEqualToValue` | `(a, b) => boolean` | when objects are rebuilt between renders |
| `MultiSelect name / disabled / readOnly / required` | `string / boolean` | and the other props of Combobox, such as filter and onInputValueChange |
| `MultiSelect glass` | `boolean` | false gives a solid field and list |
| `MultiSelect labels` | `Partial<MultiSelectLabels>` | every built-in text |
| `MultiSelectField placeholder` | `ReactNode` | shown while nothing is chosen |
| `MultiSelectField overflow` | `"count" \| "wrap"` | one line with +3 for the rest, or a field that grows |
| `MultiSelectField shape` | `"rounded" \| "pill"` | default: --orbit-shape, else rounded |
| `MultiSelectContent title` | `ReactNode` | heading of the sheet on phones |
| `MultiSelectContent searchPlaceholder` | `string` |  |
| `MultiSelectContent layout` | `"responsive" \| "popover" \| "sheet"` |  |
| `MultiSelectContent swipeToClose` | `boolean` | pull the sheet down by its grab bar or title to close it |
| `MultiSelectContent doneLabel` | `ReactNode` | the button that closes the sheet |
| `MultiSelectItem value` | `Item` | the option; it turns off by itself when max is reached |
| `MultiSelectItem description / leading` | `ReactNode` | a second line, and something before the label |
| `MultiSelectEmpty children` | `ReactNode \| (query) => ReactNode` | shown when nothing matches the search |
