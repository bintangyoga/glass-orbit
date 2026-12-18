import { Plus, Search } from "lucide-react";
import { EmptyState } from "@registry/empty-state";
import { Button } from "@registry/button";
import { Card } from "@registry/card";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function EmptyStatePage() {
  return (
    <DocPage
      usage={{ use: ["A list or screen with nothing to show yet", "Pointing people to the next step"], avoid: ["Errors: show an error message", "A short wait: use Skeleton"] }}
      accessibility={["It uses a heading and plain text, so screen readers read it in order.", "The action is a real button or link.", "Decorative illustrations are hidden from screen readers."]}
      title="Empty State"
      description="What a list, a table or a page shows when there is nothing in it yet, or when a search finds nothing. Uses the glass-orbit illustrations."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<EmptyState
  illustration="empty-cart"
  title="No orders yet"
  description="New orders show up here as soon as someone buys."
  actions={
    <>
      <Button><Plus /> Add a product</Button>
      <Button variant="outline">Share the shop</Button>
    </>
  }
/>`}
        >
          <EmptyState
            illustration="empty-cart"
            title="No orders yet"
            description="New orders show up here as soon as someone buys."
            actions={
              <>
                <Button>
                  <Plus /> Add a product
                </Button>
                <Button variant="outline">Share the shop</Button>
              </>
            }
          />
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          On phones the actions stack at full width; from 640px they sit side by side.
        </p>
      </DocSection>

      <DocSection title="No results">
        <ComponentPreview
          code={`<EmptyState
  illustration="no-results"
  illustrationProps={{ accent: "grey" }}
  title="Nothing matches “sleepsuit merah”"
  description="Check the spelling or try fewer words."
  actions={<Button variant="outline">Clear search</Button>}
/>`}
        >
          <EmptyState
            illustration="no-results"
            illustrationProps={{ accent: "grey" }}
            title="Nothing matches “sleepsuit merah”"
            description="Check the spelling or try fewer words."
            actions={<Button variant="outline">Clear search</Button>}
          />
        </ComponentPreview>
      </DocSection>

      <DocSection title="Small, inside a card">
        <ComponentPreview
          code={`<Card>
  <EmptyState size="sm" illustration="no-images" title="No photos" description="Add at least one photo." />
</Card>`}
        >
          <Card className="w-full max-w-sm py-0">
            <EmptyState size="sm" illustration="no-images" title="No photos" description="Add at least one photo." />
          </Card>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Your own picture">
        <ComponentPreview
          code={`<EmptyState media={<Search className="size-10" />} title="Search for a customer" />`}
        >
          <EmptyState
            size="sm"
            media={<Search className="size-10 text-[var(--orbit-muted-foreground)]" />}
            title="Search for a customer"
          />
        </ComponentPreview>
      </DocSection>

      <InstallSection name="empty-state" />

      <DocSection title="Usage">
        <CodeBlock>{`import { EmptyState } from "@/components/glass-orbit/empty-state"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "illustration", type: "IllustrationName", description: 'e.g. "empty", "no-results", "empty-cart", "no-data"' },
          { name: "illustrationProps", type: "IllustrationProps", description: "accent, scene, animate and the like" },
          { name: "media", type: "ReactNode", description: "your own picture in place of an illustration" },
          { name: "title", type: "ReactNode", description: "a heading (h2 unless titleAs says otherwise)" },
          { name: "description", type: "ReactNode", description: "one or two short sentences" },
          { name: "actions", type: "ReactNode", description: "buttons or links" },
          { name: "size", type: '"sm" | "md" | "lg"', description: 'default "md"; sm uses the mini spot' },
          { name: "titleAs", type: '"h2" | "h3" | "h4" | "p"', description: 'default "h2"' },
        ]}
      />
    </DocPage>
  );
}
