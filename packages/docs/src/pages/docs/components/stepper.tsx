import { useState } from "react";
import { Card } from "@registry/card";
import { Field, FieldError, FieldLabel } from "@registry/field";
import { Input } from "@registry/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@registry/select";
import {
  Stepper,
  StepperActions,
  StepperBack,
  StepperDescription,
  StepperItem,
  StepperList,
  StepperNext,
  StepperPanel,
  StepperTitle,
} from "@registry/stepper";
import { Textarea } from "@registry/textarea";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const formExample = `const [step, setStep] = useState("shop");
const [name, setName] = useState("Paper Lantern");
const [country, setCountry] = useState<string | null>(null);
const [checked, setChecked] = useState(false);

const missing = { name: !name.trim(), country: !country };
const mistakes = checked ? Number(missing.name) + Number(missing.country) : 0;

<Stepper value={step} onValueChange={setStep}>
  <StepperList aria-label="Open a shop">
    <StepperItem value="account">
      <StepperTitle>Account</StepperTitle>
      <StepperDescription>Name and email</StepperDescription>
    </StepperItem>
    <StepperItem value="shop" status={mistakes > 0 ? "error" : undefined}>
      <StepperTitle>Shop details</StepperTitle>
      <StepperDescription>
        {mistakes > 0 ? \`\${mistakes} \${mistakes === 1 ? "field" : "fields"} to fix\` : "What you sell"}
      </StepperDescription>
    </StepperItem>
    <StepperItem value="shipping">
      <StepperTitle>Shipping</StepperTitle>
      <StepperDescription>Where and how much</StepperDescription>
    </StepperItem>
    <StepperItem value="review">
      <StepperTitle>Review</StepperTitle>
      <StepperDescription>Check and open</StepperDescription>
    </StepperItem>
  </StepperList>
  <hr className="max-md:hidden" />

  <StepperPanel value="account" className="grid gap-4">
    <h3 className="font-semibold max-md:hidden">Account</h3>
    <Field>
      <FieldLabel>Email</FieldLabel>
      <Input type="email" defaultValue="ada@example.com" />
    </Field>
  </StepperPanel>

  <StepperPanel value="shop" className="grid gap-4 md:grid-cols-2">
    <h3 className="font-semibold max-md:hidden md:col-span-2">Shop details</h3>
    <Field invalid={checked && missing.name}>
      <FieldLabel required>Shop name</FieldLabel>
      <Input value={name} onChange={(event) => setName(event.target.value)} />
      <FieldError match={checked && missing.name}>Give your shop a name</FieldError>
    </Field>
    <Field invalid={checked && missing.country}>
      <FieldLabel required>Country</FieldLabel>
      <Select value={country} onValueChange={setCountry}>
        <SelectTrigger><SelectValue placeholder="Choose a country" /></SelectTrigger>
        <SelectContent title="Country">
          {countries.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
        </SelectContent>
      </Select>
      <FieldError match={checked && missing.country}>Choose a country</FieldError>
    </Field>
    <Field className="md:col-span-2">
      <FieldLabel>About the shop</FieldLabel>
      <Textarea defaultValue="Handmade lamps and lanterns for small homes." />
    </Field>
  </StepperPanel>

  <StepperPanel value="shipping" className="grid gap-4">
    <h3 className="font-semibold max-md:hidden">Shipping</h3>
    <Field>
      <FieldLabel>Delivery price</FieldLabel>
      <Input inputMode="decimal" defaultValue="10.00" />
    </Field>
  </StepperPanel>

  <StepperPanel value="review" className="grid gap-2 text-sm">
    <h3 className="text-base font-semibold max-md:hidden">Review</h3>
    <p>{name}, {country}</p>
  </StepperPanel>

  <StepperActions>
    <StepperBack />
    <StepperNext
      onClick={(event) => {
        if (step !== "shop") return;
        const wrong = missing.name || missing.country;
        setChecked(wrong);
        // Stays on this step; focus goes to the first wrong field
        if (wrong) event.preventDefault();
      }}
    >
      {step === "review" ? "Open shop" : undefined}
    </StepperNext>
  </StepperActions>
</Stepper>`;

