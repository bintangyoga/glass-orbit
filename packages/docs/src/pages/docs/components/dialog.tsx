import { useState } from "react";
import { Package, SlidersHorizontal } from "lucide-react";
import { Badge } from "@registry/badge";
import { Button } from "@registry/button";
import { Checkbox, CheckboxGroup } from "@registry/checkbox";
import { Field, FieldDescription, FieldItem, FieldLabel, FieldLegend, FieldSet } from "@registry/field";
import { Input } from "@registry/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@registry/select";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHandle,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@registry/dialog";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const example = `<Dialog>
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
</Dialog>`;

const fixedHeaderExample = `<Dialog>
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
</Dialog>`;

const LONG_EMAIL = "rani.pratiwi.pesanan.desember.2026.untuk.kado.ulang.tahun@contohdomainpanjang.co.id";

const longTextExample = `<DialogContent>
  <form className="grid gap-5">
    <DialogHeader>…</DialogHeader>
    <Field>
      <FieldLabel>Buyer email</FieldLabel>
      <Input defaultValue="rani.pratiwi.pesanan…@contohdomainpanjang.co.id" />
    </Field>
    <p><strong>{email}</strong> gets Premium for 1 month.</p>
    <DialogFooter>…</DialogFooter>
  </form>
</DialogContent>`;

const formExample = `const [open, setOpen] = useState(false);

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
</Dialog>`;

const orderExample = `<Dialog>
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
</Dialog>`;

const filtersExample = `const [status, setStatus] = useState(["Packing", "Sent"]);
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

<ul>{/* one row for each order in shown */}</ul>`;

const productFields = ["Name", "SKU", "Brand", "Category", "Price", "Stock", "Weight", "Length", "Width", "Height"];

const topics = [
  { title: "New orders", text: "When someone places an order in one of your stores." },
  { title: "Payments", text: "When a payment comes in, fails or is refunded." },
  { title: "Low stock", text: "When a product drops below its minimum stock." },
  { title: "Returns", text: "When a customer asks to return an item." },
  { title: "Reviews", text: "When a customer leaves a new review." },
  { title: "Chat messages", text: "When a buyer sends you a message." },
  { title: "Shipping updates", text: "When a parcel is picked up, delayed or delivered." },
  { title: "Price changes", text: "When a marketplace changes a fee or a price rule." },
  { title: "Promotions", text: "When a campaign you joined starts or ends." },
  { title: "Daily summary", text: "One message each morning with yesterday's sales." },
  { title: "Weekly report", text: "A short report every Monday." },
  { title: "Team activity", text: "When someone on your team changes a product." },
];

export default function DialogPage() {
  return (
    <DocPage
      usage={{ use: ["A confirmation or a short form that needs full attention", "Anything that should be a bottom sheet on phones", "Details or filters next to a list: layout=\"drawer\""], avoid: ["Long pages of content: use a real page", "Hints and small menus: use Popover or Dropdown Menu"] }}
      accessibility={["Focus moves into the dialog when it opens and returns to the trigger when it closes.", "Escape closes it; the sheet also closes with a swipe down.", "DialogTitle names the dialog for screen readers.", "A drawer with modal={false} leaves the page usable from 768px up: Tab can leave the panel and a press on the page does not close it. Escape and the close button do."]}
      title="Dialog"
      description="One component for both screens. Import Dialog once: it is a bottom sheet on phones that you can swipe down to close, and a centered modal from 768px up, with the same parts and the same code."
    >
      <DocSection
        title="Default"
        description="Open it on a phone, or make the window narrower than 768px, to see the sheet."
      >
        <ComponentPreview code={example}>
          <Dialog>
            <DialogTrigger render={<Button />}>Edit profile</DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit profile</DialogTitle>
                <DialogDescription>Changes are saved to your account.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-3">
                <label className="grid gap-1.5 text-sm font-medium">
                  Name
                  <Input defaultValue="Rani Pratiwi" />
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  Username
                  <Input defaultValue="@rani" />
                </label>
              </div>
              <DialogFooter>
                <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
                <DialogClose render={<Button />}>Save changes</DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Layout"
        description={
          <>
            <code>layout="responsive"</code> is the default. Use <code>"sheet"</code> to keep the
            bottom sheet on every screen, <code>"modal"</code> for a centered modal everywhere, or{" "}
            <code>"drawer"</code> for a panel on the side of the screen from 768px up.
          </>
        }
      >
        <ComponentPreview
          code={`<DialogContent layout="sheet">…</DialogContent>
