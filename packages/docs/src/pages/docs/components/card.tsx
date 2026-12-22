import { Button } from "@registry/button";
import { Badge } from "@registry/badge";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@registry/card";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function CardPage() {
  return (
    <DocPage
      usage={{ use: ["Grouping related content on a surface", "A clickable summary with a title and a few lines"], avoid: ["Page layout: use plain containers", "Data in rows: use Table"] }}
      accessibility={["CardTitle is an <h3> heading, so screen readers can jump to it. Pick the level that fits your page with render, for example render={<h2 />}.", "A clickable card should be one link or button, not a whole card full of them."]}
      title="Card"
      description="A glass surface for grouping content, built from parts you combine: header, title, description, action, content and footer. Tighter padding on phones."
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

      <DocSection title="Heading level" description="CardTitle is an h3. Give it another level with render when the card sits straight under the page title; the look stays the same.">
        <ComponentPreview code={`<CardTitle render={<h2 />}>Bookings</CardTitle>`}>
          <Card className="w-full max-w-sm">
            <CardHeader>
              <CardTitle render={<h2 />}>Bookings</CardTitle>
              <CardDescription>This title is an h2.</CardDescription>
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
          { name: "interactive", type: "boolean", description: "hover and press feedback for clickable cards" },
          { name: "render", type: "ReactElement | function", description: "render as your own element, e.g. a link (Base UI render prop)" },
          { name: "CardTitle render", type: "ReactElement | function", description: "another heading level, e.g. <h2 />; default h3" },
          { name: "asChild", type: "boolean", description: "deprecated alias of render, still works" },
        ]}
      />
    </DocPage>
  );
}
