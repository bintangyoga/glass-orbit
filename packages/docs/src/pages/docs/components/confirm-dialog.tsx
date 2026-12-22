import { useRef, useState } from "react";
import { Ban, Trash2 } from "lucide-react";
import { Button } from "@registry/button";
import {
  ConfirmDialog,
  ConfirmDialogAction,
  ConfirmDialogCancel,
  ConfirmDialogContent,
  ConfirmDialogDescription,
  ConfirmDialogFooter,
  ConfirmDialogHeader,
  ConfirmDialogIcon,
  ConfirmDialogTitle,
  ConfirmDialogTrigger,
} from "@registry/confirm-dialog";
import { Input } from "@registry/input";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const example = `<ConfirmDialog tone="destructive" onConfirm={() => deleteCatalogue(id)}>
  <ConfirmDialogTrigger render={<Button variant="outline" />}>Delete</ConfirmDialogTrigger>
  <ConfirmDialogContent>
    <ConfirmDialogHeader>
      <ConfirmDialogIcon><Trash2 /></ConfirmDialogIcon>
      <ConfirmDialogTitle>Delete “Spring catalogue”?</ConfirmDialogTitle>
      <ConfirmDialogDescription>
        24 files and their comments are removed for everyone. You can’t undo this.
      </ConfirmDialogDescription>
    </ConfirmDialogHeader>
    <ConfirmDialogFooter>
      <ConfirmDialogCancel>Cancel</ConfirmDialogCancel>
      <ConfirmDialogAction>Delete catalogue</ConfirmDialogAction>
    </ConfirmDialogFooter>
  </ConfirmDialogContent>
</ConfirmDialog>`;

const defaultToneExample = `<ConfirmDialog onConfirm={publish}>
  <ConfirmDialogTrigger render={<Button />}>Publish</ConfirmDialogTrigger>
  <ConfirmDialogContent>
    <ConfirmDialogHeader>
      <ConfirmDialogTitle>Publish 12 changes?</ConfirmDialogTitle>
      <ConfirmDialogDescription>Customers see the new prices right away.</ConfirmDialogDescription>
    </ConfirmDialogHeader>
    <ConfirmDialogFooter>
      <ConfirmDialogCancel>Not now</ConfirmDialogCancel>
      <ConfirmDialogAction>Publish</ConfirmDialogAction>
    </ConfirmDialogFooter>
  </ConfirmDialogContent>
</ConfirmDialog>`;

const loadingExample = `const [error, setError] = useState("");

<ConfirmDialog
  tone="destructive"
  onOpenChange={() => setError("")}
  onConfirm={async () => {
    setError("");
    try {
      await cancelOrder(1042);
    } catch (reason) {
      setError("That didn’t work. Try again.");
      throw reason; // a rejected Promise keeps the dialog open
    }
  }}
>
  <ConfirmDialogTrigger render={<Button variant="outline" />}>Cancel order</ConfirmDialogTrigger>
  <ConfirmDialogContent>
    <ConfirmDialogHeader>
      <ConfirmDialogIcon><Ban /></ConfirmDialogIcon>
      <ConfirmDialogTitle>Cancel this order?</ConfirmDialogTitle>
      <ConfirmDialogDescription>Order 1042 stops and the payment goes back to the buyer.</ConfirmDialogDescription>
    </ConfirmDialogHeader>
    {error && <p role="alert" className="text-sm font-medium text-[var(--orbit-destructive)]">{error}</p>}
    <ConfirmDialogFooter>
      <ConfirmDialogCancel>Keep order</ConfirmDialogCancel>
      <ConfirmDialogAction loadingText="Cancelling…">Cancel order</ConfirmDialogAction>
    </ConfirmDialogFooter>
  </ConfirmDialogContent>
</ConfirmDialog>`;

