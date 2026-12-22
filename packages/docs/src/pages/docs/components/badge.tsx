import { Check } from "lucide-react";
import { Badge } from "@registry/badge";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function BadgePage() {
  return (
    <DocPage
      usage={{ use: ["A short status or count next to a label", "Tags such as New or Beta"], avoid: ["Actions: use Button", "Long text: use plain text"] }}
      accessibility={["A badge is text, so screen readers read it in place.", "Do not rely on colour alone: the label says the same thing.", "With the default theme, status text has a contrast of at least 4.5:1 on the page, card and muted colours."]} title="Badge" description="A small label for status, counts and tags.">
      <DocSection title="Variants">
        <ComponentPreview
          code={`<Badge>Default</Badge>
<Badge variant="secondary">Secondary</Badge>
<Badge variant="outline">Outline</Badge>
<Badge variant="destructive">Destructive</Badge>
<Badge variant="glass">Glass</Badge>`}
        >
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="destructive">Destructive</Badge>
          <Badge variant="glass">Glass</Badge>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Status">
        <ComponentPreview
          code={`<Badge variant="success" dot>Active</Badge>
<Badge variant="info" dot>Redeemed</Badge>
<Badge variant="warning" dot>Expiring</Badge>
<Badge variant="danger" dot>Expired</Badge>
<Badge variant="neutral" dot>Inactive</Badge>`}
        >
          <Badge variant="success" dot>Active</Badge>
          <Badge variant="info" dot>Redeemed</Badge>
          <Badge variant="warning" dot>Expiring</Badge>
          <Badge variant="danger" dot>Expired</Badge>
          <Badge variant="neutral" dot>Inactive</Badge>
        </ComponentPreview>
      </DocSection>

      <DocSection title="With an icon">
        <ComponentPreview code={`<Badge variant="glass"><Check /> Verified</Badge>`}>
          <Badge variant="glass">
            <Check /> Verified
          </Badge>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="badge" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Badge } from "@/components/glass-orbit/badge"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "shape", type: '"pill" | "rounded"', description: "default pill; rounded gives the corners --orbit-radius" },
          { name: "variant", type: '"default" | "secondary" | "outline" | "destructive" | "glass" | "success" | "warning" | "info" | "danger" | "neutral"', description: "status colors use --orbit-success, --orbit-warning and --orbit-info when set" },
          { name: "dot", type: "boolean", description: "a small dot before the label, for statuses" },
          { name: "render", type: "ReactElement | function", description: "render as your own element, e.g. a link (Base UI render prop)" },
          { name: "asChild", type: "boolean", description: "deprecated alias of render, still works" },
        ]}
      />
    </DocPage>
  );
}
