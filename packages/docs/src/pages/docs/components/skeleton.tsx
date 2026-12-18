import { useState } from "react";
import { Skeleton, SkeletonText } from "@registry/skeleton";
import { Card, CardContent } from "@registry/card";
import { Button } from "@registry/button";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

function CodeRowSkeleton() {
  return (
    <div className="flex items-center gap-3 py-3">
      <Skeleton className="size-10 rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-3.5 w-2/5 rounded-md" />
        <Skeleton className="h-3 w-3/4 rounded-md" />
      </div>
      <Skeleton className="h-6 w-14 rounded-full" />
    </div>
  );
}

const CODES = [
  { code: "ORBIT-7KQ2", email: "dina@example.com", status: "Active" },
  { code: "ORBIT-M3XA", email: "raka@example.com", status: "Active" },
  { code: "ORBIT-2HVB", email: "budi@example.com", status: "Off" },
];

export default function SkeletonPage() {
  const [loading, setLoading] = useState(true);

  return (
    <DocPage
      usage={{ use: ["Showing the shape of content while it loads", "Avoiding layout jumps"], avoid: ["Waits of a second or less: show nothing", "Progress you can measure: use a progress bar"] }}
      accessibility={["Skeletons are hidden from screen readers; announce loading with a live region or aria-busy on the container.", "The shimmer stops when the user prefers reduced motion."]}
      title="Skeleton"
      description="Placeholders in the shape of content that is still loading, with a soft shine that sweeps across. Still when the device asks for reduced motion."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<div className="flex items-center gap-3">
  <Skeleton className="size-10 rounded-full" />
  <div className="flex flex-1 flex-col gap-2">
    <Skeleton className="h-3.5 w-2/5 rounded-md" />
    <Skeleton className="h-3 w-3/4 rounded-md" />
  </div>
  <Skeleton className="h-6 w-14 rounded-full" />
</div>`}
        >
          <div className="w-full max-w-md">
            <CodeRowSkeleton />
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Text">
        <ComponentPreview code={`<SkeletonText lines={3} />`}>
          <SkeletonText lines={3} className="w-full max-w-sm" />
        </ComponentPreview>
      </DocSection>

      <DocSection title="While a list loads">
        <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
          Skeletons are hidden from screen readers. Mark the area with <code>aria-busy</code> and say what is loading in
          text people can hear, then swap in the real rows.
        </p>
        <ComponentPreview
          code={`<Card aria-busy={loading}>
  <CardContent>
    {loading ? (
      <>
        <span className="sr-only">Loading codes…</span>
        <CodeRowSkeleton />
        <CodeRowSkeleton />
        <CodeRowSkeleton />
      </>
    ) : (
      codes.map((code) => <CodeRow key={code.id} code={code} />)
    )}
  </CardContent>
</Card>`}
        >
          <div className="flex w-full max-w-md flex-col gap-3">
            <Card aria-busy={loading}>
              <CardContent className="divide-y divide-[var(--orbit-border)]">
                {loading ? (
                  <>
                    <span className="sr-only">Loading codes…</span>
                    <CodeRowSkeleton />
                    <CodeRowSkeleton />
                    <CodeRowSkeleton />
                  </>
                ) : (
                  CODES.map((row) => (
                    <div key={row.code} className="flex items-center gap-3 py-3">
                      <span className="flex size-10 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--orbit-primary)_12%,transparent)] text-xs font-semibold text-[var(--orbit-primary)]">
                        {row.code.slice(-2)}
                      </span>
                      <div className="flex flex-1 flex-col">
                        <span className="font-mono text-sm font-semibold">{row.code}</span>
                        <span className="text-xs text-[var(--orbit-muted-foreground)]">{row.email}</span>
                      </div>
                      <span className="text-xs font-medium text-[var(--orbit-muted-foreground)]">{row.status}</span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
            <Button variant="outline" size="sm" className="self-start" onClick={() => setLoading((value) => !value)}>
              {loading ? "Show content" : "Show skeleton"}
            </Button>
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Animation">
        <ComponentPreview
          code={`<Skeleton animation="shimmer" />  // default
<Skeleton animation="pulse" />
<Skeleton animation="none" />`}
        >
          <div className="grid w-full max-w-md grid-cols-3 gap-3 text-center text-xs text-[var(--orbit-muted-foreground)]">
            {(["shimmer", "pulse", "none"] as const).map((animation) => (
              <div key={animation} className="flex flex-col gap-2">
                <Skeleton animation={animation} className="h-16" />
                {animation}
              </div>
            ))}
          </div>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          Tune it with <code>--orbit-duration-skeleton</code> (default 1.6s) and <code>--orbit-skeleton-shine</code> (the
          shine colour). With reduced motion all of them stay still.
        </p>
      </DocSection>

      <DocSection title="Glass off">
        <ComponentPreview code={`<Skeleton glass={false} className="h-12" />`}>
          <div className="flex w-full max-w-sm flex-col gap-3">
            <Skeleton glass={false} className="h-12" />
            <SkeletonText glass={false} lines={2} />
          </div>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="skeleton" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Skeleton, SkeletonText } from "@/components/glass-orbit/skeleton"`}</CodeBlock>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          <code>glass-orbit add skeleton</code> also adds the shimmer keyframes to your global CSS, once.
        </p>
      </DocSection>

      <ApiReference
        props={[
          { name: "className", type: "string", description: "size and shape, e.g. size-10 rounded-full" },
          { name: "animation", type: '"shimmer" | "pulse" | "none"', description: "default shimmer" },
          { name: "glass", type: "boolean", description: "default true; false gives a solid fill" },
          { name: "SkeletonText lines", type: "number", description: "default 3; the last line is shorter" },
          { name: "SkeletonText lastLineWidth", type: "string", description: 'default "60%"' },
          { name: "SkeletonText lineClassName", type: "string", description: "classes for each line (12px tall by default)" },
        ]}
      />
    </DocPage>
  );
}
