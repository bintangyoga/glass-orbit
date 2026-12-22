# Collapsible

One trigger and one panel, for showing more inside a card or a form. Built on Base UI Collapsible.

Docs: https://orbit.bintangyoga.dev/docs/components/collapsible

- Add: `npx glass-orbit add collapsible`
- Import from: `@/components/glass-orbit/collapsible` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`, `class-variance-authority`, `lucide-react`

Exports of `collapsible.tsx`:

- Components and helpers: `Collapsible`, `CollapsibleTrigger`, `CollapsiblePanel`, `collapsibleTriggerVariants`

## Default

```tsx
<Card className="gap-2 pb-0 sm:gap-2 sm:pb-0">
  <CardHeader>
    <CardTitle>Parcel</CardTitle>
  </CardHeader>
  <Collapsible>
    <CardContent>
      <Row label="Carrier" value="Northfield Post" />
      <Row label="Parcel" value="1 of 2" />
    </CardContent>
    <CollapsiblePanel className="px-4 sm:px-6">
      <Row label="Weight" value="1.4 kg" />
      <Row label="Size" value="32 × 24 × 18 cm" />
      <Row label="Packed by" value="Theo Park" />
    </CollapsiblePanel>
    <CollapsibleTrigger openLabel="Show fewer details" className="mt-1.5">
      Show 3 more details
    </CollapsibleTrigger>
  </Collapsible>
</Card>
```

The trigger is a full-width bar with a line above it, made for the bottom edge of a Card. Row is your own markup.

## Inline

```tsx
<Collapsible>
  <CollapsibleTrigger variant="inline">Advanced options</CollapsibleTrigger>
  <CollapsiblePanel className="pt-1 text-sm">
    Orders above $500 wait for a second check before they are packed.
  </CollapsiblePanel>
</Collapsible>
```

## Your own button, and open from outside

```tsx
const [open, setOpen] = useState(false)

<Collapsible open={open} onOpenChange={setOpen}>
  <CollapsibleTrigger variant="unstyled" openLabel="Hide note" render={<Button variant="outline" />}>
    Show note
  </CollapsibleTrigger>
  <CollapsiblePanel className="pt-3 text-sm">Leave the parcel with the neighbour at number 12.</CollapsiblePanel>
</Collapsible>
```

## Installation

```bash
npx glass-orbit add collapsible
```

## Usage

```tsx
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/glass-orbit/collapsible"
```

The motion follows the same two variables as Accordion: --orbit-duration-accordion (220ms; closing takes 82% of it) and --orbit-ease-sheet.

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `open, defaultOpen` | `boolean` | whether the panel is open |
| `onOpenChange` | `(open: boolean) => void` | called when it opens or closes |
| `disabled` | `boolean` | the trigger does nothing and is faded |
| `CollapsibleTrigger variant` | `"bar" \| "inline" \| "unstyled"` | a full-width bar (default), a small text button, or no look of its own for use with render |
| `CollapsibleTrigger openLabel` | `ReactNode` | shown in place of the children while the panel is open |
| `CollapsibleTrigger chevron` | `boolean` | the arrow after the label; default true |
| `CollapsiblePanel` | `part` | the content; className goes on the element inside, so padding moves with the height |
| `CollapsiblePanel hiddenUntilFound, keepMounted` | `boolean` | keep the closed panel in the page, findable by page search or only mounted |
