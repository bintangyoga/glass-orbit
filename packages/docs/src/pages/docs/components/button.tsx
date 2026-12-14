import { Check } from "lucide-react";
import { Button } from "@registry/button";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function ButtonPage() {
  return (
    <DocPage
      title="Button"
      description="A glass button with a soft shine and a raised, 3D fill and border. Rounded or pill, with label and icon-only sizes, 44px tall on phones."
    >
      <DocSection title="Default">
        <ComponentPreview code={`<Button>Label</Button>`}>
          <Button>Label</Button>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Shape"
        description={
          <><code>rounded</code> (default) follows <code>--orbit-radius</code>; <code>pill</code> is fully round.</>
        }
      >
        <ComponentPreview
          code={`<Button>Rounded</Button>
<Button shape="pill">Pill</Button>
<Button shape="pill" size="icon"><Check /></Button>`}
        >
          <Button>Rounded</Button>
          <Button shape="pill">Pill</Button>
          <Button shape="pill" size="icon" aria-label="Confirm">
            <Check />
          </Button>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Variants">
        <ComponentPreview
          code={`<Button>Default</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="destructive">Destructive</Button>
<Button variant="glass">Glass</Button>`}
        >
          <Button>Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="glass">Glass</Button>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Sizes" description="The 3D depth is sized in em, so sm, default and lg buttons all have the same proportions.">
        <ComponentPreview
          code={`<Button size="sm">Small</Button>
<Button size="default">Default</Button>
<Button size="lg">Large</Button>
<Button size="icon"><Check /></Button>`}
        >
          <Button size="sm">Small</Button>
          <Button size="default">Default</Button>
          <Button size="lg">Large</Button>
          <Button size="icon" aria-label="Confirm">
            <Check />
          </Button>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Hover, cursor and shadow"
        description={
          <>On hover the button shows the pointer cursor, like every glass-orbit control, and the default button lifts a little: a 1px contact shadow plus a short tinted shadow under it, no glow around it. A disabled button ignores the mouse, so it shows no pointer.</>
        }
      >
        <ComponentPreview
          code={`<Button>Hover me</Button>
<Button disabled>Disabled</Button>
<Button className="cursor-default">Arrow cursor</Button>`}
        >
          <Button>Hover me</Button>
          <Button disabled>Disabled</Button>
          <Button className="cursor-default">Arrow cursor</Button>
        </ComponentPreview>
        <CodeBlock title="css">{`/* Arrow cursor on every glass-orbit control */
:root { --orbit-cursor: default; }

/* Flat primary button: only the 1px contact shadow */
:root { --orbit-glow-intensity: 0; }`}</CodeBlock>
      </DocSection>

      <DocSection
        title="Shine"
        description={
          <>Every button has a light sheen along the top edge and a softer one along the bottom edge, like light catching both rims of a glass. <code>--orbit-button-sheen-bottom</code> sets the bottom sheen as a share of the top one (default <code>0.7</code>, <code>0</code> for top only); <code>--orbit-button-highlight-opacity</code> sets the top one.</>
        }
      >
        <ComponentPreview
          code={`<Button>Default</Button>
<Button variant="glass">Glass</Button>
<Button variant="secondary">Secondary</Button>`}
        >
          <Button>Default</Button>
          <Button variant="glass">Glass</Button>
          <Button variant="secondary">Secondary</Button>
        </ComponentPreview>
        <CodeBlock title="css">{`/* Same sheen top and bottom */
:root { --orbit-button-sheen-bottom: 1; }

/* Top only, the old look */
:root { --orbit-button-sheen-bottom: 0; }`}</CodeBlock>
      </DocSection>

      <InstallSection name="button" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Button } from "@/components/glass-orbit/button"

export default function Page() {
  return <Button variant="default">Click me</Button>
}`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          {
            name: "variant",
            type: '"default" | "secondary" | "outline" | "ghost" | "destructive" | "glass"',
            description: "How the button looks. Default is the brand color with the glass shine.",
          },
          { name: "size", type: '"sm" | "default" | "lg" | "icon"', description: "Height and padding. icon is square." },
          { name: "shape", type: '"rounded" | "pill"', description: "rounded follows --orbit-radius; pill is fully round." },
          {
            name: "render",
            type: "ReactElement | function",
            description:
              'Render as your own element, for example render={<a href="/x" />} (Base UI render prop). asChild still works as a deprecated alias.',
          },
        ]}
      />
    </DocPage>
  );
}
