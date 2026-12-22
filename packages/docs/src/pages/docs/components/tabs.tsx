import { Tabs, TabsContent, TabsCount, TabsList, TabsTrigger } from "@registry/tabs";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function TabsPage() {
  return (
    <DocPage
      usage={{ use: ["Switching between views of the same content", "A small segment switch, for example Total / New on a chart card"], avoid: ["Moving between pages: use links or the sidebar", "Picking one value in a form: use Radio Group or Select"] }}
      accessibility={["Arrow keys move between tabs and pick the one they land on; Home and End jump to the first and last.", "Each tab and panel is linked with the right ARIA roles by Base UI.", "Tabs are 44px tall on phones and scroll sideways when there are too many to fit.", "A count is read after the label with its full number, also where the tab shows 99+. Changes to it are not announced by themselves."]}
      title="Tabs"
      description="Glass segmented tabs. On phones the bar fills the width and scrolls sideways when the tabs don't fit, with 44px tap targets."
    >
      <DocSection title="Segmented">
        <ComponentPreview
          code={`<Tabs defaultValue="photos">
  <TabsList>
    <TabsTrigger value="photos">Photos</TabsTrigger>
    <TabsTrigger value="albums">Albums</TabsTrigger>
    <TabsTrigger value="shared">Shared</TabsTrigger>
  </TabsList>
  <TabsContent value="photos">…</TabsContent>
</Tabs>`}
        >
          <Tabs defaultValue="photos" className="w-full max-w-md">
            <TabsList>
              <TabsTrigger value="photos">Photos</TabsTrigger>
              <TabsTrigger value="albums">Albums</TabsTrigger>
              <TabsTrigger value="shared">Shared</TabsTrigger>
            </TabsList>
            <TabsContent value="photos" className="text-sm text-[var(--orbit-muted-foreground)]">
              248 photos from this month.
            </TabsContent>
            <TabsContent value="albums" className="text-sm text-[var(--orbit-muted-foreground)]">
              12 albums.
            </TabsContent>
            <TabsContent value="shared" className="text-sm text-[var(--orbit-muted-foreground)]">
              Nothing shared yet.
            </TabsContent>
          </Tabs>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Active tab and shape"
        description={
          <>
            The active pill takes the primary colour by default. <code>active="surface"</code> keeps the raised neutral
            pill. <code>shape="pill"</code> makes the track and pill fully round.
          </>
        }
      >
        <ComponentPreview
          code={`<Tabs defaultValue="photos" active="surface">…</Tabs>
<Tabs defaultValue="photos" shape="pill">…</Tabs>
<Tabs defaultValue="photos" shape="pill" active="surface">…</Tabs>`}
        >
          <div className="flex w-full max-w-md flex-col gap-3">
            {[
              { active: "surface", shape: undefined },
              { active: undefined, shape: "pill" },
              { active: "surface", shape: "pill" },
            ].map((o, i) => (
              <Tabs key={i} defaultValue="albums" active={o.active as "surface" | undefined} shape={o.shape as "pill" | undefined}>
                <TabsList>
                  <TabsTrigger value="photos">Photos</TabsTrigger>
                  <TabsTrigger value="albums">Albums</TabsTrigger>
                  <TabsTrigger value="shared">Shared</TabsTrigger>
                </TabsList>
              </Tabs>
            ))}
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Underline" description="Plain text tabs with a gradient line under the active one.">
        <ComponentPreview code={`<TabsList variant="underline">…</TabsList>`}>
          <Tabs defaultValue="overview" className="w-full max-w-md">
            <TabsList variant="underline">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>
          </Tabs>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="With a count"
        description={
          <>
            <code>TabsCount</code> shows how many items wait behind a tab. Above <code>max</code> (default 99) it reads
            "99+". 0 stays visible, so the row doesn't jump; leave the count out to hide it, or while it loads.
          </>
        }
      >
        <ComponentPreview
          code={`<Tabs defaultValue="all">
  <TabsList>
    <TabsTrigger value="all">All <TabsCount>{128}</TabsCount></TabsTrigger>
    <TabsTrigger value="unpaid">Unpaid <TabsCount label="unpaid orders">{12}</TabsCount></TabsTrigger>
    <TabsTrigger value="to-ship">To ship <TabsCount>{3}</TabsCount></TabsTrigger>
    <TabsTrigger value="returns">Returns <TabsCount>{0}</TabsCount></TabsTrigger>
  </TabsList>
</Tabs>

<Tabs defaultValue="all" active="surface">…</Tabs>
<TabsList variant="underline">…</TabsList>
<Tabs defaultValue="all" size="sm">…</Tabs>`}
        >
          <div className="grid w-full min-w-0 max-w-xl grid-cols-[minmax(0,1fr)] gap-4">
            {(
              [
                ["Orders", {}, undefined],
                ["Orders, neutral pill", { active: "surface" }, undefined],
                ["Orders, underline", {}, "underline"],
                ["Orders, small", { size: "sm" }, undefined],
              ] as const
            ).map(([name, tabs, variant]) => (
              <Tabs key={name} defaultValue="all" {...tabs}>
                <TabsList aria-label={name} variant={variant}>
                  <TabsTrigger value="all">
                    All <TabsCount>{128}</TabsCount>
                  </TabsTrigger>
                  <TabsTrigger value="unpaid">
                    Unpaid <TabsCount label="unpaid orders">{12}</TabsCount>
                  </TabsTrigger>
                  <TabsTrigger value="to-ship">
                    To ship <TabsCount>{3}</TabsCount>
                  </TabsTrigger>
                  <TabsTrigger value="returns">
                    Returns <TabsCount>{0}</TabsCount>
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            ))}
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Small"
        description='size="sm" makes a compact control, about 32px tall, with smaller text and tighter padding. Use it for small switches inside a card, such as Total / New on a chart. Its tabs are 24px tall on phones too, so keep the 44px default for main navigation.'
      >
        <ComponentPreview
          code={`<Tabs defaultValue="total" size="sm">
  <TabsList aria-label="Chart view">
    <TabsTrigger value="total">Total</TabsTrigger>
    <TabsTrigger value="new">New</TabsTrigger>
  </TabsList>
</Tabs>`}
        >
          <div className="grid w-full max-w-md gap-4">
            <div className="flex items-start justify-between gap-3 rounded-[var(--orbit-radius)] border border-[var(--orbit-border)] bg-[var(--orbit-card)] p-4">
              <div>
                <p className="text-sm font-semibold">Sign-ups</p>
                <p className="text-xs text-[var(--orbit-muted-foreground)]">Per week</p>
              </div>
              <Tabs defaultValue="total" size="sm" className="shrink-0">
                <TabsList aria-label="Chart view" className="w-auto">
                  <TabsTrigger value="total">Total</TabsTrigger>
                  <TabsTrigger value="new">New</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            <Tabs defaultValue="overview" size="sm">
              <TabsList variant="underline" aria-label="Section">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="activity">Activity</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Focus ring"
        description="The ring shows only when you move between tabs with the keyboard (Tab, then the arrow keys). Clicking or tapping a tab shows no ring. It uses :focus-visible, drawn inside the tab."
      >
        <ComponentPreview code={`<Tabs defaultValue="day" size="sm">…</Tabs>`}>
          <Tabs defaultValue="day" size="sm">
            <TabsList aria-label="Range">
              <TabsTrigger value="day">Day</TabsTrigger>
              <TabsTrigger value="week">Week</TabsTrigger>
              <TabsTrigger value="month">Month</TabsTrigger>
            </TabsList>
          </Tabs>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Many tabs" description="Swipe the bar sideways on a narrow screen. The tab you pick scrolls into view.">
        <ComponentPreview code={`<TabsList>{months.map((m) => <TabsTrigger key={m} value={m}>{m}</TabsTrigger>)}</TabsList>`}>
          <Tabs defaultValue="Jan" className="w-full max-w-sm">
            <TabsList>
              {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"].map((m) => (
                <TabsTrigger key={m} value={m}>
                  {m}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Disabled"
        description="A disabled tab is faded and can't be picked. Arrow keys can still land on it, so screen readers can tell it is there, but it doesn't open."
      >
        <ComponentPreview
          code={`<Tabs defaultValue="details">
  <TabsList>
    <TabsTrigger value="details">Details</TabsTrigger>
    <TabsTrigger value="payments">Payments</TabsTrigger>
    <TabsTrigger value="refunds" disabled>Refunds</TabsTrigger>
  </TabsList>
</Tabs>`}
        >
          <Tabs defaultValue="details" className="w-full max-w-md">
            <TabsList>
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="payments">Payments</TabsTrigger>
              <TabsTrigger value="refunds" disabled>Refunds</TabsTrigger>
            </TabsList>
          </Tabs>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="tabs" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Tabs, TabsList, TabsTrigger, TabsCount, TabsContent } from "@/components/glass-orbit/tabs"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "active", type: '"primary" | "surface"', description: "segmented: the active pill takes the primary colour (default) or stays a raised neutral surface. On Tabs or TabsList" },
          { name: "shape", type: '"rounded" | "pill"', description: "track and active pill: rounded follows --orbit-radius, pill is fully round. On Tabs or TabsList" },
          { name: "variant", type: '"segmented" | "underline"', description: "on TabsList (default segmented)" },
          {
            name: "size",
            type: '"md" | "sm"',
            description: "on Tabs or TabsList (default md). sm is about 32px tall; a size on TabsList wins over the one on Tabs",
          },
          { name: "TabsTrigger disabled", type: "boolean", description: "fades the tab and keeps it from being picked" },
          { name: "TabsCount children", type: "number | string", description: "the count after the tab's label; other text, such as \"New\", is shown as it is" },
          { name: "TabsCount max", type: "number", description: "above it the count reads \"99+\" (default 99); screen readers still get the full number" },
          { name: "TabsCount label", type: "string", description: "words read after the number: label=\"unpaid orders\" reads \"12 unpaid orders\"" },
          { name: "defaultValue / value", type: "string", description: "on Tabs, as in Base UI Tabs" },
        ]}
      />
    </DocPage>
  );
}
