# Print

Layouts for paper: code cards, packing slips and shipping labels. Each one shows a preview on screen and prints alone, at its real size.

Docs: https://orbit.bintangyoga.dev/docs/components/print

- Add: `npx glass-orbit add print`
- Import from: `@/components/glass-orbit/print` (use the project's own components alias)
- Brings along: `utils`

Exports of `print.tsx`:

- Components and helpers: `MM_TO_PX`, `PrintArea`, `PrintAvoidBreak`, `PrintGrid`, `PrintPage`, `resolvePageSize`, `pageRule`, `printStyles`, `sheetsNeeded`, `printArea`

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

## Lists longer than one sheet

Content that the paper's edge would cut off runs on to further sheets instead. The preview grows to show all of it, marks with dashed lines about where each sheet ends, and says how many sheets to expect.

```tsx
<PrintArea id="pick-list" pageSize="A6" margin={7}>
  <PrintPage>
    <h1>Pick list</h1>
    <table>
      <thead>...</thead> {/* repeated on each sheet */}
      <tbody>{items.map(...)}</tbody>
    </table>
  </PrintPage>
</PrintArea>
```

- A page whose content fits stays exactly one sheet, so labels and cards keep their size.
- Each sheet keeps the page's margin. Table rows stay whole and the table's header repeats where the browser supports it.
- Wrap a block in `PrintAvoidBreak` to keep it on one sheet. The browser decides the exact breaks, so the dashed lines and the number of sheets are an estimate.
- A `PrintGrid` with `rows`, alone in its `PrintPage`, puts the cards that don't fit on further full sheets. Cells keep their size, so content larger than its cell is cut: check the preview.
- Something pinned to the bottom with `absolute` goes to the end of the last sheet and can cover text. On a page that can run on, put it after the content instead.

## How printing works

`printArea(id)` sets the paper size for the print dialog (`@page`), hides the rest of the app with the `print` styles, waits for images such as a logo or QR code, prints, and cleans up. The browser's own Print still prints the page as usual. Pages are always light with black text, whatever the theme. On screen the preview shrinks to fit, so an A4 sheet fits on a phone.

```
pageSize: "A4" | "A5" | "A6" | "label" (100 × 150 mm) | { width, height }   // millimetres
orientation: "portrait" | "landscape"   // default portrait; a custom size is used as given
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
| `PrintArea orientation` | `"portrait" \| "landscape"` | default "portrait"; without it a custom { width, height } is used as given |
| `PrintArea margin` | `number` | millimetres; default 8 |
| `PrintArea preview` | `boolean` | default true; false shows nothing on screen |
| `PrintArea runOnHint` | `((sheets: number) => ReactNode) \| null` | text under the preview when content runs on to more sheets; null hides it |
| `PrintAvoidBreak` | `div` | keeps its content on one sheet when a page runs on |
| `PrintGrid columns / rows` | `number` | cards across, and down on one sheet |
| `PrintGrid gap / cutMarks` | `number / boolean` | space in mm, and dashed cut lines |
| `printArea(id)` | `(id: string) => Promise<void>` | prints one area; resolves after the dialog closes |
