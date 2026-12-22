# Toast

Call toast() from anywhere. Full width at the bottom on phones, a glass stack in the corner from 768px up. Built on Base UI Toast.

Docs: https://orbit.bintangyoga.dev/docs/components/toast

- Add: `npx glass-orbit add toast`
- Import from: `@/components/glass-orbit/toast` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`, `class-variance-authority`, `lucide-react`

Exports of `toast.tsx`:

- Components and helpers: `Toaster`, `ToastProvider`, `ToastViewport`, `ToastItem`, `toast`, `toastManager`, `useToasts`

## Types

```tsx
toast("Copied to the clipboard")
toast.success("Code created", { description: "AB12-CD34 is active for 30 days" })
toast.error("Upload failed", { description: "Row 4 has no email" })
toast.warning("3 codes expire tomorrow")
toast.info("Export started")
```

## Action and promise

```tsx
toast("Code deactivated", { action: { label: "Undo", onClick: undo } })

// Pressing the action closes the toast; preventDefault() keeps it open
toast("Export ready", {
  action: { label: "Copy link", onClick: (event) => { event.preventDefault(); copy() } },
})

toast.promise(save(), {
  loading: "Saving…",
  success: "Saved",
  error: "Could not save",
})
```

## Above a bar at the bottom

A fixed [Bottom Navigation](bottom-navigation.md) needs nothing: toasts sit 12px above it while it shows. For another bar, such as a sticky checkout button, set `--orbit-toast-offset` to the extra space you need.

```tsx
<Toaster className="[--orbit-toast-offset:4.5rem] md:[--orbit-toast-offset:0px]" />
```

## Installation

```bash
npx glass-orbit add toast
```

## Usage

```tsx
// once, near the root of your app
import { Toaster } from "@/components/glass-orbit/toast"
<Toaster />

// anywhere
import { toast } from "@/components/glass-orbit/toast"
toast.success("Saved")
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `toast(title, options)` | `string id` | also .success .error .warning .info; options: description, action, timeout, priority, id |
| `options.action` | `{ label, onClick }` | one button; pressing it closes the toast, unless onClick calls event.preventDefault() or replaces this toast by its id |
| `toast.promise(promise, { loading, success, error })` | `Promise` | a loading toast that turns into success or error |
| `toast.dismiss(id?) / toast.update(id, title, options)` | `void` | close one or all / change one that is showing |
| `Toaster position` | `"bottom-right" \| "bottom-center"` | from 768px up; phones are always full width at the bottom |
| `Toaster variant / limit / timeout` | `"glass" \| "solid" / number / ms` | default glass, 3, 5000 |
| `--orbit-toast-offset` | `CSS length` | extra space under the toasts, default 0px |
| `ToastProvider, ToastViewport, ToastItem, useToasts` | `parts` | for your own toast UI |