<DialogContent layout="modal">…</DialogContent>`}
        >
          {(["sheet", "modal"] as const).map((layout) => (
            <Dialog key={layout}>
              <DialogTrigger render={<Button variant="glass" />}>Always {layout}</DialogTrigger>
              <DialogContent layout={layout}>
                <DialogHeader>
                  <DialogTitle>Always a {layout}</DialogTitle>
                  <DialogDescription>
                    This one stays a {layout} at every screen size.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose render={<Button />}>Done</DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          ))}
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Drawer"
        description={
          <>
            <code>layout="drawer"</code> is a full-height panel on the right edge from 768px up, and the same bottom sheet
            as always on phones. <code>side="left"</code> puts it on the other edge, and <code>size</code> sets the width:
            320, 420 (default) or 600px. The page behind is dimmed half as much as behind a modal and not blurred; change
            that with <code>--orbit-drawer-overlay</code>. Put the content in <code>DialogBody</code> and the header and
            footer stay in place; the footer sits at the bottom edge, also when the content is short.
          </>
        }
      >
        <ComponentPreview code={orderExample}>
          <OrderDrawerDemo />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Drawer next to a page you can use"
        description={
          <>
            Add <code>modal={"{false}"}</code> to <code>Dialog</code> for filters that update a list right away. From 768px
            up there is no overlay, the page scrolls and takes clicks, and a press on it leaves the drawer open. On phones
            it is still a normal sheet.
          </>
        }
      >
        <ComponentPreview code={filtersExample}>
          <FiltersDrawerDemo />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Header that stays put"
        description={
          <>
            Put long content in <code>DialogBody</code>. Then only the body scrolls: the header,
            footer, handle and close button stay where they are, on the phone sheet and on the
            desktop modal alike. Content fades out as it scrolls under the header and above the footer. Without a{" "}
            <code>DialogBody</code>, the whole dialog scrolls as one.
          </>
        }
      >
        <ComponentPreview code={fixedHeaderExample}>
          <FixedHeaderDemo />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Form in a dialog"
        description={
          <>
            Wrap the header, body and footer in one <code>&lt;form&gt;</code>. It needs no classes: the header and the
            submit button stay put and only <code>DialogBody</code> scrolls, on the sheet and the modal alike. Any single
            wrapper element works the same way; with a second one in between, the whole dialog scrolls.
          </>
        }
      >
        <ComponentPreview code={formExample}>
          <FormDemo />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Long text"
        description="Long words, like an email address with no spaces, break onto the next line inside the dialog. Fields and inputs shrink to the dialog's width, so long content never makes the dialog wider or adds a sideways scrollbar."
      >
        <ComponentPreview code={longTextExample}>
          <LongTextDemo />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Custom handle and close button"
        description="The handle and close button are parts. Restyle them, hide them, or put your own in their place."
      >
        <ComponentPreview
          code={`<DialogContent showCloseButton={false} showHandle={false}>
  <DialogHandle className="h-9">
    <div className="h-2 w-16 rounded-full bg-[var(--orbit-primary)]" />
  </DialogHandle>
  …
  <DialogCloseButton label="Dismiss" className="bg-[var(--orbit-primary)] text-white" />
