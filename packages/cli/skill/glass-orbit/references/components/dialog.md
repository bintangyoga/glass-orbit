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

`layout="responsive"` is the default. Use `"sheet"` to keep the bottom sheet on every screen, or `"modal"` for a centered modal everywhere.

```tsx
<DialogContent layout="sheet">…</DialogContent>
<DialogContent layout="modal">…</DialogContent>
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
| `layout` | `"responsive" \| "sheet" \| "modal"` | where the content sits (default responsive) |
| `variant` | `"glass" \| "solid"` | surface style (default glass) |
| `size` | `"sm" \| "default" \| "lg"` | modal width; the sheet is always full width |
| `showHandle` | `boolean` | render the default drag handle (default true) |
| `showCloseButton` | `boolean` | render the default close button (default true) |
| `closeLabel` | `string` | label of the default close button for screen readers (default "Close") |
| `swipeToClose` | `boolean` | swipe the sheet down by its handle (a 44px-tall strip) or its header to close it (default true) |
| `DialogBody` | `part` | scrolling area for long content; with it, header and footer stay in place while the body scrolls, and content fades out as it scrolls under the header and above the footer. It can sit directly in DialogContent or in one wrapper, such as a form |
| `DialogHandle` | `part` | the grab bar; pass className or children to change it |
| `DialogCloseButton` | `part` | round close button (44px mobile, 36px desktop); pass className, label or an icon as children |