const progressExample = `<Stepper value="shipping">
  <StepperList aria-label="Order progress">
    <StepperItem value="account"><StepperTitle>Account</StepperTitle></StepperItem>
    <StepperItem value="shop"><StepperTitle>Shop details</StepperTitle></StepperItem>
    <StepperItem value="shipping"><StepperTitle>Shipping</StepperTitle></StepperItem>
    <StepperItem value="review"><StepperTitle>Review</StepperTitle></StepperItem>
  </StepperList>
</Stepper>`;

const anyOrderExample = `<Stepper defaultValue="shop" linear={false}>
  <StepperList aria-label="Shop settings">
    <StepperItem value="account"><StepperTitle>Account</StepperTitle></StepperItem>
    <StepperItem value="shop"><StepperTitle>Shop details</StepperTitle></StepperItem>
    <StepperItem value="shipping"><StepperTitle>Shipping</StepperTitle></StepperItem>
    <StepperItem value="review" disabled><StepperTitle>Review</StepperTitle></StepperItem>
  </StepperList>
</Stepper>`;

const doneExample = `<Stepper value="review">
  <StepperList aria-label="Shop setup">
    <StepperItem value="account"><StepperTitle>Account</StepperTitle></StepperItem>
    <StepperItem value="shop"><StepperTitle>Shop details</StepperTitle></StepperItem>
    <StepperItem value="shipping"><StepperTitle>Shipping</StepperTitle></StepperItem>
    <StepperItem value="review" status="done"><StepperTitle>Review</StepperTitle></StepperItem>
  </StepperList>
</Stepper>`;

