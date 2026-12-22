import { useState } from "react";
import { ArrowRight, Check, Plus } from "lucide-react";
import { Button } from "@registry/button";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

function LoadingDemo() {
  const [loading, setLoading] = useState(false);
  return (
    <Button
      loading={loading}
      loadingText="Saving…"
      onClick={() => {
        setLoading(true);
        setTimeout(() => setLoading(false), 2000);
      }}
    >
      Save changes
    </Button>
  );
}

export default function ButtonPage() {
  return (
    <DocPage
      usage={{ use: ["One main action: save, send, confirm", "A toolbar button, or a link that should look like a button"], avoid: ["A link inside a sentence: use a normal, underlined link", "Choosing between views: use Tabs", "Every action of a dense form: keep one primary button"] }}
      accessibility={["A real <button> (or your own element with render): focus, Enter and Space work as usual.", "Icon-only buttons need an aria-label.", "While loading the button announces aria-busy and stays focusable; pass loadingText so the new state is also in words.", "On phones every size has a touch target at least 44px tall. Small is drawn 36px tall and also takes taps 4px above and below it.", "A disabled link button loses its href, so it can't be followed, and is announced as unavailable."]}
      title="Button"
      description="A glass button with a soft shine and a small lift. Rounded or pill, with label and icon-only sizes, and 44px touch targets on phones."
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
<Button variant="link">Link</Button>
<Button variant="destructive">Destructive</Button>
<Button variant="glass">Glass</Button>`}
        >
          <Button>Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="link">Link</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="glass">Glass</Button>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Link variant"
        description={
          <>For the quiet action: no fill and no border, underlined on hover. It is as tall as the other buttons, so rows line up, with 4px at the sides; <code>-mr-1</code> or <code>-ml-1</code> lines its text up with an edge. Going to a page is a link, so pass it with <code>render</code>; an action stays a button.</>
        }
      >
        <ComponentPreview
          code={`<Button variant="link" size="sm" render={<a href="/docs/components/table" />}>View all <ArrowRight /></Button>
<Button variant="link"><Plus /> Add another address</Button>
<Button variant="link" size="lg">Read the guide</Button>
<Button variant="link" loading>View orders</Button>
<Button variant="link" disabled>View orders</Button>

<Button>Save</Button>
<Button variant="outline">Preview</Button>
<Button variant="link">Discard</Button>`}
        >
          <Button variant="link" size="sm" render={<a href="/docs/components/table" />}>
            View all <ArrowRight />
          </Button>
          <Button variant="link">
            <Plus /> Add another address
          </Button>
          <Button variant="link" size="lg">Read the guide</Button>
          <Button variant="link" loading>View orders</Button>
          <Button variant="link" disabled>View orders</Button>
          <div className="flex w-full flex-wrap justify-center gap-3">
            <Button>Save</Button>
            <Button variant="outline">Preview</Button>
            <Button variant="link">Discard</Button>
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Loading"
        description={
          <><code>loading</code> shows a spinner before the label and ignores clicks, while the button keeps its colour and focus. <code>loadingText</code> swaps the label.</>
        }
      >
        <ComponentPreview
          code={`<Button loading>Save changes</Button>
<Button loading loadingText="Saving…" variant="secondary">Save changes</Button>
<Button loading size="icon" aria-label="Saving" />`}
        >
          <Button loading>Save changes</Button>
          <Button loading loadingText="Saving…" variant="secondary">Save changes</Button>
          <Button loading size="icon" aria-label="Saving" />
          <LoadingDemo />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="As a link"
        description={
          <>Pass your own element with <code>render</code>. <code>loading</code> and <code>disabled</code> work there too: a disabled link has no <code>href</code>, so it can't be followed.</>
        }
      >
        <ComponentPreview
          code={`<Button render={<a href="/docs/components/card" />}>Open Card</Button>
<Button disabled render={<a href="/docs/components/card" />}>Not available</Button>`}
        >
          <Button render={<a href="/docs/components/card" />}>Open Card</Button>
          <Button disabled render={<a href="/docs/components/card" />}>Not available</Button>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Sizes">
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
            type: '"default" | "secondary" | "outline" | "ghost" | "link" | "destructive" | "glass"',
            default: '"default"',
            description: "How the button looks. Default is the brand color with the glass shine; link is text only, underlined on hover.",
          },
          { name: "size", type: '"sm" | "default" | "lg" | "icon"', default: '"default"', description: "Height and padding. icon is square." },
          { name: "shape", type: '"rounded" | "pill"', default: '"rounded"', description: "rounded follows --orbit-radius; pill is fully round." },
          { name: "disabled", type: "boolean", default: "false", description: "Fades the button and ignores clicks, also when it renders as a link." },
          { name: "loading", type: "boolean", default: "false", description: "Shows a spinner and ignores clicks. Sets aria-busy and aria-disabled; focus stays on the button." },
          { name: "loadingText", type: "ReactNode", description: "Label shown while loading, for example \"Saving…\". Defaults to the normal label." },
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
