import { Button } from "@registry/button";
import { toast, Toaster } from "@registry/toast";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ToastPage() {
  return (
    <DocPage
      usage={{ use: ["A short result: saved, copied, deleted", "Messages that can disappear on their own"], avoid: ["Errors the user must fix: show them next to the field", "Anything that needs a decision: use Dialog"] }}
      accessibility={["Toasts are announced politely by screen readers and do not steal focus.", "They pause while hovered or focused, so there is time to read them.", "On phones a toast is full width above the home indicator, and above a fixed Bottom Navigation.", "The action and close buttons take touches on a 44px-tall area on phones."]}
      title="Toast"
      description="Call toast() from anywhere. Full width at the bottom on phones, a glass stack in the corner from 768px up. Built on Base UI Toast."
    >
      <Toaster />

      <DocSection title="Types">
        <ComponentPreview
          code={`toast("Copied to the clipboard")
toast.success("Code created", { description: "AB12-CD34 is active for 30 days" })
toast.error("Upload failed", { description: "Row 4 has no email" })
toast.warning("3 codes expire tomorrow")
toast.info("Export started")`}
        >
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="outline" onClick={() => toast("Copied to the clipboard")}>Default</Button>
            <Button
              variant="outline"
              onClick={() => toast.success("Code created", { description: "AB12-CD34 is active for 30 days" })}
            >
              Success
            </Button>
            <Button variant="outline" onClick={() => toast.error("Upload failed", { description: "Row 4 has no email" })}>
              Error
            </Button>
            <Button variant="outline" onClick={() => toast.warning("3 codes expire tomorrow")}>Warning</Button>
            <Button variant="outline" onClick={() => toast.info("Export started")}>Info</Button>
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Action and promise">
        <ComponentPreview
          code={`toast("Code deactivated", { action: { label: "Undo", onClick: undo } })

// Pressing the action closes the toast; preventDefault() keeps it open
toast("Export ready", {
  action: { label: "Copy link", onClick: (event) => { event.preventDefault(); copy() } },
})

toast.promise(save(), {
  loading: "Saving…",
  success: "Saved",
  error: "Could not save",
})`}
        >
          <div className="flex flex-wrap justify-center gap-2">
            <Button
              variant="outline"
              onClick={() =>
                toast("Code deactivated", {
                  action: { label: "Undo", onClick: () => toast.success("Code active again") },
                })
              }
            >
              With action
            </Button>
            <Button
              variant="outline"
              onClick={() => toast.promise(wait(1500), { loading: "Saving…", success: "Saved", error: "Could not save" })}
            >
              Promise
            </Button>
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Above a bar at the bottom">
        <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
          A fixed <a href="/docs/components/bottom-navigation" className="underline underline-offset-4">Bottom Navigation</a>{" "}
          needs nothing: toasts sit 12px above it while it shows. For another bar, such as a sticky checkout button, set{" "}
          <code>--orbit-toast-offset</code> to the extra space you need.
        </p>
        <CodeBlock title="tsx">{`<Toaster className="[--orbit-toast-offset:4.5rem] md:[--orbit-toast-offset:0px]" />`}</CodeBlock>
      </DocSection>

      <InstallSection name="toast" />

      <DocSection title="Usage">
        <CodeBlock title="tsx">{`// once, near the root of your app
import { Toaster } from "@/components/glass-orbit/toast"
<Toaster />

// anywhere
import { toast } from "@/components/glass-orbit/toast"
toast.success("Saved")`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "toast(title, options)", type: "string id", description: "also .success .error .warning .info; options: description, action, timeout, priority, id" },
          { name: "options.action", type: "{ label, onClick }", description: "one button; pressing it closes the toast, unless onClick calls event.preventDefault() or replaces this toast by its id" },
          { name: "toast.promise(promise, { loading, success, error })", type: "Promise", description: "a loading toast that turns into success or error" },
          { name: "toast.dismiss(id?) / toast.update(id, title, options)", type: "void", description: "close one or all / change one that is showing" },
          { name: "Toaster position", type: '"bottom-right" | "bottom-center"', description: "from 768px up; phones are always full width at the bottom" },
          { name: "Toaster variant / limit / timeout", type: '"glass" | "solid" / number / ms', description: "default glass, 3, 5000" },
          { name: "--orbit-toast-offset", type: "CSS length", description: "extra space under the toasts, default 0px" },
          { name: "ToastProvider, ToastViewport, ToastItem, useToasts", type: "parts", description: "for your own toast UI" },
        ]}
      />
    </DocPage>
  );
}