export default function StepperPage() {
  return (
    <DocPage
      usage={{
        use: ["A long form split into 3 to 5 steps", "Showing how far a set-up or a checkout has come"],
        avoid: ["The history of an order: use Timeline", "Switching between views in any order: use Tabs", "More than about 6 steps: group them first"],
      }}
      accessibility={[
        "A navigation landmark with a label and an ordered list; the current step has aria-current=\"step\".",
        "Each step says Done, Current, Upcoming or Error before its title, so the colour is not the only signal.",
        "Tab goes through the steps you can press. The others are plain text.",
        "After Back, Next or a pressed step, focus goes to the heading in the new panel, or to the panel when it has no visible heading.",
        "When Next stays on the step, focus goes to the first field with aria-invalid=\"true\".",
      ]}
      title="Stepper"
      description="A long form in a few steps. A row of steps on desktop; on phones the step you are on, a progress bar, and Back and Next at the bottom of the screen."
    >
      <DocSection
        title="A form in steps"
        description="Press Next without a country to see the error state. Done steps are buttons; on phones the title opens a sheet with all the steps."
      >
        <ComponentPreview code={formExample}>
          <FormDemo />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Only progress"
        description={
          <>
            Give it a <code>value</code> and no <code>onValueChange</code>, and nothing can be pressed. Leave out{" "}
            <code>StepperDescription</code> for titles only.
          </>
        }
      >
        <ComponentPreview code={progressExample}>
          <Stepper value="shipping">
            <StepperList aria-label="Order progress">
              <StepperItem value="account"><StepperTitle>Account</StepperTitle></StepperItem>
              <StepperItem value="shop"><StepperTitle>Shop details</StepperTitle></StepperItem>
              <StepperItem value="shipping"><StepperTitle>Shipping</StepperTitle></StepperItem>
              <StepperItem value="review"><StepperTitle>Review</StepperTitle></StepperItem>
            </StepperList>
          </Stepper>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Steps in any order"
        description={
          <>
            The steps after the current one are locked. <code>linear={"{false}"}</code> opens them all, except the ones
            with <code>disabled</code>, which Back and Next skip too.
          </>
        }
      >
        <ComponentPreview code={anyOrderExample}>
          <Stepper defaultValue="shop" linear={false}>
            <StepperList aria-label="Shop settings">
              <StepperItem value="account"><StepperTitle>Account</StepperTitle></StepperItem>
              <StepperItem value="shop"><StepperTitle>Shop details</StepperTitle></StepperItem>
              <StepperItem value="shipping"><StepperTitle>Shipping</StepperTitle></StepperItem>
              <StepperItem value="review" disabled><StepperTitle>Review</StepperTitle></StepperItem>
            </StepperList>
          </Stepper>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="All done"
        description={
          <>
            Pass <code>status="done"</code> to the last step once everything is finished.
          </>
        }
      >
        <ComponentPreview code={doneExample}>
          <Stepper value="review">
            <StepperList aria-label="Shop setup">
              <StepperItem value="account"><StepperTitle>Account</StepperTitle></StepperItem>
              <StepperItem value="shop"><StepperTitle>Shop details</StepperTitle></StepperItem>
              <StepperItem value="shipping"><StepperTitle>Shipping</StepperTitle></StepperItem>
              <StepperItem value="review" status="done"><StepperTitle>Review</StepperTitle></StepperItem>
            </StepperList>
          </Stepper>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Checking a step">
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          <code>StepperNext</code> goes on by itself. To stay, call <code>event.preventDefault()</code> in its{" "}
          <code>onClick</code>, or leave <code>value</code> as it is in <code>onValueChange</code>. Mark the wrong fields as
          invalid and focus goes to the first one, also when the answer comes later from your server. Keep that error state in the component that
          renders Stepper, or above it. In a{" "}
          <code>&lt;form&gt;</code>, use <code>type="submit"</code>: the browser checks the fields first, and your{" "}
          <code>onSubmit</code> changes the step.
        </p>
        <CodeBlock>{`<form onSubmit={(event) => { event.preventDefault(); setStep("shipping"); }}>
  <StepperPanel value="shop">…</StepperPanel>
  <StepperActions>
    <StepperBack />
    <StepperNext type="submit" />
  </StepperActions>
</form>`}</CodeBlock>
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          A panel leaves the page when another step shows. Keep what was typed in your own state, or pass{" "}
          <code>keepMounted</code> to hide it instead. Hidden fields are sent with the form, but the browser can't show its
          own message on a hidden required one.
        </p>
      </DocSection>

      <DocSection title="On phones">
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          Below 768px <code>StepperActions</code> is a bar at the bottom of the screen, above the keyboard (with{" "}
          <code>&lt;WebViewSetup /&gt;</code> on the page) and the home indicator, with space kept free for it at the end of
          the form. A parent with a blur or a transform, such as a glass Card or a dialog, holds a fixed bar inside itself:
          there, use <code>position="static"</code> to put the buttons under the form. The row of steps also turns into the
          phone form when its container gets too narrow: below 27rem for 3 steps, 36rem for 4, 45rem for 5 and 58rem for 6 or more.
        </p>
      </DocSection>

      <DocSection title="Your own words">
        <CodeBlock>{`<Stepper
  labels={{
    steps: "Langkah",
    step: (step, total) => \`Langkah \${step} dari \${total}\`,
    position: (step, total) => \`\${step} dari \${total}\`,
    upNext: (title) => <>Berikutnya: {title}</>,
    allSteps: "Semua langkah",
    done: "Selesai", current: "Sekarang", upcoming: "Berikutnya", error: "Perlu diperbaiki",
    here: "Anda di sini",
    opensAfter: (step) => \`Terbuka setelah langkah \${step}\`,
    unavailable: "Tidak tersedia",
    close: "Tutup",
    back: "Kembali", next: "Lanjut", finish: "Selesai",
  }}
>`}</CodeBlock>
      </DocSection>

      <InstallSection name="stepper" />

      <DocSection title="Usage">
        <CodeBlock>{`import {
  Stepper, StepperList, StepperItem, StepperTitle, StepperDescription,
  StepperPanel, StepperActions, StepperBack, StepperNext,
} from "@/components/glass-orbit/stepper"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "Stepper value", type: "string", description: "the current step; steps before it are done, steps after it upcoming" },
          { name: "Stepper defaultValue", type: "string", description: "the step to start on when you don't keep value yourself (default the first)" },
          { name: "Stepper onValueChange", type: "(value: string) => void", description: "a step, Back or Next was pressed. With value and without this, it only shows progress" },
          { name: "Stepper linear", type: "boolean", description: "lock the steps after the current one (default true)" },
          { name: "Stepper onComplete", type: "() => void", description: "StepperNext was pressed on the last step" },
          { name: "Stepper labels", type: "Partial<StepperLabels>", description: "every built-in word" },
          { name: "StepperList", type: "part", description: 'a nav with the ordered list, and the phone form. Name it with aria-label (default "Steps"). StepperItems go right inside it' },
          { name: "StepperItem value", type: "string", description: "names the step" },
          { name: "StepperItem status", type: '"done" | "current" | "upcoming" | "error"', description: "worked out from value; pass error for a step with mistakes. A step after the current one with done can be pressed too" },
          { name: "StepperItem disabled", type: "boolean", description: "can't be pressed; Back and Next skip it" },
          { name: "StepperTitle, StepperDescription", type: "part", description: "the words of a step. On phones the description of an error step shows after \"Step 2 of 4\"" },
          { name: "StepperPanel value", type: "string", description: "the step it belongs to" },
          { name: "StepperPanel keepMounted", type: "boolean", description: "hide it instead of removing it while another step shows (default false)" },
          { name: "StepperActions position", type: '"fixed" | "static"', description: "on phones: at the bottom of the screen (default) or under the form" },
          { name: "StepperBack, StepperNext", type: "Button props", description: "48px tall on phones; children replace the label. No Back on the first step; Next says Finish on the last" },
        ]}
      />
    </DocPage>
  );
}

const countries = ["Indonesia", "Japan", "Netherlands", "Portugal"];

function FormDemo() {
  const [step, setStep] = useState("shop");
  const [name, setName] = useState("Paper Lantern");
  const [country, setCountry] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  const missing = { name: !name.trim(), country: !country };
  const mistakes = checked ? Number(missing.name) + Number(missing.country) : 0;

  return (
    // The transform keeps the phone bar at the bottom of this box instead of over the docs page
    <Card className="w-full p-4 md:p-6 max-md:[transform:translateZ(0)] max-md:overflow-hidden">
      <Stepper value={step} onValueChange={setStep}>
        <StepperList aria-label="Open a shop">
          <StepperItem value="account">
            <StepperTitle>Account</StepperTitle>
            <StepperDescription>Name and email</StepperDescription>
          </StepperItem>
          <StepperItem value="shop" status={mistakes > 0 ? "error" : undefined}>
            <StepperTitle>Shop details</StepperTitle>
            <StepperDescription>
              {mistakes > 0 ? `${mistakes} ${mistakes === 1 ? "field" : "fields"} to fix` : "What you sell"}
            </StepperDescription>
          </StepperItem>
          <StepperItem value="shipping">
            <StepperTitle>Shipping</StepperTitle>
            <StepperDescription>Where and how much</StepperDescription>
          </StepperItem>
          <StepperItem value="review">
            <StepperTitle>Review</StepperTitle>
            <StepperDescription>Check and open</StepperDescription>
          </StepperItem>
        </StepperList>
        <hr className="max-md:hidden" />

        <StepperPanel value="account" className="grid gap-4">
          <h3 className="font-semibold max-md:hidden">Account</h3>
          <Field>
            <FieldLabel>Email</FieldLabel>
            <Input type="email" defaultValue="ada@example.com" />
          </Field>
        </StepperPanel>

        <StepperPanel value="shop" className="grid gap-4 md:grid-cols-2">
          <h3 className="font-semibold max-md:hidden md:col-span-2">Shop details</h3>
          <Field invalid={checked && missing.name}>
            <FieldLabel required>Shop name</FieldLabel>
            <Input value={name} onChange={(event) => setName(event.target.value)} />
            <FieldError match={checked && missing.name}>Give your shop a name</FieldError>
          </Field>
          <Field invalid={checked && missing.country}>
            <FieldLabel required>Country</FieldLabel>
            <Select value={country} onValueChange={setCountry}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a country" />
              </SelectTrigger>
              <SelectContent title="Country">
                {countries.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError match={checked && missing.country}>Choose a country</FieldError>
          </Field>
          <Field className="md:col-span-2">
            <FieldLabel>About the shop</FieldLabel>
            <Textarea defaultValue="Handmade lamps and lanterns for small homes." />
          </Field>
        </StepperPanel>

        <StepperPanel value="shipping" className="grid gap-4">
          <h3 className="font-semibold max-md:hidden">Shipping</h3>
          <Field>
            <FieldLabel>Delivery price</FieldLabel>
            <Input inputMode="decimal" defaultValue="10.00" />
          </Field>
        </StepperPanel>

        <StepperPanel value="review" className="grid gap-2 text-sm">
          <h3 className="text-base font-semibold max-md:hidden">Review</h3>
          <p>
            {name}, {country}
          </p>
        </StepperPanel>

        <StepperActions>
          <StepperBack />
          <StepperNext
            onClick={(event) => {
              if (step !== "shop") return;
              const wrong = missing.name || missing.country;
              setChecked(wrong);
              if (wrong) event.preventDefault();
            }}
          >
            {step === "review" ? "Open shop" : undefined}
          </StepperNext>
        </StepperActions>
      </Stepper>
    </Card>
  );
}
