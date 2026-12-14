import { Button } from "@registry/button";
import { Badge } from "@registry/badge";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@registry/card";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function CardPage() {
  return (
    <DocPage
      title="Card"
      description="A glass surface with a gradient rim and soft inner depth for grouping content, built from parts you combine: header, title, description, action, content and footer. Tighter padding on phones."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<Card>
  <CardHeader>
    <CardTitle>Weekend in Bandung</CardTitle>
    <CardDescription>3 nights, 2 guests</CardDescription>
    <CardAction>
      <Badge variant="glass">Confirmed</Badge>
    </CardAction>
  </CardHeader>
  <CardContent>Check-in Friday from 2 PM.</CardContent>
  <CardFooter>
    <Button>View booking</Button>
  </CardFooter>
</Card>`}
        >
          <Card className="w-full max-w-sm">
            <CardHeader>
              <CardTitle>Weekend in Bandung</CardTitle>
              <CardDescription>3 nights, 2 guests</CardDescription>
              <CardAction>
                <Badge variant="glass">Confirmed</Badge>
              </CardAction>
            </CardHeader>
            <CardContent className="text-sm">Check-in Friday from 2 PM.</CardContent>
            <CardFooter>
              <Button className="w-full sm:w-auto">View booking</Button>
            </CardFooter>
          </Card>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Variants">
        <ComponentPreview code={`<Card variant="glass" />  <Card variant="solid" />  <Card variant="outline" />`}>
          {(["glass", "solid", "outline"] as const).map((variant) => (
            <Card key={variant} variant={variant} className="w-full sm:w-44">
              <CardHeader>
                <CardTitle className="capitalize">{variant}</CardTitle>
                <CardDescription>variant="{variant}"</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </ComponentPreview>
      </DocSection>

      <DocSection title="Tint" description="tint colours the rim and the glow inside the card. Any CSS colour or variable.">
        <ComponentPreview code={`<Card tint="#14b8a6">…</Card>  <Card tint="#f59e0b">…</Card>`}>
          {[
            ["#14b8a6", "Bonus balance", "tint=\"#14b8a6\""],
            ["#f59e0b", "Expiring soon", "tint=\"#f59e0b\""],
          ].map(([tint, title, desc]) => (
            <Card key={tint} tint={tint} className="w-full sm:w-56">
              <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{desc}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </ComponentPreview>
      </DocSection>

      <DocSection title="As a link" description="render turns the card into your own element; interactive adds hover and press feedback.">
        <ComponentPreview
          code={`<Card render={<a href="/docs/components/dialog" />} interactive>
  …
</Card>`}
        >
          <Card render={<a href="/docs/components/dialog" />} interactive className="w-full max-w-sm">
            <CardHeader>
              <CardTitle>Dialog</CardTitle>
              <CardDescription>Bottom sheet on phones, modal on desktop.</CardDescription>
            </CardHeader>
          </Card>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="card" />

      <DocSection title="Usage">
        <CodeBlock>{`import {
  Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter,
} from "@/components/glass-orbit/card"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "variant", type: '"glass" | "solid" | "outline"', description: "default glass" },
          { name: "tint", type: "string", description: "colour for the rim and inner glow (glass and solid), any CSS colour" },
          { name: "interactive", type: "boolean", description: "hover and press feedback for clickable cards" },
          { name: "render", type: "ReactElement | function", description: "render as your own element, e.g. a link (Base UI render prop)" },
          { name: "asChild", type: "boolean", description: "deprecated alias of render, still works" },
        ]}
      />
    </DocPage>
  );
}
