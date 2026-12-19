import { Alert, AlertAction, AlertDescription, AlertTitle } from "@registry/alert";
import { Button } from "@registry/button";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function AlertPage() {
  return (
    <DocPage
      usage={{
        use: ["A message about the page or a form: an error, a warning, a result", "Something that needs one action, such as Try again"],
        avoid: ["A short confirmation that can go away by itself: use Toast", "A question that blocks the page: use Dialog"],
      }}
      accessibility={[
        'Destructive alerts are announced at once (role="alert"); the others politely (role="status").',
        "The icon is decoration; the title says what happened, so the meaning never rests on colour.",
        "Actions are ordinary buttons, 44px tall and full width on phones.",
      ]}
      title="Alert"
      description="A message in the page: info, success, warning or an error, with an optional action. The action goes under the text on phones and to the right on desktop."
    >
      <DocSection title="Variants">
        <ComponentPreview
          code={`<Alert variant="info">
  <AlertTitle>Your code is ready</AlertTitle>
  <AlertDescription>Scan it with an authenticator app, then type the 6-digit code.</AlertDescription>
</Alert>
<Alert variant="success">…</Alert>
<Alert variant="warning">…</Alert>
<Alert variant="destructive">…</Alert>`}
        >
          <div className="grid w-full gap-3 md:grid-cols-2">
            <Alert variant="info">
              <AlertTitle>Your code is ready</AlertTitle>
              <AlertDescription>Scan it with an authenticator app, then type the 6-digit code.</AlertDescription>
            </Alert>
            <Alert variant="success">
              <AlertTitle>Invitation sent</AlertTitle>
              <AlertDescription>Rina will get an email with a link that works for 72 hours.</AlertDescription>
            </Alert>
            <Alert variant="warning">
              <AlertTitle>Token expires soon</AlertTitle>
              <AlertDescription>Reconnect Shopee within 3 days so orders keep syncing.</AlertDescription>
            </Alert>
            <Alert variant="destructive">
              <AlertTitle>Sign-in failed</AlertTitle>
              <AlertDescription>That Google account is not invited to this dashboard.</AlertDescription>
            </Alert>
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="With an action">
        <ComponentPreview
          code={`<Alert variant="destructive">
  <AlertTitle>Couldn't sync orders</AlertTitle>
  <AlertDescription>Shopee did not answer. The numbers below are from 10:42.</AlertDescription>
  <AlertAction>
    <Button variant="secondary">Try again</Button>
  </AlertAction>
</Alert>`}
        >
          <Alert variant="destructive" className="w-full">
            <AlertTitle>Couldn't sync orders</AlertTitle>
            <AlertDescription>Shopee did not answer. The numbers below are from 10:42.</AlertDescription>
            <AlertAction>
              <Button variant="secondary">Try again</Button>
            </AlertAction>
          </Alert>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          Make the window narrower than 768px: the button moves under the text and fills the width.
        </p>
      </DocSection>

      <DocSection title="Glass off">
        <ComponentPreview
          code={`<Alert glass={false} variant="info">…</Alert>`}
        >
          <Alert glass={false} variant="info" className="w-full max-w-xl">
            <AlertTitle>Your code is ready</AlertTitle>
            <AlertDescription>The same colours, fully opaque, no blur.</AlertDescription>
          </Alert>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Colours">
        <CodeBlock>{`:root {
  --orbit-success: #16a34a;  /* success; green when unset */
  --orbit-warning: #d97706;  /* warning; amber when unset */
}
/* info follows --orbit-primary (or --orbit-info), destructive --orbit-destructive */`}</CodeBlock>
      </DocSection>

      <InstallSection name="alert" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Alert, AlertTitle, AlertDescription, AlertAction } from "@/components/glass-orbit/alert"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "variant", type: '"info" | "success" | "warning" | "destructive"', description: 'colour, icon and role; default "info"' },
          { name: "glass", type: "boolean", description: "false gives an opaque surface" },
          { name: "icon", type: "ReactNode | false", description: "your own icon, or false for none" },
          { name: "role", type: "string", description: 'default "alert" for destructive, "status" for the rest' },
          { name: "AlertAction", type: "part", description: "buttons: under the text on phones, on the right from 768px" },
        ]}
      />
    </DocPage>
  );
}
