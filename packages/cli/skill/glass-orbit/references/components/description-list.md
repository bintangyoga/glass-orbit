# Description List

Labels with their values: the details of an order, a customer or an address, and totals. Copy buttons and empty values included.

Docs: https://orbit.bintangyoga.dev/docs/components/description-list

- Add: `npx glass-orbit add description-list`
- Import from: `@/components/glass-orbit/description-list` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `class-variance-authority`, `lucide-react`

Exports of `description-list.tsx`:

- Components and helpers: `DescriptionList`, `DescriptionItem`, `DescriptionTerm`, `DescriptionDetails`, `descriptionListVariants`

## Rows in a card

```tsx
<Card>
  <CardHeader>
    <CardTitle>Order #1042</CardTitle>
    <CardDescription>Placed on 14 March 2026</CardDescription>
  </CardHeader>
  <DescriptionList>
    <DescriptionItem>
      <DescriptionTerm>Status</DescriptionTerm>
      <DescriptionDetails><Badge variant="success" dot>Paid</Badge></DescriptionDetails>
    </DescriptionItem>
    <DescriptionItem>
      <DescriptionTerm>Order ID</DescriptionTerm>
      <DescriptionDetails copyValue="ORD-8F2K-1042" />
    </DescriptionItem>
    <DescriptionItem>
      <DescriptionTerm>Customer</DescriptionTerm>
      <DescriptionDetails><a href="#rows-in-a-card">Maya Collins</a></DescriptionDetails>
    </DescriptionItem>
    <DescriptionItem>
      <DescriptionTerm>Delivery note</DescriptionTerm>
      <DescriptionDetails>
        Leave the parcel at the front desk. Call first if nobody is there, and please keep it out of the rain.
      </DescriptionDetails>
    </DescriptionItem>
    <DescriptionItem>
      <DescriptionTerm>Discount code</DescriptionTerm>
      <DescriptionDetails>{null}</DescriptionDetails>
    </DescriptionItem>
  </DescriptionList>
</Card>
```

Below 768px each label sits above its value. Straight inside a `Card` the lines run from edge to edge; inside `CardContent`, or on the page, they are as wide as the list. The label column is 176px wide: change it with `--orbit-description-label` on the list.

## Two pairs side by side

```tsx
<Card>
  <CardHeader>
    <CardTitle>Shipping</CardTitle>
    <CardAction><Button variant="outline" size="sm">Edit</Button></CardAction>
  </CardHeader>
  <CardContent>
    <DescriptionList layout="grid">
      <DescriptionItem>
        <DescriptionTerm>Contact</DescriptionTerm>
        <DescriptionDetails>Maya Collins</DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Email</DescriptionTerm>
        <DescriptionDetails><a href="mailto:maya@example.com">maya@example.com</a></DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Phone</DescriptionTerm>
        <DescriptionDetails>+1 555 010 0142</DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Company</DescriptionTerm>
        <DescriptionDetails />
      </DescriptionItem>
      <DescriptionItem span="full">
        <DescriptionTerm>Address</DescriptionTerm>
        <DescriptionDetails>18 Harbour Lane, Apartment 4, Northfield 20417</DescriptionDetails>
      </DescriptionItem>
    </DescriptionList>
  </CardContent>
</Card>
```

## Totals

```tsx
<Card>
  <CardHeader>
    <CardTitle>Payment</CardTitle>
  </CardHeader>
  <DescriptionList align="end">
    <DescriptionItem>
      <DescriptionTerm>Subtotal</DescriptionTerm>
      <DescriptionDetails>$232.00</DescriptionDetails>
    </DescriptionItem>
    <DescriptionItem>
      <DescriptionTerm>Shipping</DescriptionTerm>
      <DescriptionDetails>$16.00</DescriptionDetails>
    </DescriptionItem>
    <DescriptionItem total>
      <DescriptionTerm>Total</DescriptionTerm>
      <DescriptionDetails>$248.00</DescriptionDetails>
    </DescriptionItem>
  </DescriptionList>
</Card>
```

With `align="end"` label and value stay on one line on phones too.

## Long values and loading

```tsx
<DescriptionList>
  <DescriptionItem>
    <DescriptionTerm>Packing slip</DescriptionTerm>
    <DescriptionDetails copyValue="https://files.example.com/orders/2026/03/14/ORD-8F2K-1042/packing-slip-signed-by-the-front-desk.pdf" />
  </DescriptionItem>
  <DescriptionItem aria-busy="true">
    <DescriptionTerm>Courier</DescriptionTerm>
    <DescriptionDetails>
      <Skeleton className="my-[3px] h-3.5 w-44" />
      <span className="sr-only">Loading</span>
    </DescriptionDetails>
  </DescriptionItem>
</DescriptionList>
```

Long text and long addresses wrap, also inside a word. Nothing is cut off.

## Other languages

```tsx
<DescriptionList
  emptyLabel="Belum diisi"
  labels={{ copy: "Salin", copied: "Tersalin", copyFailed: "Gagal menyalin" }}
>
```

## Installation

```bash
npx glass-orbit add description-list
```

## Usage

```tsx
import { DescriptionList, DescriptionItem, DescriptionTerm, DescriptionDetails } from "@/components/glass-orbit/description-list"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `DescriptionList layout` | `"rows" \| "grid"` | From 768px up: labels in a column on the left, or two pairs side by side |
| `DescriptionList align` | `"start" \| "end"` | end is for totals: the value at the far end of the label's line. With layout="rows" only |
| `DescriptionList emptyLabel` | `string` | What screen readers hear for an empty value |
| `DescriptionList labels` | `{ copy, copied, copyFailed }` | Words of the copy button |
| `DescriptionItem span` | `"auto" \| "full"` | layout="grid": full takes the whole width from 768px up |
| `DescriptionItem total` | `boolean` | align="end": bold, with a line above it |
| `DescriptionDetails copyValue` | `string \| null` | Adds a button that copies this text, and shows it when there are no children |
| `DescriptionDetails emptyLabel` | `string` | Replaces the list's emptyLabel for this value |
