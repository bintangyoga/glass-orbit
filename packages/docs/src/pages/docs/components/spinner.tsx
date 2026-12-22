import { useState } from "react";
import { Button } from "@registry/button";
import { Card, CardContent, CardHeader, CardTitle } from "@registry/card";
import { Spinner } from "@registry/spinner";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function SpinnerPage() {
  const [run, setRun] = useState(0);

  return (
    <DocPage
      usage={{
        use: ["Short waits where the shape of the content is not known yet", "One card or one page that loads, while the rest stays"],
        avoid: [
          "You know the shape of the content: use Skeleton",
          "You know how far it is: use Progress",
          "A press that is being handled: use `loading` on Button",
        ],
      }}
      accessibility={[
        "It is a role=\"status\", so the label is announced politely. The drawing is hidden from screen readers.",
        "Without a label it says “Loading”. Pass label with hideLabel for other words, or another language, that only screen readers hear.",
        "Put aria-busy on the part of the page that waits.",
        "With reduced motion the ring stands still and fades slowly.",
      ]}
      title="Spinner"
      description="The ring from Button, on its own, with a label beside or below it. For short waits where the shape of the content is not known yet."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<Spinner size="sm" />
<Spinner />
<Spinner size="lg" />`}
        >
          <div className="flex items-end gap-8">
            <Spinner size="sm" />
            <Spinner />
            <Spinner size="lg" />
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="With label">
        <ComponentPreview
          code={`<Spinner size="sm" label="Checking stock" />
<Spinner label="Loading customers" />`}
        >
          <div className="grid justify-items-start gap-4">
            <Spinner size="sm" label="Checking stock" />
            <Spinner label="Loading customers" />
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="In a card or a page">
        <ComponentPreview
          code={`<Card aria-busy="true">
  <CardHeader>
    <CardTitle>Sales this week</CardTitle>
  </CardHeader>
  <CardContent className="h-44">
    <Spinner layout="center" label="Loading sales" />
  </CardContent>
</Card>`}
        >
          <div className="grid w-full max-w-sm gap-4">
            <Card aria-busy="true">
              <CardHeader>
                <CardTitle>Sales this week</CardTitle>
              </CardHeader>
              <CardContent className="h-44">
                <Spinner key={run} layout="center" label="Loading sales" />
              </CardContent>
            </Card>
            <Button variant="outline" size="sm" className="justify-self-center" onClick={() => setRun((n) => n + 1)}>
              Load again
            </Button>
          </div>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          layout="center" fills its parent, so give the parent a height, and centres both ways. For a whole page put it in
          AppShellMain with size="lg". It shows after 300ms, so a quick load does not flash.
        </p>
      </DocSection>

      <DocSection title="Colour">
        <ComponentPreview
          code={`<Spinner size="sm" label="Loading rates" />
<span className="flex rounded-lg bg-[var(--orbit-foreground)] px-4 py-3 text-[var(--orbit-background)]">
  <Spinner size="sm" tone="current" label="Loading rates" />
</span>`}
        >
          <div className="flex flex-wrap items-center gap-4">
            <Spinner size="sm" label="Loading rates" />
            <span className="flex rounded-lg bg-[var(--orbit-foreground)] px-4 py-3 text-[var(--orbit-background)]">
              <Spinner size="sm" tone="current" label="Loading rates" />
            </span>
          </div>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="spinner" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Spinner } from "@/components/glass-orbit/spinner"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "size", type: '"sm" | "md" | "lg"', description: "16px, 24px (default) or 40px" },
          { name: "label", type: "ReactNode", description: "what is loading, beside the ring; without it screen readers hear “Loading”" },
          { name: "hideLabel", type: "boolean", description: "keeps the label for screen readers only" },
          { name: "layout", type: '"inline" | "center"', description: "center fills the parent and puts the label below the ring; default inline" },
          { name: "delay", type: "number", description: "ms before it shows; 300 with layout=\"center\", otherwise 0. The space is kept" },
          { name: "tone", type: '"primary" | "current"', description: "the primary colour (default) or the colour of the text around it" },
          { name: "--orbit-duration-spin", type: "CSS variable", description: "time for one turn; default 0.8s, shared with Button" },
        ]}
      />
    </DocPage>
  );
}
