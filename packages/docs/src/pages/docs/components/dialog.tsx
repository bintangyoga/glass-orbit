import { useState } from "react";
import { Button } from "@registry/button";
import { Field, FieldDescription, FieldLabel } from "@registry/field";
import { Input } from "@registry/input";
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
      usage={{ use: ["A confirmation or a short form that needs full attention", "Anything that should be a bottom sheet on phones"], avoid: ["Long pages of content: use a real page", "Hints and small menus: use Popover or Dropdown Menu"] }}
      accessibility={["Focus moves into the dialog when it opens and returns to the trigger when it closes.", "Escape closes it; the sheet also closes with a swipe down.", "DialogTitle names the dialog for screen readers."]}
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
            bottom sheet on every screen, or <code>"modal"</code> for a centered modal everywhere.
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
          { name: "layout", type: '"responsive" | "sheet" | "modal"', description: "where the content sits (default responsive)" },
          { name: "variant", type: '"glass" | "solid"', description: "surface style (default glass)" },
          { name: "size", type: '"sm" | "default" | "lg"', description: "modal width; the sheet is always full width" },
          { name: "showHandle", type: "boolean", description: "render the default drag handle (default true)" },
          { name: "showCloseButton", type: "boolean", description: "render the default close button (default true)" },
          { name: "closeLabel", type: "string", description: 'label of the default close button for screen readers (default "Close")' },
          { name: "swipeToClose", type: "boolean", description: "swipe the sheet down by its handle (a 44px-tall strip) or its header to close it (default true)" },
          { name: "DialogBody", type: "part", description: "scrolling area for long content; with it, header and footer stay in place while the body scrolls, and content fades out as it scrolls under the header and above the footer. It can sit directly in DialogContent or in one wrapper, such as a form" },
          { name: "DialogHandle", type: "part", description: "the grab bar; pass className or children to change it" },
          { name: "DialogCloseButton", type: "part", description: "round close button (44px mobile, 36px desktop); pass className, label or an icon as children" },
        ]}
      />
    </DocPage>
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
