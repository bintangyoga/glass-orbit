# ResponsiveSheet is now Dialog

Dialog already is a bottom sheet on phones and a centered modal on desktop, so there is one component to import instead of two.

Docs: https://orbit.bintangyoga.dev/docs/components/responsive-sheet

- Add: `npx glass-orbit add responsive-sheet`
- Import from: `@/components/glass-orbit/responsive-sheet` (use the project's own components alias)
- Brings along: `dialog`

Exports of `responsive-sheet.tsx`:

- Components and helpers: `ResponsiveSheet`, `ResponsiveSheetTrigger`, `ResponsiveSheetContent`, `ResponsiveSheetHeader`, `ResponsiveSheetFooter`, `ResponsiveSheetTitle`, `ResponsiveSheetDescription`, `ResponsiveSheetClose`

## Moving over

Existing ResponsiveSheet imports keep working: they use Dialog underneath. To switch, rename the parts.

```
// before
import { ResponsiveSheet, ResponsiveSheetContent } from "@/components/glass-orbit/responsive-sheet"

// after
import { Dialog, DialogContent } from "@/components/glass-orbit/dialog"
```

The old `variant="default"` is `variant="solid"` on Dialog. Dialog adds a swipe-down handle, a larger close button, and `layout` to keep it a sheet or a modal everywhere.
