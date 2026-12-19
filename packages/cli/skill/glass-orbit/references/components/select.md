# Select

Pick one option. A sheet with big rows on phones, a glass list under the trigger from 768px up. Built on Base UI Select.

Docs: https://orbit.bintangyoga.dev/docs/components/select

- Add: `npx glass-orbit add select`
- Import from: `@/components/glass-orbit/select` (use the project's own components alias)
- Brings along: `utils`, `motion`
- npm packages: `@base-ui/react`, `class-variance-authority`, `lucide-react`

Exports of `select.tsx`:

- Components and helpers: `Select`, `SelectGroup`, `SelectValue`, `SelectTrigger`, `SelectContent`, `SelectItem`, `SelectLabel`, `SelectSeparator`, `selectTriggerVariants`

## Default

```tsx
const durations = [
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
</Field>
```

## Groups

```tsx
<SelectContent>
  <SelectGroup>
    <SelectLabel>Status</SelectLabel>
    <SelectItem value="active">Active</SelectItem>
    <SelectItem value="redeemed">Redeemed</SelectItem>
  </SelectGroup>
  <SelectSeparator />
  <SelectItem value="all">All codes</SelectItem>
</SelectContent>
```

## Installation

```bash
npx glass-orbit add select
```

## Usage

```tsx
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/glass-orbit/select"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `SelectTrigger shape` | `"rounded" \| "pill"` | round or fully round field; SelectContent shape does the same for the rows (the list stays rounded) |
| `Select` | `Base UI Select.Root` | items, value, onValueChange, name, required, multiple…; pass items so the trigger shows labels |
| `SelectTrigger variant / size` | `"glass" \| "solid" / "sm" \| "default" \| "lg"` | same heights as Input |
| `SelectValue placeholder` | `ReactNode` | shown while nothing is picked |
| `SelectContent title` | `ReactNode` | heading of the sheet on phones |
| `SelectContent layout` | `"responsive" \| "popover" \| "sheet"` | default responsive |
| `SelectItem description / leading` | `ReactNode` | a quieter second line / an icon before the label |
