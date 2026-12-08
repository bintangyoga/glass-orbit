import type { ReactNode } from "react";
import { CopyButton } from "@/components/copy-button";
import { cn } from "@/lib/utils";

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

/** Guesses a label for snippets that plainly are shell commands or imports. */
function guessTitle(code: string) {
  const start = code.trimStart();
  if (/^(npx|npm|pnpm|yarn|bunx?) /.test(start)) return "Terminal";
  if (/^(import|export) /.test(start)) return "tsx";
  return undefined;
}

/**
 * A code snippet under a header row: the language or file name on the left,
 * Copy on the right. The code scrolls sideways on its own, so it never runs under the button.
 */
export function CodeBlock({
  children,
  className,
  title,
}: {
  children: string;
  className?: string;
  /** Language or file name shown in the header, such as "tsx" or "globals.css". Empty when unknown. */
  title?: string;
}) {
  const label = title ?? guessTitle(children);
  return (
    <div
      className={cn(
        "overflow-hidden rounded-md border border-[var(--orbit-border)] bg-[var(--orbit-muted)]",
        className,
      )}
    >
      <CodeHeader label={label}>
        <CopyButton text={children} />
      </CodeHeader>
      <CodeArea>{children}</CodeArea>
    </div>
  );
}

/** The header row of a code block. Also used by the Preview/Code tabs. */
export function CodeHeader({
  label,
  children,
  className,
}: {
  label?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-h-10 items-center justify-between gap-2 border-b border-[var(--orbit-border)] py-1 pl-3.5 pr-1",
        "bg-[color-mix(in_srgb,var(--orbit-muted)_95%,var(--orbit-foreground))]",
        className,
      )}
    >
      {typeof label === "string" || label == null ? (
        <span className="min-w-0 truncate font-mono text-xs text-[var(--orbit-muted-foreground)]">{label}</span>
      ) : (
        label
      )}
      <div className="flex shrink-0 items-center">{children}</div>
    </div>
  );
}

/** The code part of a code block: scrolls sideways on its own. */
export function CodeArea({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("overflow-x-auto p-4 font-mono text-[13px] leading-[22px] text-[var(--orbit-foreground)]", className)}>
      <pre>
        <code>{children}</code>
      </pre>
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
