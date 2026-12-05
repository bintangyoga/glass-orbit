import type { ReactNode } from "react";
import { CopyButton } from "@/components/copy-button";

/** Shared layout for component pages: title, intro, sections, install and API. */
export function DocPage({
  title,
  description,
  children,
}: {
  title: string;
  description: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="p-8 max-w-3xl space-y-10">
      <div>
        <h1 className="text-4xl font-bold tracking-tight mb-2">{title}</h1>
        <p className="text-[var(--orbit-muted-foreground)]">{description}</p>
      </div>
      {children}
    </div>
  );
}

export function DocSection({
  id,
  title,
  description,
  children,
}: {
  /** Anchor for links like /docs/web-view#keyboard */
  id?: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 space-y-4">
      <h2 className="text-2xl font-semibold">{title}</h2>
      {description && (
        <p className="text-sm text-[var(--orbit-muted-foreground)]">{description}</p>
      )}
      {children}
    </section>
  );
}

/** A code snippet with a Copy button in its top right corner. */
export function CodeBlock({ children, className }: { children: string; className?: string }) {
  return (
    <div className={`flex items-start rounded-md bg-[var(--orbit-muted)] ${className ?? ""}`}>
      {/* The snippet scrolls on its own, so a long line never slides under the button. */}
      <div className="min-w-0 flex-1 overflow-x-auto p-4 pr-2 text-sm font-mono">
        <pre>{children}</pre>
      </div>
      <CopyButton text={children} className="m-2 ml-0 shrink-0" />
    </div>
  );
}

export function InstallSection({ name }: { name: string }) {
  return (
    <DocSection title="Installation">
      <CodeBlock>{`npx glass-orbit add ${name}`}</CodeBlock>
    </DocSection>
  );
}

export function ApiReference({
  props,
}: {
  props: { name: string; type: string; description?: string }[];
}) {
  return (
    <DocSection title="API Reference">
      <div className="text-sm text-[var(--orbit-muted-foreground)] space-y-3">
        {props.map((prop) => (
          <div key={prop.name}>
            <h3 className="font-medium text-[var(--orbit-foreground)] mb-1">{prop.name}</h3>
            <p>
              <code className="bg-[var(--orbit-muted)] px-1.5 py-0.5 rounded text-[var(--orbit-foreground)]">
                {prop.type}
              </code>
              {prop.description && <> — {prop.description}</>}
            </p>
          </div>
        ))}
      </div>
    </DocSection>
  );
}
