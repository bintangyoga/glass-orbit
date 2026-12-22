import { House } from "lucide-react";
import { Breadcrumb, BreadcrumbItem } from "@registry/breadcrumb";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function BreadcrumbPage() {
  return (
    <DocPage
      usage={{
        use: ["Pages two or more levels deep", "A way back to the level above on phones"],
        avoid: ["The history of an order: use Timeline", "Switching between views of the same level: use Tabs"],
      }}
      accessibility={[
        'It is a nav named "Breadcrumb" with an ordered list. Separators are hidden from screen readers.',
        'The last level is plain text with aria-current="page"; every other level with a link is in the tab order.',
        'On phones the back link is named "Back to Orders" and is 44px tall.',
        'The "…" button says how many levels it hides. Its menu uses the arrow keys, Enter and Escape.',
      ]}
      title="Breadcrumb"
      description="Where a page sits, with a link to every level above it. One back link on phones, the full trail from 768px up."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<Breadcrumb>
  <BreadcrumbItem href="#default">Home</BreadcrumbItem>
  <BreadcrumbItem href="#default">Orders</BreadcrumbItem>
  <BreadcrumbItem>Order #1042</BreadcrumbItem>
</Breadcrumb>`}
        >
          <Breadcrumb>
            <BreadcrumbItem href="#default">Home</BreadcrumbItem>
            <BreadcrumbItem href="#default">Orders</BreadcrumbItem>
            <BreadcrumbItem>Order #1042</BreadcrumbItem>
          </Breadcrumb>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          The last item is the current page and always plain text. Below 768px only the last link shows, as a back link. It
          goes to the level above, not back in the browser's history.
        </p>
      </DocSection>

      <DocSection title="Many levels">
        <ComponentPreview
          code={`<Breadcrumb maxItems={4}>
  <BreadcrumbItem href="#many-levels">Home</BreadcrumbItem>
  <BreadcrumbItem href="#many-levels">Catalog</BreadcrumbItem>
  <BreadcrumbItem href="#many-levels">Kitchen</BreadcrumbItem>
  <BreadcrumbItem href="#many-levels">Tableware</BreadcrumbItem>
  <BreadcrumbItem href="#many-levels">Mugs</BreadcrumbItem>
  <BreadcrumbItem>Ceramic mug set</BreadcrumbItem>
</Breadcrumb>`}
        >
          <Breadcrumb maxItems={4}>
            <BreadcrumbItem href="#many-levels">Home</BreadcrumbItem>
            <BreadcrumbItem href="#many-levels">Catalog</BreadcrumbItem>
            <BreadcrumbItem href="#many-levels">Kitchen</BreadcrumbItem>
            <BreadcrumbItem href="#many-levels">Tableware</BreadcrumbItem>
            <BreadcrumbItem href="#many-levels">Mugs</BreadcrumbItem>
            <BreadcrumbItem>Ceramic mug set</BreadcrumbItem>
          </Breadcrumb>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          With more than <code>maxItems</code> levels the middle folds into "…", which opens a Dropdown Menu with the hidden
          levels.
        </p>
      </DocSection>

      <DocSection title="The trail on phones">
        <ComponentPreview
          code={`<Breadcrumb layout="trail">
  <BreadcrumbItem href="#the-trail-on-phones">Home</BreadcrumbItem>
  <BreadcrumbItem href="#the-trail-on-phones">Kitchen</BreadcrumbItem>
  <BreadcrumbItem href="#the-trail-on-phones">Mugs</BreadcrumbItem>
  <BreadcrumbItem>Ceramic mug set</BreadcrumbItem>
</Breadcrumb>`}
        >
          <Breadcrumb layout="trail">
            <BreadcrumbItem href="#the-trail-on-phones">Home</BreadcrumbItem>
            <BreadcrumbItem href="#the-trail-on-phones">Kitchen</BreadcrumbItem>
            <BreadcrumbItem href="#the-trail-on-phones">Mugs</BreadcrumbItem>
            <BreadcrumbItem>Ceramic mug set</BreadcrumbItem>
          </Breadcrumb>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          <code>layout="trail"</code> keeps the trail below 768px, folded to the first level, "…" and the last two. The menu
          opens there as an action sheet.
        </p>
      </DocSection>

      <DocSection title="An icon and a long name">
        <ComponentPreview
          code={`<Breadcrumb>
  <BreadcrumbItem href="#an-icon-and-a-long-name" aria-label="Home"><House /></BreadcrumbItem>
  <BreadcrumbItem href="#an-icon-and-a-long-name">Products</BreadcrumbItem>
  <BreadcrumbItem>Hand-thrown ceramic mug set with a wooden tray</BreadcrumbItem>
</Breadcrumb>`}
        >
          <Breadcrumb>
            <BreadcrumbItem href="#an-icon-and-a-long-name" aria-label="Home">
              <House />
            </BreadcrumbItem>
            <BreadcrumbItem href="#an-icon-and-a-long-name">Products</BreadcrumbItem>
            <BreadcrumbItem>Hand-thrown ceramic mug set with a wooden tray</BreadcrumbItem>
          </Breadcrumb>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          A name longer than 32 characters is cut with "…". Screen readers still read all of it, and it shows as a tooltip.
          Give an icon an <code>aria-label</code>.
        </p>
      </DocSection>

      <DocSection title="With your router">
        <CodeBlock>{`<BreadcrumbItem render={<Link to="/orders" />}>Orders</BreadcrumbItem>`}</CodeBlock>
      </DocSection>

      <DocSection title="Other languages">
        <CodeBlock>{`<Breadcrumb
  aria-label="Lokasi halaman"
  labels={{ back: "Kembali ke", more: (count) => \`Tampilkan \${count} tingkat lagi\`, menu: "Tingkat lainnya" }}
>`}</CodeBlock>
      </DocSection>

      <InstallSection name="breadcrumb" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Breadcrumb, BreadcrumbItem } from "@/components/glass-orbit/breadcrumb"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "Breadcrumb maxItems", type: "number", default: "4", description: 'Most levels in the trail, counting "…". 3 or more' },
          { name: "Breadcrumb layout", type: '"responsive" | "trail"', default: '"responsive"', description: "Below 768px: one back link, or the folded trail" },
          { name: "Breadcrumb labels", type: "{ back, more, menu }", description: 'Words before the back link\'s name, the name of "…" and the heading of its menu' },
          { name: "BreadcrumbItem href", type: "string", description: "Where the level goes. Without it (and without render) it is plain text" },
          { name: "BreadcrumbItem render", type: "ReactElement", description: "Your router's link" },
        ]}
      />
    </DocPage>
  );
}
