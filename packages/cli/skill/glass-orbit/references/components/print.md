# Print

Layouts for paper: code cards, packing slips and shipping labels. Each one shows a preview on screen and prints alone, at its real size.

Docs: https://orbit.bintangyoga.dev/docs/components/print

- Add: `npx glass-orbit add print`
- Import from: `@/components/glass-orbit/print` (use the project's own components alias)
- Brings along: `utils`

Exports of `print.tsx`:

- Components and helpers: `MM_TO_PX`, `PrintArea`, `PrintAvoidBreak`, `PrintGrid`, `PrintPage`, `resolvePageSize`, `pageRule`, `printArea`

## Packing slip

```tsx
<PrintArea id="slip-1042" pageSize="A6" margin={7}>
  <PrintPage>
    <h1>Order #1042</h1>
    ...
  </PrintPage>
</PrintArea>
<Button onClick={() => printArea("slip-1042")}>Print slip</Button>
```

## Code cards on A4

```tsx
<PrintArea id="codes" pageSize="A4" margin={10}>
  <PrintPage>
    <PrintGrid columns={2} rows={4} cutMarks>
      {codes.map((code) => (
        <div key={code} className="flex h-full flex-col items-center justify-center gap-1">
          <p>Premium code</p>
          <p className="font-mono text-[16pt] font-bold">{code}</p>
        </div>
      ))}
    </PrintGrid>
  </PrintPage>
</PrintArea>
```

## How printing works

`printArea(id)` sets the paper size for the print dialog (`@page`), hides the rest of the app with the `print` styles, waits for images such as a logo or QR code, prints, and cleans up. The browser's own Print still prints the page as usual. Pages are always light with black text, whatever the theme. On screen the preview shrinks to fit, so an A4 sheet fits on a phone.

```
pageSize: "A4" | "A5" | "A6" | "label" (100 × 150 mm) | { width, height }   // millimetres
orientation: "portrait" | "landscape"
margin: 8   // millimetres around each page's content
```

## Installation

```bash
npx glass-orbit add print
```

## Usage

```tsx
import { PrintArea, PrintPage, PrintGrid, PrintAvoidBreak, printArea } from "@/components/glass-orbit/print"
```

`glass-orbit add print` also adds the print styles to your global CSS, once.

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `PrintArea id` | `string` | the name printArea() uses |
| `PrintArea pageSize` | `PrintPageSize` | default "A4" |
| `PrintArea orientation` | `"portrait" \| "landscape"` | default "portrait" |
| `PrintArea margin` | `number` | millimetres; default 8 |
| `PrintArea preview` | `boolean` | default true; false shows nothing on screen |
| `PrintGrid columns / rows` | `number` | cards across and down |
| `PrintGrid gap / cutMarks` | `number / boolean` | space in mm, and dashed cut lines |
| `printArea(id)` | `(id: string) => Promise<void>` | prints one area; resolves after the dialog closes |
