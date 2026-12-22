# Dialog

One component for both screens. Import Dialog once: it is a bottom sheet on phones that you can swipe down to close, and a centered modal from 768px up, with the same parts and the same code.

Docs: https://orbit.bintangyoga.dev/docs/components/dialog

- Add: `npx glass-orbit add dialog`
- Import from: `@/components/glass-orbit/dialog` (use the project's own components alias)
- Brings along: `utils`, `motion`
- npm packages: `@base-ui/react`, `class-variance-authority`, `lucide-react`

Exports of `dialog.tsx`:

- Components and helpers: `DialogCloseContext`, `Dialog`, `DialogTrigger`, `DialogPortal`, `DialogOverlay`, `DialogContent`, `DialogHeader`, `DialogBody`, `DialogFooter`, `DialogTitle`, `DialogDescription`, `DialogClose`, `DialogCloseButton`, `DialogHandle`, `dialogContentVariants`

## Default

Open it on a phone, or make the window narrower than 768px, to see the sheet.

```tsx
<Dialog>
  <DialogTrigger render={<Button />}>Edit profile</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Edit profile</DialogTitle>
      <DialogDescription>Changes are saved to your account.</DialogDescription>
    </DialogHeader>
    <Input defaultValue="Rani Pratiwi" aria-label="Name" />
    <DialogFooter>
      <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
      <Button>Save changes</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

## Layout

`layout="responsive"` is the default. Use `"sheet"` to keep the bottom sheet on every screen, `"modal"` for a centered modal everywhere, or `"drawer"` for a panel on the side of the screen from 768px up.

```tsx
<DialogContent layout="sheet">…</DialogContent>
<DialogContent layout="modal">…</DialogContent>
```

## Drawer

`layout="drawer"` is a full-height panel on the right edge from 768px up, and the same bottom sheet as always on phones. `side="left"` puts it on the other edge, and `size` sets the width: 320, 420 (default) or 600px. The page behind is dimmed half as much as behind a modal and not blurred; change that with `--orbit-drawer-overlay`. Put the content in `DialogBody` and the header and footer stay in place; the footer sits at the bottom edge, also when the content is short.

```tsx
<Dialog>
  <DialogTrigger render={<Button />}>Order 1042</DialogTrigger>
  <DialogContent layout="drawer">
    <DialogHeader>
      <DialogTitle>Order 1042</DialogTitle>
      <DialogDescription>Placed 18 December at 09:24</DialogDescription>
      <div className="flex gap-2 pt-2">
        <Badge variant="warning">Packing</Badge>
        <Badge variant="success">Paid</Badge>
      </div>
    </DialogHeader>
    <DialogBody className="text-sm">
      <section className="grid gap-3">
        <h3 className="font-semibold">Customer</h3>
        <div>
          <p className="font-medium">Ada Park</p>
          <p className="text-[var(--orbit-muted-foreground)]">ada@example.com</p>
        </div>
      </section>
      <hr />
      <section className="grid gap-3">
        <div className="flex items-baseline justify-between">
          <h3 className="font-semibold">Items</h3>
          <span className="text-[var(--orbit-muted-foreground)]">4 pieces</span>
        </div>
        {items.map((item) => (
          <div key={item.name} className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-[var(--orbit-radius)] bg-[var(--orbit-muted)] text-[var(--orbit-muted-foreground)]">
              <Package className="size-5" aria-hidden />
            </span>
            <span className="grid min-w-0 flex-1">
              <span className="font-medium">{item.name}</span>
              <span className="text-[var(--orbit-muted-foreground)]">{item.detail}</span>
            </span>
            <span className="tabular-nums">{item.price}</span>
          </div>
        ))}
      </section>
      <hr />
      <dl className="grid grid-cols-[1fr_auto] gap-y-2 [&>dd]:text-right [&>dd]:tabular-nums">
        <dt className="text-[var(--orbit-muted-foreground)]">Subtotal</dt>
        <dd>$172.40</dd>
        <dt className="text-[var(--orbit-muted-foreground)]">Delivery</dt>
        <dd>$10.00</dd>
        <dt className="font-semibold">Total</dt>
        <dd className="font-semibold">$182.40</dd>
      </dl>
      <hr />
      <section className="grid gap-3">
        <h3 className="font-semibold">Delivery</h3>
        <div>
          <p>Next day, before noon</p>
          <p className="text-[var(--orbit-muted-foreground)]">14 Harbour Street, Flat 3</p>
          <p className="text-[var(--orbit-muted-foreground)]">Leave with the neighbour if nobody is home.</p>
        </div>
      </section>
    </DialogBody>
    <DialogFooter>
      <DialogClose render={<Button variant="secondary" />}>Print slip</DialogClose>
      <DialogClose render={<Button />}>Mark as sent</DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

## Drawer next to a page you can use

Add `modal={false}` to `Dialog` for filters that update a list right away. From 768px up there is no overlay, the page scrolls and takes clicks, and a press on it leaves the drawer open. On phones it is still a normal sheet.

```tsx
const [status, setStatus] = useState(["Packing", "Sent"]);
const [days, setDays] = useState("30");
const [min, setMin] = useState("");
const [max, setMax] = useState("");
const shown = orders.filter((order) =>
  status.includes(order.status) && order.days <= Number(days) &&
  order.total >= Number(min || 0) && order.total <= Number(max || Infinity));

<Dialog modal={false}>
  <DialogTrigger render={<Button variant="outline" />}>
    <SlidersHorizontal aria-hidden /> Filters
  </DialogTrigger>
  <DialogContent layout="drawer" size="sm">
    <DialogHeader>
      <DialogTitle>Filters</DialogTitle>
    </DialogHeader>
    <DialogBody>
      <Field>
        <FieldSet render={<CheckboxGroup value={status} onValueChange={setStatus} />}>
          <FieldLegend>Status</FieldLegend>
          {statuses.map((name) => (
            <FieldItem key={name}>
              <Checkbox value={name} />
              <FieldLabel>{name}</FieldLabel>
              <span className="ml-auto text-sm tabular-nums max-md:leading-6 text-[var(--orbit-muted-foreground)]">
                {orders.filter((order) => order.status === name).length}
              </span>
            </FieldItem>
          ))}
        </FieldSet>
      </Field>
      <hr />
      <Field>
        <FieldLabel>Date</FieldLabel>
        <Select items={periods} value={days} onValueChange={(value) => value && setDays(value)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent title="Date">
            {periods.map((period) => (
              <SelectItem key={period.value} value={period.value}>{period.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <div role="group" aria-labelledby="order-total" className="grid gap-2">
        <p id="order-total" className="text-sm font-medium">Order total</p>
        <div className="flex items-center gap-2 text-sm text-[var(--orbit-muted-foreground)]">
          <Input inputMode="decimal" placeholder="Min" aria-label="Lowest total" value={min} onChange={(event) => setMin(event.target.value)} />
          <span className="shrink-0">to</span>
          <Input inputMode="decimal" placeholder="Max" aria-label="Highest total" value={max} onChange={(event) => setMax(event.target.value)} />
        </div>
      </div>
    </DialogBody>
    <DialogFooter>
      <Button variant="ghost" className="max-md:bg-[var(--orbit-secondary)]" onClick={clear}>Clear</Button>
      <DialogClose render={<Button />}>Show {shown.length} orders</DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>

<ul>{/* one row for each order in shown */}</ul>
```

## Header that stays put

Put long content in `DialogBody`. Then only the body scrolls: the header, footer, handle and close button stay where they are, on the phone sheet and on the desktop modal alike. Content fades out as it scrolls under the header and above the footer. Without a `DialogBody`, the whole dialog scrolls as one.

```tsx
<Dialog>
  <DialogTrigger render={<Button variant="outline" />}>Notification settings</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Notifications</DialogTitle>
      <DialogDescription>Choose what we tell you about.</DialogDescription>
    </DialogHeader>
    <DialogBody>
      {/* long content: only this part scrolls */}
      {topics.map((topic) => (
        <label key={topic.title}>…</label>
      ))}
    </DialogBody>
    <DialogFooter>
      <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
      <DialogClose render={<Button />}>Save</DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

## Form in a dialog

Wrap the header, body and footer in one `<form>`. It needs no classes: the header and the submit button stay put and only `DialogBody` scrolls, on the sheet and the modal alike. Any single wrapper element works the same way; with a second one in between, the whole dialog scrolls.

```tsx
const [open, setOpen] = useState(false);

<Dialog open={open} onOpenChange={setOpen}>
  <DialogTrigger render={<Button variant="outline" />}>New product</DialogTrigger>
  <DialogContent closeLabel="Close form">
    <form onSubmit={(event) => { event.preventDefault(); setOpen(false); }}>
      <DialogHeader>
        <DialogTitle>New product</DialogTitle>
        <DialogDescription>You can change all of this later.</DialogDescription>
      </DialogHeader>
      <DialogBody>
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input name="name" />
        </Field>
        {/* more fields: only this part scrolls */}
      </DialogBody>
      <DialogFooter>
        <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
        <Button type="submit">Save product</Button>
      </DialogFooter>
    </form>
  </DialogContent>
</Dialog>
```

## Long text

Long words, like an email address with no spaces, break onto the next line inside the dialog. Fields and inputs shrink to the dialog's width, so long content never makes the dialog wider or adds a sideways scrollbar.

```tsx
<DialogContent>
  <form className="grid gap-5">
    <DialogHeader>…</DialogHeader>
    <Field>
      <FieldLabel>Buyer email</FieldLabel>
      <Input defaultValue="rani.pratiwi.pesanan…@contohdomainpanjang.co.id" />
    </Field>
    <p><strong>{email}</strong> gets Premium for 1 month.</p>
    <DialogFooter>…</DialogFooter>
  </form>
</DialogContent>
```

## Custom handle and close button

The handle and close button are parts. Restyle them, hide them, or put your own in their place.

```tsx
<DialogContent showCloseButton={false} showHandle={false}>
  <DialogHandle className="h-9">
    <div className="h-2 w-16 rounded-full bg-[var(--orbit-primary)]" />
  </DialogHandle>
  …
  <DialogCloseButton label="Dismiss" className="bg-[var(--orbit-primary)] text-white" />
</DialogContent>
```

## Installation

```bash
npx glass-orbit add dialog
```

## Usage

```tsx
import { Button } from "@/components/glass-orbit/button"
import {
  Dialog, DialogTrigger, DialogContent, DialogHeader, DialogBody,
  DialogTitle, DialogDescription, DialogFooter, DialogClose,
} from "@/components/glass-orbit/dialog"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `layout` | `"responsive" \| "sheet" \| "modal" \| "drawer"` | where the content sits (default responsive). drawer is a sheet on phones and a full-height side panel from 768px up |
| `side` | `"right" \| "left"` | the edge a drawer sits on from 768px up (default right); other layouts ignore it |
| `variant` | `"glass" \| "solid"` | surface style (default glass) |
| `size` | `"sm" \| "default" \| "lg"` | modal width, or drawer width (320, 420 or 600px); the sheet is always full width |
| `showHandle` | `boolean` | render the default drag handle (default true) |
| `showCloseButton` | `boolean` | render the default close button (default true) |
| `closeLabel` | `string` | label of the default close button for screen readers (default "Close") |
| `swipeToClose` | `boolean` | swipe the sheet down by its handle (a 44px-tall strip) or its header to close it (default true) |
| `Dialog modal` | `boolean` | false on a drawer: no overlay and a usable page from 768px up; on phones the sheet stays modal (default true) |
| `Dialog disablePointerDismissal` | `boolean` | a press outside does not close it (default false, and true for a drawer with modal={false} from 768px up) |
| `--orbit-drawer-overlay` | `CSS variable` | colour over the page behind a drawer, from 768px up (default: half of --orbit-overlay) |
| `DialogBody` | `part` | scrolling area for long content; with it, header and footer stay in place while the body scrolls, and content fades out as it scrolls under the header and above the footer. It can sit directly in DialogContent or in one wrapper, such as a form |
| `DialogHandle` | `part` | the grab bar; pass className or children to change it |
| `DialogCloseButton` | `part` | round close button (44px mobile, 36px desktop); pass className, label or an icon as children |