const typedNameExample = `const [name, setName] = useState("");
const inputRef = useRef<HTMLInputElement>(null);

<ConfirmDialog tone="destructive" onOpenChange={() => setName("")} onConfirm={deleteWorkspace}>
  <ConfirmDialogTrigger render={<Button variant="outline" />}>Delete workspace</ConfirmDialogTrigger>
  <ConfirmDialogContent initialFocus={inputRef}>
    <ConfirmDialogHeader>
      <ConfirmDialogTitle>Delete this workspace?</ConfirmDialogTitle>
      <ConfirmDialogDescription>Type north-studio to confirm.</ConfirmDialogDescription>
    </ConfirmDialogHeader>
    <Input
      ref={inputRef}
      aria-label="Workspace name"
      autoComplete="off"
      autoCapitalize="none"
      value={name}
      onChange={(event) => setName(event.target.value)}
    />
    <ConfirmDialogFooter>
      <ConfirmDialogCancel>Cancel</ConfirmDialogCancel>
      <ConfirmDialogAction disabled={name !== "north-studio"}>Delete workspace</ConfirmDialogAction>
    </ConfirmDialogFooter>
  </ConfirmDialogContent>
</ConfirmDialog>`;

const layoutExample = `<ConfirmDialogContent layout="sheet">…</ConfirmDialogContent>
<ConfirmDialogContent layout="modal">…</ConfirmDialogContent>
<ConfirmDialogContent glass={false}>…</ConfirmDialogContent>`;

