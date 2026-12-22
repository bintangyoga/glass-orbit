# Accordion

A list of headers that open and close, on a glass card or plain on the page. The same form on phones and desktop, with taller headers on phones. Built on Base UI Accordion.

Docs: https://orbit.bintangyoga.dev/docs/components/accordion

- Add: `npx glass-orbit add accordion`
- Import from: `@/components/glass-orbit/accordion` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`, `class-variance-authority`, `lucide-react`

Exports of `accordion.tsx`:

- Components and helpers: `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionTitle`, `AccordionHint`, `AccordionPanel`, `accordionVariants`

## Default

```tsx
<Accordion defaultValue={["arrive"]}>
  <AccordionItem value="arrive">
    <AccordionTrigger>When will my order arrive?</AccordionTrigger>
    <AccordionPanel>
      Orders leave within one working day. Standard delivery takes 2 to 4 days, and you get
      a tracking link as soon as the parcel is on its way.
    </AccordionPanel>
  </AccordionItem>
  <AccordionItem value="address">
    <AccordionTrigger>Can I change the address?</AccordionTrigger>
    <AccordionPanel>Yes, until the parcel is packed. Open the order and choose Edit address.</AccordionPanel>
  </AccordionItem>
  <AccordionItem value="returns">
    <AccordionTrigger>
      <AccordionTitle>How do returns work?</AccordionTitle>
      <AccordionHint>Free within 30 days</AccordionHint>
    </AccordionTrigger>
    <AccordionPanel>Print the label from your order, pack the item and drop it at any pickup point.</AccordionPanel>
  </AccordionItem>
  <AccordionItem value="gift" disabled>
    <AccordionTrigger>
      <AccordionTitle>Gift wrapping</AccordionTitle>
      <AccordionHint>Not available for this order</AccordionHint>
    </AccordionTrigger>
    <AccordionPanel>We wrap the parcel in paper.</AccordionPanel>
  </AccordionItem>
</Accordion>
```

One item is open at a time, and it can be closed again.

## Plain, several open

```tsx
<Accordion variant="plain" multiple defaultValue={["status"]}>
  <AccordionItem value="status">
    <AccordionTrigger>
      <AccordionTitle>Status</AccordionTitle>
      <AccordionHint>{statuses.join(", ") || "Any"}</AccordionHint>
      {statuses.length > 0 && <Badge variant="neutral">{statuses.length}</Badge>}
    </AccordionTrigger>
    <AccordionPanel>
      {["Paid", "Packing", "Unpaid"].map((status) => (
        <Field key={status} orientation="horizontal">
          <Checkbox
            checked={statuses.includes(status)}
            onCheckedChange={(on) =>
              setStatuses((all) => (on ? [...all, status] : all.filter((s) => s !== status)))
            }
          />
          <FieldLabel>{status}</FieldLabel>
        </Field>
      ))}
    </AccordionPanel>
  </AccordionItem>
  <AccordionItem value="price">
    <AccordionTrigger>
      <AccordionTitle>Price</AccordionTitle>
      <AccordionHint>$20 to $80</AccordionHint>
      <Badge variant="neutral">1</Badge>
    </AccordionTrigger>
    <AccordionPanel>Between $20 and $80.</AccordionPanel>
  </AccordionItem>
</Accordion>
```

Plain has no surface and no side padding, so it lines up with a page or a filter panel.

## Icon, and open from outside

```tsx
const [open, setOpen] = useState(["delivery"])

<Accordion value={open} onValueChange={setOpen}>
  <AccordionItem value="delivery">
    <AccordionTrigger>
      <Truck />
      <AccordionTitle>Delivery</AccordionTitle>
    </AccordionTrigger>
    <AccordionPanel>Northfield Post, 2 to 4 days.</AccordionPanel>
  </AccordionItem>
</Accordion>
```

## Glass off

```tsx
<Accordion glass={false}>
  <AccordionItem value="address">
    <AccordionTrigger>Can I change the address?</AccordionTrigger>
    <AccordionPanel>Yes, until the parcel is packed.</AccordionPanel>
  </AccordionItem>
</Accordion>
```

## Installation

```bash
npx glass-orbit add accordion
```

## Usage

```tsx
import {
  Accordion, AccordionItem, AccordionTrigger, AccordionTitle, AccordionHint, AccordionPanel,
} from "@/components/glass-orbit/accordion"
```

The motion follows two variables: --orbit-duration-accordion (220ms; closing takes 82% of it) and --orbit-ease-sheet.

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `variant` | `"glass" \| "solid" \| "plain"` | glass (default) and solid are a card; plain has no surface and no side padding |
| `glass` | `boolean` | false makes the glass card solid |
| `multiple` | `boolean` | keeps several items open; default false |
| `value, defaultValue` | `string[]` | the open items, always an array |
| `onValueChange` | `(value: string[]) => void` | called when an item opens or closes |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | level of the heading around each header; default 3 |
| `hiddenUntilFound, keepMounted` | `boolean` | keep closed panels in the page, findable by page search or only mounted; also on AccordionPanel |
| `disabled` | `boolean` | on Accordion for all items, or on one AccordionItem |
| `AccordionItem value` | `string` | names the item in value; needed to open it from outside |
| `AccordionTrigger` | `part` | the header. Text alone is the title; an svg that comes first is the icon, and other elements go on the right |
| `AccordionTitle, AccordionHint` | `parts` | the title and a second line under it |
| `AccordionPanel` | `part` | the content; className goes on the padded element inside |
