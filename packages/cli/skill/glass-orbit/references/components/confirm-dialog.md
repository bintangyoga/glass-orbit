# Confirm Dialog

Asks before something happens. A bottom sheet with two full-width buttons on phones, a small centered modal from 768px up.

Docs: https://orbit.bintangyoga.dev/docs/components/confirm-dialog

- Add: `npx glass-orbit add confirm-dialog`
- Import from: `@/components/glass-orbit/confirm-dialog` (use the project's own components alias)
- Brings along: `utils`, `dialog`, `button`
- npm packages: `@base-ui/react`

Exports of `confirm-dialog.tsx`:

- Components and helpers: `ConfirmDialog`, `ConfirmDialogTrigger`, `ConfirmDialogContent`, `ConfirmDialogHeader`, `ConfirmDialogIcon`, `ConfirmDialogTitle`, `ConfirmDialogDescription`, `ConfirmDialogFooter`, `ConfirmDialogCancel`, `ConfirmDialogAction`

## Default

`tone="destructive"` gives a red confirm button and starts the focus on Cancel. A tap outside does nothing; Cancel, Escape and swiping the sheet down all mean Cancel.

```tsx
<ConfirmDialog tone="destructive" onConfirm={() => deleteCatalogue(id)}>
  <ConfirmDialogTrigger render={<Button variant="outline" />}>Delete</ConfirmDialogTrigger>
  <ConfirmDialogContent>
    <ConfirmDialogHeader>
      <ConfirmDialogIcon><Trash2 /></ConfirmDialogIcon>
      <ConfirmDialogTitle>Delete “Spring catalogue”?</ConfirmDialogTitle>
      <ConfirmDialogDescription>
        24 files and their comments are removed for everyone. You can’t undo this.
      </ConfirmDialogDescription>
    </ConfirmDialogHeader>
    <ConfirmDialogFooter>
      <ConfirmDialogCancel>Cancel</ConfirmDialogCancel>
      <ConfirmDialogAction>Delete catalogue</ConfirmDialogAction>
    </ConfirmDialogFooter>
  </ConfirmDialogContent>
</ConfirmDialog>
```

## Default tone

For a step that is safe but worth a second look. Focus starts on the confirm button. The icon is optional in both tones.

```tsx
<ConfirmDialog onConfirm={publish}>
  <ConfirmDialogTrigger render={<Button />}>Publish</ConfirmDialogTrigger>
  <ConfirmDialogContent>
    <ConfirmDialogHeader>
      <ConfirmDialogTitle>Publish 12 changes?</ConfirmDialogTitle>
      <ConfirmDialogDescription>Customers see the new prices right away.</ConfirmDialogDescription>
    </ConfirmDialogHeader>
    <ConfirmDialogFooter>
      <ConfirmDialogCancel>Not now</ConfirmDialogCancel>
      <ConfirmDialogAction>Publish</ConfirmDialogAction>
    </ConfirmDialogFooter>
  </ConfirmDialogContent>
</ConfirmDialog>
```

## Loading

Return a Promise from `onConfirm`. Until it settles the confirm button shows a spinner and its `loadingText`, and the dialog can't be closed. It closes when the Promise resolves and stays open when it rejects, so you can say what went wrong; the error is also logged to the console. In this demo the first try fails.

```tsx
const [error, setError] = useState("");

<ConfirmDialog
  tone="destructive"
  onOpenChange={() => setError("")}
  onConfirm={async () => {
    setError("");
    try {
      await cancelOrder(1042);
    } catch (reason) {
      setError("That didn’t work. Try again.");
      throw reason; // a rejected Promise keeps the dialog open
    }
  }}
>
  <ConfirmDialogTrigger render={<Button variant="outline" />}>Cancel order</ConfirmDialogTrigger>
  <ConfirmDialogContent>
    <ConfirmDialogHeader>
      <ConfirmDialogIcon><Ban /></ConfirmDialogIcon>
      <ConfirmDialogTitle>Cancel this order?</ConfirmDialogTitle>
      <ConfirmDialogDescription>Order 1042 stops and the payment goes back to the buyer.</ConfirmDialogDescription>
    </ConfirmDialogHeader>
    {error && <p role="alert" className="text-sm font-medium text-[var(--orbit-destructive)]">{error}</p>}
    <ConfirmDialogFooter>
      <ConfirmDialogCancel>Keep order</ConfirmDialogCancel>
      <ConfirmDialogAction loadingText="Cancelling…">Cancel order</ConfirmDialogAction>
    </ConfirmDialogFooter>
  </ConfirmDialogContent>
</ConfirmDialog>
```

```tsx
// Or control it yourself, e.g. with a mutation. Then you close it too.
<ConfirmDialog
  open={open}
  onOpenChange={setOpen}
  loading={mutation.isPending}
  onConfirm={() => mutation.mutate(id, { onSuccess: () => setOpen(false) })}
>
```

## Type a name to confirm

Anything can sit between the header and the footer. Here the confirm button stays `disabled` until the name matches, and `initialFocus` starts in the field.

```tsx
const [name, setName] = useState("");
const inputRef = useRef<HTMLInputElement>(null);

<ConfirmDialog tone="destructive" onOpenChange={() => setName("")} onConfirm={deleteWorkspace}>
  <ConfirmDialogTrigger render={<Button variant="outline" />}>Delete workspace</ConfirmDialogTrigger>
  <ConfirmDialogContent initialFocus={inputRef}>
    <ConfirmDialogHeader>
      <ConfirmDialogTitle>Delete this workspace?</ConfirmDialogTitle>
      <ConfirmDialogDescription>Type north-studio to confirm.</ConfirmDialogDescription>
    </ConfirmDialogHeader>
    <Input
      ref={inputRef}
      aria-label="Workspace name"
      autoComplete="off"
      autoCapitalize="none"
      value={name}
      onChange={(event) => setName(event.target.value)}
    />
    <ConfirmDialogFooter>
      <ConfirmDialogCancel>Cancel</ConfirmDialogCancel>
      <ConfirmDialogAction disabled={name !== "north-studio"}>Delete workspace</ConfirmDialogAction>
    </ConfirmDialogFooter>
  </ConfirmDialogContent>
</ConfirmDialog>
```

## Layout and glass

`layout="responsive"` is the default. `"sheet"` and `"modal"` keep one form at every width, and `glass={false}` gives a solid surface.

```tsx
<ConfirmDialogContent layout="sheet">…</ConfirmDialogContent>
<ConfirmDialogContent layout="modal">…</ConfirmDialogContent>
<ConfirmDialogContent glass={false}>…</ConfirmDialogContent>
```

## Installation

```bash
npx glass-orbit add confirm-dialog
```

## Usage

```tsx
import {
  ConfirmDialog, ConfirmDialogTrigger, ConfirmDialogContent, ConfirmDialogHeader, ConfirmDialogIcon,
  ConfirmDialogTitle, ConfirmDialogDescription, ConfirmDialogFooter, ConfirmDialogCancel, ConfirmDialogAction,
} from "@/components/glass-orbit/confirm-dialog"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `ConfirmDialog tone` | `"default" \| "destructive"` | Colour of the icon and the confirm button, and where the focus starts. |
| `ConfirmDialog onConfirm` | `() => unknown` | Runs when the confirm button is pressed, then the dialog closes. Return a Promise to keep it open and busy until it settles. |
| `ConfirmDialog loading` | `boolean` | Set the busy state yourself. The dialog then doesn't close by itself after confirming, unless onConfirm returns a Promise: close it with open. |
| `ConfirmDialog open / defaultOpen / onOpenChange` | `Base UI Alert Dialog props` | Open it from code, for example from a menu item, without a trigger. |
| `ConfirmDialogContent layout` | `"responsive" \| "sheet" \| "modal"` | Sheet on phones and modal from 768px up, or one form at every width. |
| `ConfirmDialogContent glass` | `boolean` | Glass or solid surface. |
| `ConfirmDialogContent variant` | `"glass" \| "solid"` | The same choice, named as in Dialog. |
| `ConfirmDialogContent size` | `"sm" \| "default" \| "lg"` | Modal width: sm is 384px. The sheet is always full width. |
| `ConfirmDialogContent initialFocus` | `ref \| function \| boolean` | Start the focus somewhere else, such as a field. |
| `ConfirmDialogContent showHandle / swipeToClose` | `boolean` | The grab bar on the sheet, and closing by pulling it down. |
| `ConfirmDialogIcon` | `part` | An icon in a tinted circle beside the title. Leave it out for text only. |
| `ConfirmDialogCancel` | `Button props` | Closes without confirming. variant defaults to "outline", the label to "Cancel". |
| `ConfirmDialogAction` | `Button props` | The confirm button, with loadingText, disabled, variant, size and render. Call event.preventDefault() in its onClick to skip confirming. |