export default function ConfirmDialogPage() {
  return (
    <DocPage
      usage={{
        use: ["Asking before something that can't be undone, like deleting", "Asking before something many people will notice, like publishing"],
        avoid: ["A form or details to read: use Dialog", "Steps people can undo: do it, and offer Undo in a Toast"],
      }}
      accessibility={[
        "An alertdialog (Base UI Alert Dialog): the title and description are read out when it opens.",
        'Focus starts on Cancel with tone="destructive" and on the confirm button otherwise. It stays inside and returns to the trigger.',
        "Escape means Cancel. While a confirm is running, Escape and Cancel do nothing, and the confirm button has aria-busy.",
        "The icon is hidden from screen readers.",
      ]}
      title="Confirm Dialog"
      description="Asks before something happens. A bottom sheet with two full-width buttons on phones, a small centered modal from 768px up."
    >
      <DocSection
        title="Default"
        description={
          <>
            <code>tone="destructive"</code> gives a red confirm button and starts the focus on Cancel. A tap outside does
            nothing; Cancel, Escape and swiping the sheet down all mean Cancel.
          </>
        }
      >
        <ComponentPreview code={example}>
          <ConfirmDialog tone="destructive">
            <ConfirmDialogTrigger render={<Button variant="outline" />}>Delete</ConfirmDialogTrigger>
            <DeleteCatalogue />
          </ConfirmDialog>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Default tone" description="For a step that is safe but worth a second look. Focus starts on the confirm button. The icon is optional in both tones.">
        <ComponentPreview code={defaultToneExample}>
          <ConfirmDialog>
            <ConfirmDialogTrigger render={<Button />}>Publish</ConfirmDialogTrigger>
            <ConfirmDialogContent>
              <ConfirmDialogHeader>
                <ConfirmDialogTitle>Publish 12 changes?</ConfirmDialogTitle>
                <ConfirmDialogDescription>Customers see the new prices right away.</ConfirmDialogDescription>
              </ConfirmDialogHeader>
              <ConfirmDialogFooter>
                <ConfirmDialogCancel>Not now</ConfirmDialogCancel>
                <ConfirmDialogAction>Publish</ConfirmDialogAction>
              </ConfirmDialogFooter>
            </ConfirmDialogContent>
          </ConfirmDialog>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Loading"
        description={
          <>
            Return a Promise from <code>onConfirm</code>. Until it settles the confirm button shows a spinner and its{" "}
            <code>loadingText</code>, and the dialog can't be closed. It closes when the Promise resolves and stays open
            when it rejects, so you can say what went wrong; the error is also logged to the console. In this demo the
            first try fails.
          </>
        }
      >
        <ComponentPreview code={loadingExample}>
          <LoadingDemo />
        </ComponentPreview>
        <CodeBlock title="tsx">{`// Or control it yourself, e.g. with a mutation. Then you close it too.
<ConfirmDialog
  open={open}
  onOpenChange={setOpen}
  loading={mutation.isPending}
  onConfirm={() => mutation.mutate(id, { onSuccess: () => setOpen(false) })}
>`}</CodeBlock>
      </DocSection>

      <DocSection
        title="Type a name to confirm"
        description={
          <>
            Anything can sit between the header and the footer. Here the confirm button stays <code>disabled</code> until
            the name matches, and <code>initialFocus</code> starts in the field.
          </>
        }
      >
        <ComponentPreview code={typedNameExample}>
          <TypedNameDemo />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Layout and glass"
        description={
          <>
            <code>layout="responsive"</code> is the default. <code>"sheet"</code> and <code>"modal"</code> keep one form
            at every width, and <code>glass={"{false}"}</code> gives a solid surface.
          </>
        }
      >
        <ComponentPreview code={layoutExample}>
          {(
            [
              ["Always a sheet", { layout: "sheet" }],
              ["Always a modal", { layout: "modal" }],
              ["Glass off", { glass: false }],
            ] as const
          ).map(([label, props]) => (
            <ConfirmDialog key={label} tone="destructive">
              <ConfirmDialogTrigger render={<Button variant="outline" />}>{label}</ConfirmDialogTrigger>
              <DeleteCatalogue {...props} />
            </ConfirmDialog>
          ))}
        </ComponentPreview>
      </DocSection>

      <InstallSection name="confirm-dialog" />

      <DocSection title="Usage">
        <CodeBlock>{`import {
  ConfirmDialog, ConfirmDialogTrigger, ConfirmDialogContent, ConfirmDialogHeader, ConfirmDialogIcon,
  ConfirmDialogTitle, ConfirmDialogDescription, ConfirmDialogFooter, ConfirmDialogCancel, ConfirmDialogAction,
} from "@/components/glass-orbit/confirm-dialog"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "ConfirmDialog tone", type: '"default" | "destructive"', default: '"default"', description: "Colour of the icon and the confirm button, and where the focus starts." },
          { name: "ConfirmDialog onConfirm", type: "() => unknown", description: "Runs when the confirm button is pressed, then the dialog closes. Return a Promise to keep it open and busy until it settles." },
          { name: "ConfirmDialog loading", type: "boolean", description: "Set the busy state yourself. The dialog then doesn't close by itself after confirming, unless onConfirm returns a Promise: close it with open." },
          { name: "ConfirmDialog open / defaultOpen / onOpenChange", type: "Base UI Alert Dialog props", description: "Open it from code, for example from a menu item, without a trigger." },
          { name: "ConfirmDialogContent layout", type: '"responsive" | "sheet" | "modal"', default: '"responsive"', description: "Sheet on phones and modal from 768px up, or one form at every width." },
          { name: "ConfirmDialogContent glass", type: "boolean", default: "true", description: "Glass or solid surface." },
          { name: "ConfirmDialogContent variant", type: '"glass" | "solid"', default: '"glass"', description: "The same choice, named as in Dialog." },
          { name: "ConfirmDialogContent size", type: '"sm" | "default" | "lg"', default: '"sm"', description: "Modal width: sm is 384px. The sheet is always full width." },
          { name: "ConfirmDialogContent initialFocus", type: "ref | function | boolean", description: "Start the focus somewhere else, such as a field." },
          { name: "ConfirmDialogContent showHandle / swipeToClose", type: "boolean", default: "true", description: "The grab bar on the sheet, and closing by pulling it down." },
          { name: "ConfirmDialogIcon", type: "part", description: "An icon in a tinted circle beside the title. Leave it out for text only." },
          { name: "ConfirmDialogCancel", type: "Button props", description: 'Closes without confirming. variant defaults to "outline", the label to "Cancel".' },
          { name: "ConfirmDialogAction", type: "Button props", description: "The confirm button, with loadingText, disabled, variant, size and render. Call event.preventDefault() in its onClick to skip confirming." },
        ]}
      />
    </DocPage>
  );
}

function DeleteCatalogue(props: { layout?: "sheet" | "modal"; glass?: boolean }) {
  return (
    <ConfirmDialogContent {...props}>
      <ConfirmDialogHeader>
        <ConfirmDialogIcon>
          <Trash2 />
        </ConfirmDialogIcon>
        <ConfirmDialogTitle>Delete “Spring catalogue”?</ConfirmDialogTitle>
        <ConfirmDialogDescription>
          24 files and their comments are removed for everyone. You can’t undo this.
        </ConfirmDialogDescription>
      </ConfirmDialogHeader>
      <ConfirmDialogFooter>
        <ConfirmDialogCancel>Cancel</ConfirmDialogCancel>
        <ConfirmDialogAction>Delete catalogue</ConfirmDialogAction>
      </ConfirmDialogFooter>
    </ConfirmDialogContent>
  );
}

function LoadingDemo() {
  const [error, setError] = useState("");
  const tries = useRef(0);
  return (
    <ConfirmDialog
      tone="destructive"
      onOpenChange={(open) => {
        setError("");
        if (open) tries.current = 0;
      }}
      onConfirm={async () => {
        setError("");
        await wait(1500);
        tries.current += 1;
        if (tries.current === 1) {
          setError("That didn’t work. Try again.");
          throw new Error("Demo: the first try fails");
        }
      }}
    >
      <ConfirmDialogTrigger render={<Button variant="outline" />}>Cancel order</ConfirmDialogTrigger>
      <ConfirmDialogContent>
        <ConfirmDialogHeader>
          <ConfirmDialogIcon>
            <Ban />
          </ConfirmDialogIcon>
          <ConfirmDialogTitle>Cancel this order?</ConfirmDialogTitle>
          <ConfirmDialogDescription>Order 1042 stops and the payment goes back to the buyer.</ConfirmDialogDescription>
        </ConfirmDialogHeader>
        {error && (
          <p role="alert" className="text-sm font-medium text-[var(--orbit-destructive)]">
            {error}
          </p>
        )}
        <ConfirmDialogFooter>
          <ConfirmDialogCancel>Keep order</ConfirmDialogCancel>
          <ConfirmDialogAction loadingText="Cancelling…">Cancel order</ConfirmDialogAction>
        </ConfirmDialogFooter>
      </ConfirmDialogContent>
    </ConfirmDialog>
  );
}

function TypedNameDemo() {
  const [name, setName] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <ConfirmDialog tone="destructive" onOpenChange={() => setName("")}>
      <ConfirmDialogTrigger render={<Button variant="outline" />}>Delete workspace</ConfirmDialogTrigger>
      <ConfirmDialogContent initialFocus={inputRef}>
        <ConfirmDialogHeader>
          <ConfirmDialogTitle>Delete this workspace?</ConfirmDialogTitle>
          <ConfirmDialogDescription>Type north-studio to confirm.</ConfirmDialogDescription>
        </ConfirmDialogHeader>
        <Input
          ref={inputRef}
          aria-label="Workspace name"
          autoComplete="off"
          autoCapitalize="none"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <ConfirmDialogFooter>
          <ConfirmDialogCancel>Cancel</ConfirmDialogCancel>
          <ConfirmDialogAction disabled={name !== "north-studio"}>Delete workspace</ConfirmDialogAction>
        </ConfirmDialogFooter>
      </ConfirmDialogContent>
    </ConfirmDialog>
  );
}
