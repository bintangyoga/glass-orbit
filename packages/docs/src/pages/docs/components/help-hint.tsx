import { Info, Repeat2, Undo2, Wallet } from "lucide-react";
import { Button } from "@registry/button";
import { Field, FieldDescription, FieldLabel, FieldLabelRow } from "@registry/field";
import { HelpHint, HelpHintContent, HelpHintTrigger } from "@registry/help-hint";
import { Input } from "@registry/input";
import { Popover, PopoverTrigger } from "@registry/popover";
import { StatCard, StatCardGrid } from "@registry/stat-card";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function HelpHintPage() {
  return (
    <DocPage
      usage={{
        use: ["Explaining a word or a number in one or two sentences", "Help that most people need once"],
        avoid: ["Anything people need to finish the form: use FieldDescription", "Naming an icon button: use Tooltip"],
      }}
      accessibility={[
        'A button named "Help: Repeat rate" that says whether it is open.',
        "Enter or Space opens it. Escape or a tap outside closes it, and the focus returns to the ?.",
        "The text is the panel's description, so it is read out on opening.",
        "On phones the ? takes touches on 44 by 44px. In a Field that area ends where the input starts.",
      ]}
      title="Help Hint"
      description="A small ? next to a label. Tap or click it for one or two sentences. Built on Popover, not Tooltip, so it works on a phone too."
    >
      <DocSection
        title="In a field"
        description={
          <>
            Put it next to the label, not inside it: inside, a tap would focus the input. <code>FieldLabelRow</code> with{" "}
            <code>justify-start gap-1.5</code> keeps the two together.
          </>
        }
      >
        <ComponentPreview
          code={`<Field>
  <FieldLabelRow className="justify-start gap-1.5">
    <FieldLabel>Lead time</FieldLabel>
    <HelpHint label="Lead time">
      Days between placing an order with your supplier and the goods reaching your shelf.
    </HelpHint>
  </FieldLabelRow>
  <Input inputMode="numeric" defaultValue="5" />
  <FieldDescription>From order to arrival.</FieldDescription>
</Field>`}
        >
          <div className="grid w-full max-w-lg gap-5 sm:grid-cols-2">
            <Field>
              <FieldLabelRow className="justify-start gap-1.5">
                <FieldLabel>Reorder level</FieldLabel>
                <HelpHint label="Reorder level">The number of pieces left at which it is time to order more.</HelpHint>
              </FieldLabelRow>
              <Input inputMode="numeric" defaultValue="20" />
              <FieldDescription>We remind you when stock drops below this.</FieldDescription>
            </Field>
            <Field>
              <FieldLabelRow className="justify-start gap-1.5">
                <FieldLabel>Lead time</FieldLabel>
                <HelpHint label="Lead time">
                  Days between placing an order with your supplier and the goods reaching your shelf.
                </HelpHint>
              </FieldLabelRow>
              <Input inputMode="numeric" defaultValue="5" />
              <FieldDescription>From order to arrival.</FieldDescription>
            </Field>
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="In a stat card"
        description="Put it in the label, right after the last word with no space between. It brings its own gap, and stays with that word when the label wraps."
      >
        <ComponentPreview
          code={`<StatCard
  label={
    <>
      Repeat rate
      <HelpHint label="Repeat rate">Buyers who ordered again within 60 days of their first order.</HelpHint>
    </>
  }
  value="31.4%"
  change={2.1}
  changeLabel="vs last month"
  icon={<Repeat2 />}
/>`}
        >
          <StatCardGrid columns={3} className="w-full">
            <StatCard label="Sales" value="$12,450" change={8.2} changeLabel="vs last month" icon={<Wallet />} />
            <StatCard
              label={
                <>
                  Repeat rate
                  <HelpHint label="Repeat rate">Buyers who ordered again within 60 days of their first order.</HelpHint>
                </>
              }
              value="31.4%"
              change={2.1}
              changeLabel="vs last month"
              icon={<Repeat2 />}
            />
            <StatCard
              label={
                <>
                  Return rate
                  <HelpHint label="Return rate">Orders sent back, out of all orders delivered this month.</HelpHint>
                </>
              }
              value="4.8%"
              change={0.6}
              invert
              changeLabel="vs last month"
              icon={<Undo2 />}
            />
          </StatCardGrid>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="With a title and a link"
        description="A link of its own after a paragraph is underlined on hover. A link inside a sentence is always underlined."
      >
        <ComponentPreview
          code={`<HelpHint label="Repeat rate" title="Repeat rate">
  <p>Buyers who ordered again within 60 days of their first order.</p>
  <a href="/docs/components/stat-card">How we count it</a>
</HelpHint>`}
        >
          <p className="text-sm font-medium">
            Repeat rate
            <HelpHint label="Repeat rate" title="Repeat rate">
              <p>Buyers who ordered again within 60 days of their first order.</p>
              <a href="/docs/components/stat-card">How we count it</a>
            </HelpHint>
          </p>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Longer help"
        description={
          <>
            The panel stays small on phones too. <code>layout="responsive"</code> opens a bottom sheet there, titled with{" "}
            <code>label</code> unless you pass a <code>title</code>, and the panel from 768px up.
          </>
        }
      >
        <ComponentPreview
          code={`<HelpHint label="Lead time" layout="responsive">
  <p>Days between placing an order with your supplier and the goods reaching your shelf.</p>
  <p>We add it to the reorder level, so you get the reminder early enough.</p>
</HelpHint>`}
        >
          <p className="text-sm font-medium">
            Lead time
            <HelpHint label="Lead time" layout="responsive">
              <p>Days between placing an order with your supplier and the goods reaching your shelf.</p>
              <p>We add it to the reorder level, so you get the reminder early enough.</p>
            </HelpHint>
          </p>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Your own trigger"
        description={
          <>
            <code>HelpHint</code> is a <code>Popover</code> with <code>HelpHintTrigger</code> and{" "}
            <code>HelpHintContent</code>. Use the parts to change one of them, here a text button in place of the ?.{" "}
            <code>modal={"{false}"}</code> keeps the page scrollable behind the small panel on phones.
          </>
        }
      >
        <ComponentPreview
          code={`<Popover modal={false}>
  <PopoverTrigger render={<Button variant="link" size="sm" />}>What are these fees?</PopoverTrigger>
  <HelpHintContent label="Fees">
    The marketplace keeps 4% of each order. We add nothing on top.
  </HelpHintContent>
</Popover>

// The ? button with your own icon
<HelpHintTrigger label="Fees"><Info /></HelpHintTrigger>`}
        >
          <Popover modal={false}>
            <PopoverTrigger render={<Button variant="link" size="sm" />}>What are these fees?</PopoverTrigger>
            <HelpHintContent label="Fees">The marketplace keeps 4% of each order. We add nothing on top.</HelpHintContent>
          </Popover>
          <span className="inline-flex items-center text-sm font-medium">
            Fees
            <Popover modal={false}>
              <HelpHintTrigger label="Fees">
                <Info aria-hidden />
              </HelpHintTrigger>
              <HelpHintContent label="Fees">The marketplace keeps 4% of each order. We add nothing on top.</HelpHintContent>
            </Popover>
          </span>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Glass off">
        <ComponentPreview code={`<HelpHint label="Repeat rate" glass={false}>…</HelpHint>`}>
          <p className="text-sm font-medium">
            Repeat rate
            <HelpHint label="Repeat rate" glass={false}>
              Buyers who ordered again within 60 days of their first order.
            </HelpHint>
          </p>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="help-hint" />

      <DocSection title="Usage">
        <CodeBlock>{`import { HelpHint } from "@/components/glass-orbit/help-hint"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "label", type: "string", description: 'Required. What the hint explains: the button is named "Help: " and this, and it names the panel.' },
          { name: "triggerLabel", type: "string", default: '"Help: {label}"', description: "The button's whole name for screen readers, for example in another language." },
          { name: "title", type: "ReactNode", description: "A title above the text." },
          { name: "side", type: '"top" | "bottom" | "left" | "right"', default: '"top"', description: "Where the panel opens. It flips to the other side when there is no room, and keeps 16px from the screen edge." },
          { name: "align", type: '"start" | "center" | "end"', default: '"center"', description: "How the panel lines up with the ?." },
          { name: "layout", type: '"popover" | "responsive" | "sheet"', default: '"popover"', description: "A small panel everywhere, a sheet on phones, or always a sheet." },
          { name: "glass", type: "boolean", default: "true", description: "Glass or solid panel." },
          { name: "closeLabel", type: "string", default: '"Close"', description: "Name of the X on the sheet, for screen readers." },
          { name: "open / defaultOpen / onOpenChange", type: "Base UI Popover props", description: "Control it from outside." },
          { name: "HelpHintTrigger", type: "part", description: "The ? button: label, triggerLabel, className, and your own icon as children. Inside a Popover." },
          { name: "HelpHintContent", type: "part", description: "The panel: label, title, glass and the PopoverContent props. Inside a Popover." },
        ]}
      />
    </DocPage>
  );
}
