import { Check } from "lucide-react";
import { Button } from "@registry/button";
import { ComponentPreview } from "@/components/component-preview";
import { CodeBlock } from "@/components/doc-page";

export default function ButtonPage() {
  return (
    <div className="p-8 max-w-3xl space-y-10">
      <div>
        <h1 className="text-4xl font-bold tracking-tight mb-2">Button</h1>
        <p className="text-[var(--orbit-muted-foreground)]">
          A glass button with a soft shine and a small lift. Rounded or pill, with label and
          icon-only sizes, 44px tall on phones.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Default</h2>
        <ComponentPreview code={`<Button>Label</Button>`}>
          <Button>Label</Button>
        </ComponentPreview>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Shape</h2>
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          <code>rounded</code> (default) follows <code>--orbit-radius</code>; <code>pill</code> is fully round.
        </p>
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
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Variants</h2>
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
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Sizes</h2>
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
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Hover, cursor and shadow</h2>
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          On hover the button shows the pointer cursor, like every glass-orbit control, and the
          default button lifts a little: a 1px contact shadow plus a short tinted shadow under it,
          no glow around it. A disabled button ignores the mouse, so it shows no pointer.
        </p>
        <ComponentPreview
          code={`<Button>Hover me</Button>
<Button disabled>Disabled</Button>
<Button className="cursor-default">Arrow cursor</Button>`}
        >
          <Button>Hover me</Button>
          <Button disabled>Disabled</Button>
          <Button className="cursor-default">Arrow cursor</Button>
        </ComponentPreview>
        <CodeBlock>{`/* Arrow cursor on every glass-orbit control */
:root { --orbit-cursor: default; }

/* Flat primary button: only the 1px contact shadow */
:root { --orbit-glow-intensity: 0; }`}</CodeBlock>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Installation</h2>
        <CodeBlock>{`npx glass-orbit add button`}</CodeBlock>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Usage</h2>
        <CodeBlock>{`import { Button } from "@/components/glass-orbit/button"

export default function Page() {
  return <Button variant="default">Click me</Button>
}`}</CodeBlock>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">API Reference</h2>
        <div className="text-sm text-[var(--orbit-muted-foreground)] space-y-3">
          <div>
            <h3 className="font-medium text-[var(--orbit-foreground)] mb-1">variant</h3>
            <p><code className="bg-[var(--orbit-muted)] px-1.5 py-0.5 rounded text-[var(--orbit-foreground)]">"default" | "secondary" | "outline" | "ghost" | "destructive" | "glass"</code></p>
          </div>
          <div>
            <h3 className="font-medium text-[var(--orbit-foreground)] mb-1">size</h3>
            <p><code className="bg-[var(--orbit-muted)] px-1.5 py-0.5 rounded text-[var(--orbit-foreground)]">"sm" | "default" | "lg" | "icon"</code></p>
          </div>
          <div>
            <h3 className="font-medium text-[var(--orbit-foreground)] mb-1">shape</h3>
            <p><code className="bg-[var(--orbit-muted)] px-1.5 py-0.5 rounded text-[var(--orbit-foreground)]">"rounded" | "pill"</code></p>
          </div>
          <div>
            <h3 className="font-medium text-[var(--orbit-foreground)] mb-1">render</h3>
            <p><code className="bg-[var(--orbit-muted)] px-1.5 py-0.5 rounded text-[var(--orbit-foreground)]">ReactElement | function</code> — render as your own element, e.g. <code className="bg-[var(--orbit-muted)] px-1.5 py-0.5 rounded text-[var(--orbit-foreground)]">{"render={<a href=\"/x\" />}"}</code> (Base UI render prop). <code className="bg-[var(--orbit-muted)] px-1.5 py-0.5 rounded text-[var(--orbit-foreground)]">asChild</code> still works as a deprecated alias.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