</DialogContent>`}
        >
          <CustomPartsDemo />
        </ComponentPreview>
      </DocSection>

      <InstallSection name="dialog" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Button } from "@/components/glass-orbit/button"
import {
  Dialog, DialogTrigger, DialogContent, DialogHeader, DialogBody,
  DialogTitle, DialogDescription, DialogFooter, DialogClose,
} from "@/components/glass-orbit/dialog"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "layout", type: '"responsive" | "sheet" | "modal" | "drawer"', description: "where the content sits (default responsive). drawer is a sheet on phones and a full-height side panel from 768px up" },
          { name: "side", type: '"right" | "left"', description: "the edge a drawer sits on from 768px up (default right); other layouts ignore it" },
          { name: "variant", type: '"glass" | "solid"', description: "surface style (default glass)" },
          { name: "size", type: '"sm" | "default" | "lg"', description: "modal width, or drawer width (320, 420 or 600px); the sheet is always full width" },
          { name: "showHandle", type: "boolean", description: "render the default drag handle (default true)" },
          { name: "showCloseButton", type: "boolean", description: "render the default close button (default true)" },
          { name: "closeLabel", type: "string", description: 'label of the default close button for screen readers (default "Close")' },
          { name: "swipeToClose", type: "boolean", description: "swipe the sheet down by its handle (a 44px-tall strip) or its header to close it (default true)" },
          { name: "Dialog modal", type: "boolean", description: "false on a drawer: no overlay and a usable page from 768px up; on phones the sheet stays modal (default true)" },
          { name: "Dialog disablePointerDismissal", type: "boolean", description: "a press outside does not close it (default false, and true for a drawer with modal={false} from 768px up)" },
          { name: "--orbit-drawer-overlay", type: "CSS variable", description: "colour over the page behind a drawer, from 768px up (default: half of --orbit-overlay)" },
          { name: "DialogBody", type: "part", description: "scrolling area for long content; with it, header and footer stay in place while the body scrolls, and content fades out as it scrolls under the header and above the footer. It can sit directly in DialogContent or in one wrapper, such as a form" },
          { name: "DialogHandle", type: "part", description: "the grab bar; pass className or children to change it" },
          { name: "DialogCloseButton", type: "part", description: "round close button (44px mobile, 36px desktop); pass className, label or an icon as children" },
        ]}
      />
    </DocPage>
  );
}

const orderItems = [
  { name: "Canvas tote", detail: "Natural, 2 pieces", price: "$58.00" },
  { name: "Enamel mug", detail: "Forest green, 1 piece", price: "$18.40" },
  { name: "Wool blanket", detail: "Oat, 1 piece", price: "$96.00" },
];

const muted = "text-[var(--orbit-muted-foreground)]";

function OrderDrawerDemo() {
  return (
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
              <p className={muted}>ada@example.com</p>
            </div>
          </section>
          <hr />
          <section className="grid gap-3">
            <div className="flex items-baseline justify-between">
              <h3 className="font-semibold">Items</h3>
              <span className={muted}>4 pieces</span>
            </div>
            {orderItems.map((item) => (
              <div key={item.name} className="flex items-center gap-3">
                <span
                  className={`flex size-11 shrink-0 items-center justify-center rounded-[var(--orbit-radius)] bg-[var(--orbit-muted)] ${muted}`}
                >
                  <Package className="size-5" aria-hidden />
                </span>
                <span className="grid min-w-0 flex-1">
                  <span className="font-medium">{item.name}</span>
                  <span className={muted}>{item.detail}</span>
                </span>
                <span className="tabular-nums">{item.price}</span>
              </div>
            ))}
          </section>
          <hr />
          <dl className="grid grid-cols-[1fr_auto] gap-y-2 [&>dd]:text-right [&>dd]:tabular-nums">
            <dt className={muted}>Subtotal</dt>
            <dd>$172.40</dd>
            <dt className={muted}>Delivery</dt>
            <dd>$10.00</dd>
            <dt className="font-semibold">Total</dt>
            <dd className="font-semibold">$182.40</dd>
          </dl>
          <hr />
          <section className="grid gap-3">
            <h3 className="font-semibold">Delivery</h3>
            <div>
              <p>Next day, before noon</p>
              <p className={muted}>14 Harbour Street, Flat 3</p>
              <p className={muted}>Leave with the neighbour if nobody is home.</p>
            </div>
          </section>
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>Print slip</DialogClose>
          <DialogClose render={<Button />}>Mark as sent</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const orderStatuses = ["Packing", "Sent", "Returned", "Cancelled"];
const statusVariant: Record<string, "warning" | "success" | "neutral"> = { Packing: "warning", Sent: "success" };
const orders = [
  { id: 1042, name: "Ada Park", status: "Packing", total: 182.4, days: 1 },
  { id: 1041, name: "Noor Hadi", status: "Sent", total: 64, days: 2 },
  { id: 1040, name: "Leo Marsh", status: "Packing", total: 23.5, days: 3 },
  { id: 1039, name: "Mina Sato", status: "Sent", total: 118, days: 6 },
  { id: 1038, name: "Ivo Brandt", status: "Sent", total: 41.2, days: 9 },
  { id: 1037, name: "Tess Olin", status: "Returned", total: 75, days: 12 },
  { id: 1036, name: "Ben Kerr", status: "Sent", total: 210, days: 15 },
  { id: 1035, name: "Gia Rossi", status: "Sent", total: 36.9, days: 21 },
  { id: 1034, name: "Noor Hadi", status: "Sent", total: 88, days: 27 },
];
const periods = [
  { value: "7", label: "Last 7 days" },
  { value: "14", label: "Last 14 days" },
  { value: "30", label: "Last 30 days" },
];

function FiltersDrawerDemo() {
  const [status, setStatus] = useState(["Packing", "Sent"]);
  const [days, setDays] = useState("30");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const shown = orders.filter(
    (order) =>
      status.includes(order.status) &&
      order.days <= Number(days) &&
      order.total >= Number(min || 0) &&
      order.total <= Number(max || Infinity)
  );
  const clear = () => {
    setStatus(orderStatuses);
    setDays("30");
    setMin("");
    setMax("");
  };
  return (
    <div className="grid w-full max-w-sm gap-3">
      <div className="flex items-center justify-between">
        <p className="font-semibold">Orders</p>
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
                  {orderStatuses.map((name) => (
                    <FieldItem key={name}>
                      <Checkbox value={name} />
                      <FieldLabel>{name}</FieldLabel>
                      <span className={`ml-auto text-sm tabular-nums max-md:leading-6 ${muted}`}>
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
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent title="Date">
                    {periods.map((period) => (
                      <SelectItem key={period.value} value={period.value}>
                        {period.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <div role="group" aria-labelledby="order-total" className="grid gap-2">
                <p id="order-total" className="text-sm font-medium">
                  Order total
                </p>
                <div className={`flex items-center gap-2 text-sm ${muted}`}>
                  <Input
                    inputMode="decimal"
                    placeholder="Min"
                    aria-label="Lowest total"
                    value={min}
                    onChange={(event) => setMin(event.target.value)}
                  />
                  <span className="shrink-0">to</span>
                  <Input
                    inputMode="decimal"
                    placeholder="Max"
                    aria-label="Highest total"
                    value={max}
                    onChange={(event) => setMax(event.target.value)}
                  />
                </div>
              </div>
            </DialogBody>
            <DialogFooter>
              <Button variant="ghost" className="max-md:bg-[var(--orbit-secondary)]" onClick={clear}>
                Clear
              </Button>
              <DialogClose render={<Button />}>Show {shown.length} orders</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <ul className="grid divide-y divide-[var(--orbit-border)] rounded-[var(--orbit-radius)] border border-[var(--orbit-border)] text-sm">
        {shown.map((order) => (
          <li key={order.id} className="flex items-center gap-3 px-3 py-2.5">
            <span className="tabular-nums">{order.id}</span>
            <span className="min-w-0 flex-1 truncate">{order.name}</span>
            <Badge variant={statusVariant[order.status] ?? "neutral"}>{order.status}</Badge>
          </li>
        ))}
        {shown.length === 0 && <li className={`px-3 py-2.5 ${muted}`}>No orders match.</li>}
      </ul>
    </div>
  );
}

function CustomPartsDemo() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Custom parts</DialogTrigger>
      <DialogContent showCloseButton={false} showHandle={false}>
        <DialogHandle className="h-9">
          <div className="h-2 w-16 rounded-full bg-[var(--orbit-primary)]" />
        </DialogHandle>
        <DialogHeader>
          <DialogTitle>Your own handle</DialogTitle>
          <DialogDescription>Both parts here are restyled with className.</DialogDescription>
        </DialogHeader>
        <DialogCloseButton
          label="Dismiss"
          className="border-transparent bg-[var(--orbit-primary)] text-[var(--orbit-primary-foreground)] hover:bg-[var(--orbit-primary)]"
        />
      </DialogContent>
    </Dialog>
  );
}

function FixedHeaderDemo() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Notification settings</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Notifications</DialogTitle>
          <DialogDescription>Choose what we tell you about. Scroll the list: this header stays.</DialogDescription>
        </DialogHeader>
        <DialogBody className="gap-2">
          {topics.map((topic, index) => (
            <label
              key={topic.title}
              className="flex min-h-11 cursor-pointer items-start gap-3 rounded-[var(--orbit-radius)] border border-[var(--orbit-border)] p-3 text-sm"
            >
              <input
                type="checkbox"
                defaultChecked={index < 4}
                className="mt-0.5 size-4 shrink-0 accent-[var(--orbit-primary)]"
              />
              <span className="grid gap-0.5">
                <span className="font-medium text-[var(--orbit-foreground)]">{topic.title}</span>
                <span className="text-[var(--orbit-muted-foreground)]">{topic.text}</span>
              </span>
            </label>
          ))}
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
          <DialogClose render={<Button />}>Save</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function FormDemo() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>New product</DialogTrigger>
      <DialogContent closeLabel="Close form">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setOpen(false);
          }}
        >
          <DialogHeader>
            <DialogTitle>New product</DialogTitle>
            <DialogDescription>You can change all of this later.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            {productFields.map((label) => (
              <Field key={label}>
                <FieldLabel>{label}</FieldLabel>
                <Input name={label.toLowerCase()} />
              </Field>
            ))}
          </DialogBody>
          <DialogFooter>
            <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
            <Button type="submit">Save product</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function LongTextDemo() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Long email</DialogTrigger>
      <DialogContent>
        <form className="grid gap-5" onSubmit={(event) => event.preventDefault()}>
          <DialogHeader>
            <DialogTitle>Create code</DialogTitle>
            <DialogDescription>One code per order. Only the account with this email can redeem it.</DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel>Buyer email</FieldLabel>
            <Input type="email" defaultValue={LONG_EMAIL} />
            <FieldDescription>The Google account they sign in with</FieldDescription>
          </Field>
          <div className="rounded-[var(--orbit-radius)] border border-dashed border-[var(--orbit-border)] p-3 text-sm">
            <p className="text-xs text-[var(--orbit-muted-foreground)]">Preview</p>
            <p className="mt-1">
              <strong>{LONG_EMAIL}</strong> gets Premium for 1 month, redeemable until 20 Dec 2026.
            </p>
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
            <DialogClose render={<Button />}>Create code</DialogClose>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
