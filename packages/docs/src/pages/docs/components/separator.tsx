import { AlignCenter, AlignLeft, Bold, Italic, List, Underline } from "lucide-react";
import { Button } from "@registry/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@registry/card";
import { Separator } from "@registry/separator";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function SeparatorPage() {
  return (
    <DocPage
      usage={{
        use: ["Two groups in one card, a menu or a toolbar", "A choice between two ways, with “or” in the line"],
        avoid: ["Space alone is enough: use a gap", "Lines between table or accordion rows: they draw their own"],
      }}
      accessibility={[
        "It has role=\"separator\" with its orientation.",
        "decorative hides a line that is only visual from screen readers.",
        "With text the lines are hidden and the words are read as normal text, because a separator role would hide them.",
      ]}
      title="Separator"
      description="A thin line between things that belong apart, horizontal or vertical, with text in it when you need it. Built on Base UI Separator."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<div className="grid gap-3 text-sm">
  <p>Orders are packed in the order they arrive.</p>
  <Separator />
  <p>Returns are checked before restocking.</p>
</div>`}
        >
          <div className="grid w-full max-w-sm gap-3 text-sm">
            <p>Orders are packed in the order they arrive.</p>
            <Separator />
            <p>Returns are checked before restocking.</p>
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Vertical">
        <ComponentPreview
          code={`<div className="flex items-center gap-1">
  <Button variant="ghost" size="icon" aria-label="Bold"><Bold /></Button>
  <Button variant="ghost" size="icon" aria-label="Italic"><Italic /></Button>
  <Button variant="ghost" size="icon" aria-label="Underline"><Underline /></Button>
  <Separator orientation="vertical" className="h-5 self-center" />
  <Button variant="ghost" size="icon" aria-label="Align left"><AlignLeft /></Button>
  <Button variant="ghost" size="icon" aria-label="Align centre"><AlignCenter /></Button>
  <Separator orientation="vertical" className="h-5 self-center" />
  <Button variant="ghost" size="icon" aria-label="List"><List /></Button>
</div>

<div className="flex gap-3 text-sm leading-none">
  <span>9 orders</span>
  <Separator orientation="vertical" />
  <span>2 to pack</span>
  <Separator orientation="vertical" />
  <span>1 returned</span>
</div>`}
        >
          <div className="grid gap-6">
            <div className="flex flex-wrap items-center gap-1">
              <Button variant="ghost" size="icon" aria-label="Bold"><Bold /></Button>
              <Button variant="ghost" size="icon" aria-label="Italic"><Italic /></Button>
              <Button variant="ghost" size="icon" aria-label="Underline"><Underline /></Button>
              <Separator orientation="vertical" className="h-5 self-center" />
              <Button variant="ghost" size="icon" aria-label="Align left"><AlignLeft /></Button>
              <Button variant="ghost" size="icon" aria-label="Align centre"><AlignCenter /></Button>
              <Separator orientation="vertical" className="h-5 self-center" />
              <Button variant="ghost" size="icon" aria-label="List"><List /></Button>
            </div>
            <div className="flex gap-3 text-sm leading-none">
              <span>9 orders</span>
              <Separator orientation="vertical" />
              <span>2 to pack</span>
              <Separator orientation="vertical" />
              <span>1 returned</span>
            </div>
          </div>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          A vertical line fills the height of its flex row. Give it a height and self-center for a shorter one.
        </p>
      </DocSection>

      <DocSection title="With text">
        <ComponentPreview
          code={`<Button variant="outline">Continue with passkey</Button>
<Separator>or</Separator>
<Button>Send me a link</Button>

<Separator align="start">Yesterday</Separator>`}
        >
          <div className="grid w-full max-w-sm gap-4">
            <Button variant="outline">Continue with passkey</Button>
            <Separator>or</Separator>
            <Button>Send me a link</Button>
            <Separator align="start" className="mt-4">
              Yesterday
            </Separator>
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="In a card">
        <ComponentPreview
          code={`<Card>
  <CardHeader>
    <CardTitle>Store details</CardTitle>
    <CardDescription>Shown on every receipt.</CardDescription>
  </CardHeader>
  <Separator />
  <CardContent className="flex justify-between text-sm">
    <span>Name</span> <span>Harbour Goods</span>
  </CardContent>
  <Separator inset />
  <CardContent className="flex justify-between text-sm">
    <span>Currency</span> <span>US dollar</span>
  </CardContent>
</Card>`}
        >
          <Card className="w-full max-w-sm">
            <CardHeader>
              <CardTitle>Store details</CardTitle>
              <CardDescription>Shown on every receipt.</CardDescription>
            </CardHeader>
            <Separator />
            <CardContent className="flex justify-between text-sm">
              <span>Name</span> <span>Harbour Goods</span>
            </CardContent>
            <Separator inset />
            <CardContent className="flex justify-between text-sm">
              <span>Currency</span> <span>US dollar</span>
            </CardContent>
          </Card>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          Placed directly in a Card it runs edge to edge; inset keeps the card's padding on both sides. Set
          --orbit-separator-inset for another amount, such as "68px 0px" to line up with text beside an avatar.
        </p>
      </DocSection>

      <InstallSection name="separator" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Separator } from "@/components/glass-orbit/separator"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "orientation", type: '"horizontal" | "vertical"', description: "default horizontal" },
          { name: "children", type: "ReactNode", description: "text in the line" },
          { name: "align", type: '"start" | "center" | "end"', description: "where the text sits; default center" },
          { name: "inset", type: "boolean", description: "keeps 16px free on both sides, 24px from 640px, like the padding of Card; horizontal only" },
          { name: "--orbit-separator-inset", type: "CSS variable", description: "another inset: one length, or one for the start and one for the end" },
          { name: "decorative", type: "boolean", description: "hides the line from screen readers; no effect with text" },
        ]}
      />
    </DocPage>
  );
}
