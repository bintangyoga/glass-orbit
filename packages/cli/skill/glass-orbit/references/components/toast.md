# Toast

Call toast() from anywhere. Full width at the bottom on phones, a glass stack in the corner from 640px up. Built on Base UI Toast.

Docs: https://orbit.bintangyoga.dev/docs/components/toast

- Add: `npx glass-orbit add toast`
- Import from: `@/components/glass-orbit/toast` (use the project's own components alias)
- Brings along: `utils`, `depth`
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

toast.promise(save(), {
  loading: "Saving…",
  success: "Saved",
  error: "Could not save",
})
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
| `toast.promise(promise, { loading, success, error })` | `Promise` | a loading toast that turns into success or error |
| `toast.dismiss(id?) / toast.update(id, title, options)` | `void` | close one or all / change one that is showing |
| `Toaster position` | `"bottom-right" \| "bottom-center"` | from 640px up; phones are always full width at the bottom |
| `Toaster variant / limit / timeout` | `"glass" \| "solid" / number / ms` | default glass, 3, 5000 |
| `ToastProvider, ToastViewport, ToastItem, useToasts` | `parts` | for your own toast UI |
