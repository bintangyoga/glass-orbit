import { Button } from "@registry/button";
import { toast, Toaster } from "@registry/toast";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ToastPage() {
  return (
    <DocPage
      usage={{ use: ["A short result: saved, copied, deleted", "Messages that can disappear on their own"], avoid: ["Errors the user must fix: show them next to the field", "Anything that needs a decision: use Dialog"] }}
      accessibility={["Toasts are announced politely by screen readers and do not steal focus.", "They pause while hovered or focused, so there is time to read them.", "On phones a toast is full width above the home indicator."]}
      title="Toast"
      description="Call toast() from anywhere. Full width at the bottom on phones, a glass stack in the corner from 640px up. Built on Base UI Toast."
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
          { name: "toast.promise(promise, { loading, success, error })", type: "Promise", description: "a loading toast that turns into success or error" },
          { name: "toast.dismiss(id?) / toast.update(id, title, options)", type: "void", description: "close one or all / change one that is showing" },
          { name: "Toaster position", type: '"bottom-right" | "bottom-center"', description: "from 640px up; phones are always full width at the bottom" },
          { name: "Toaster variant / limit / timeout", type: '"glass" | "solid" / number / ms', description: "default glass, 3, 5000" },
          { name: "ToastProvider, ToastViewport, ToastItem, useToasts", type: "parts", description: "for your own toast UI" },
        ]}
      />
    </DocPage>
  );
}
