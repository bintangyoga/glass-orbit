import { Printer } from "lucide-react";
import { PrintArea, PrintGrid, PrintPage, printArea } from "@registry/print";
import { Button } from "@registry/button";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const CODES = ["BT-7KQ2-M3XA", "BT-2HVB-9QLE", "BT-X8RN-4TFD", "BT-P5WC-JY6K", "BT-L3MZ-8GHA", "BT-Q9TD-2VBN", "BT-R4KS-7NWE", "BT-C6YH-1PMU"];

const ITEMS = [
  { name: "Tomato sleepsuit, 3–6 months", qty: 2, sku: "SS-TMT-36" },
  { name: "Muslin bib", qty: 1, sku: "BB-MSL" },
  { name: "Knit beanie, red", qty: 1, sku: "HT-KNT-RD" },
];

const PICK_LIST = Array.from({ length: 24 }, (_, i) => ({ sku: `BT-${1001 + i}`, name: `Sleepsuit no. ${i + 1}`, qty: (i % 3) + 1 }));

export default function PrintDocPage() {
  return (
    <DocPage
      usage={{ use: ["Pages people print or save as PDF", "Receipts and reports"], avoid: ["Everyday screens", "Anything that depends on interaction"] }}
      accessibility={["Print styles hide controls and keep headings and reading order.", "Colours stay readable in black and white."]}
      title="Print"
      description="Layouts for paper: code cards, packing slips and shipping labels. Each one shows a preview on screen and prints alone, at its real size."
    >
      <DocSection title="Packing slip">
        <ComponentPreview
          code={`<PrintArea id="slip-1042" pageSize="A6" margin={7}>
  <PrintPage>
    <h1>Order #1042</h1>
    ...
  </PrintPage>
</PrintArea>
<Button onClick={() => printArea("slip-1042")}>Print slip</Button>`}
        >
          <div className="flex w-full max-w-xs flex-col items-start gap-3">
            <PrintArea id="slip-1042" pageSize="A6" margin={7} aria-label="Packing slip preview">
              <PrintPage>
                <div className="flex items-start justify-between border-b border-black pb-2">
                  <div>
                    <p className="text-[8pt] uppercase tracking-wide">babytomato wear</p>
                    <p className="text-[14pt] font-bold">Order #1042</p>
                  </div>
                  <p className="text-right text-[8pt]">16 Dec 2026</p>
                </div>
                <div className="py-2 text-[9pt]">
                  <p className="font-semibold">Ship to</p>
                  <p>Dina Pratiwi</p>
                  <p>Jl. Melati No. 12, Bandung 40115</p>
                </div>
                <table className="w-full border-collapse text-[9pt]">
                  <thead>
                    <tr className="border-b border-black text-left">
                      <th className="py-1 font-semibold">Item</th>
                      <th className="py-1 text-right font-semibold">Qty</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ITEMS.map((item) => (
                      <tr key={item.sku} className="border-b border-black/20">
                        <td className="py-1">
                          {item.name}
                          <span className="block text-[7pt] text-black/60">{item.sku}</span>
                        </td>
                        <td className="py-1 text-right tabular-nums">{item.qty}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="absolute inset-x-[7mm] bottom-[7mm] text-center text-[8pt]">Thank you for shopping with us</p>
              </PrintPage>
            </PrintArea>
            <Button size="sm" onClick={() => printArea("slip-1042")}>
              <Printer /> Print slip
            </Button>
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Code cards on A4">
        <ComponentPreview
          code={`<PrintArea id="codes" pageSize="A4" margin={10}>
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
</PrintArea>`}
        >
          <div className="flex w-full max-w-md flex-col items-start gap-3">
            <PrintArea id="codes" pageSize="A4" margin={10} aria-label="Code cards preview">
              <PrintPage>
                <PrintGrid columns={2} rows={4} cutMarks>
                  {CODES.map((code) => (
                    <div key={code} className="flex h-full flex-col items-center justify-center gap-1 p-[4mm] text-center">
                      <p className="text-[8pt] uppercase tracking-wide">babytomato Premium</p>
                      <p className="font-mono text-[16pt] font-bold tracking-wider">{code}</p>
                      <p className="text-[7pt]">Redeem at babytomato.id</p>
                    </div>
                  ))}
                </PrintGrid>
              </PrintPage>
            </PrintArea>
            <Button size="sm" variant="outline" onClick={() => printArea("codes")}>
              <Printer /> Print cards
            </Button>
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Lists longer than one sheet"
        description={
          <>
            Content that the paper's edge would cut off runs on to further sheets instead. The preview grows to show all of
            it, marks with dashed lines about where each sheet ends, and says how many sheets to expect.
          </>
        }
      >
        <ComponentPreview
          code={`<PrintArea id="pick-list" pageSize="A6" margin={7}>
  <PrintPage>
    <h1>Pick list</h1>
    <table>
      <thead>...</thead> {/* repeated on each sheet */}
      <tbody>{items.map(...)}</tbody>
    </table>
  </PrintPage>
</PrintArea>`}
        >
          <div className="flex w-full max-w-xs flex-col items-start gap-3">
            <PrintArea id="pick-list" pageSize="A6" margin={7} aria-label="Pick list preview">
              <PrintPage>
                <p className="pb-2 text-[14pt] font-bold">Pick list</p>
                <table className="w-full border-collapse text-[9pt]">
                  <thead>
                    <tr className="border-b border-black text-left">
                      <th className="py-1 font-semibold">SKU</th>
                      <th className="py-1 font-semibold">Item</th>
                      <th className="py-1 text-right font-semibold">Qty</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PICK_LIST.map((item) => (
                      <tr key={item.sku} className="border-b border-black/20">
                        <td className="py-1 font-mono">{item.sku}</td>
                        <td className="py-1">{item.name}</td>
                        <td className="py-1 text-right tabular-nums">{item.qty}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </PrintPage>
            </PrintArea>
            <Button size="sm" variant="outline" onClick={() => printArea("pick-list")}>
              <Printer /> Print list
            </Button>
          </div>
        </ComponentPreview>
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-[var(--orbit-muted-foreground)]">
          <li>A page whose content fits stays exactly one sheet, so labels and cards keep their size.</li>
          <li>Each sheet keeps the page's margin. Table rows stay whole and the table's header repeats where the browser supports it.</li>
          <li>
            Wrap a block in <code>PrintAvoidBreak</code> to keep it on one sheet. The browser decides the exact breaks, so
            the dashed lines and the number of sheets are an estimate.
          </li>
          <li>
            A <code>PrintGrid</code> with <code>rows</code>, alone in its <code>PrintPage</code>, puts the cards that don't
            fit on further full sheets. Cells keep their size, so content larger than its cell is cut: check the preview.
          </li>
          <li>
            Something pinned to the bottom with <code>absolute</code> goes to the end of the last sheet and can cover text.
            On a page that can run on, put it after the content instead.
          </li>
        </ul>
      </DocSection>

      <DocSection title="How printing works">
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          <code>printArea(id)</code> sets the paper size for the print dialog (<code>@page</code>), hides the rest of the
          app with the <code>print</code> styles, waits for images such as a logo or QR code, prints, and cleans up.
          The browser's own Print still prints the page as usual. Pages are always light with black text, whatever the
          theme. On screen the preview shrinks to fit, so an A4 sheet fits on a phone.
        </p>
        <CodeBlock>{`pageSize: "A4" | "A5" | "A6" | "label" (100 × 150 mm) | { width, height }   // millimetres
orientation: "portrait" | "landscape"   // default portrait; a custom size is used as given
margin: 8   // millimetres around each page's content`}</CodeBlock>
      </DocSection>

      <InstallSection name="print" />

      <DocSection title="Usage">
        <CodeBlock>{`import { PrintArea, PrintPage, PrintGrid, PrintAvoidBreak, printArea } from "@/components/glass-orbit/print"`}</CodeBlock>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          <code>glass-orbit add print</code> also adds the print styles to your global CSS, once.
        </p>
      </DocSection>

      <ApiReference
        props={[
          { name: "PrintArea id", type: "string", description: "the name printArea() uses" },
          { name: "PrintArea pageSize", type: 'PrintPageSize', description: 'default "A4"' },
          { name: "PrintArea orientation", type: '"portrait" | "landscape"', description: 'default "portrait"; without it a custom { width, height } is used as given' },
          { name: "PrintArea margin", type: "number", description: "millimetres; default 8" },
          { name: "PrintArea preview", type: "boolean", description: "default true; false shows nothing on screen" },
          { name: "PrintArea runOnHint", type: "((sheets: number) => ReactNode) | null", description: "text under the preview when content runs on to more sheets; null hides it" },
          { name: "PrintAvoidBreak", type: "div", description: "keeps its content on one sheet when a page runs on" },
          { name: "PrintGrid columns / rows", type: "number", description: "cards across, and down on one sheet" },
          { name: "PrintGrid gap / cutMarks", type: "number / boolean", description: "space in mm, and dashed cut lines" },
          { name: "printArea(id)", type: "(id: string) => Promise<void>", description: "prints one area; resolves after the dialog closes" },
        ]}
      />
    </DocPage>
  );
}
