import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation } from "react-router";
import { Check, ChevronDown, ChevronLeft, ChevronRight, Code2, Copy, FileText, List, Pencil } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { SectionContext } from "@/components/frame";
import { HighlightedCode } from "@/components/highlighted-code";
import { latestChange } from "@/lib/changelog";
import { findNav, normalizePath } from "@/lib/nav";
import { articleToMarkdown } from "@/lib/page-markdown";
import {
  convertCommands,
  isPackageCommand,
  packageManagers,
  setPackageManager,
  usePackageManager,
} from "@/lib/package-manager";
import { cn } from "@/lib/utils";

const REPO = "https://github.com/bintangyoga/glass-orbit";

/** Turns a section title into its anchor: "Header that stays put" -> "header-that-stays-put". */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** The source file of a docs page, for "Edit this page on GitHub". */
function sourcePath(pathname: string) {
  const path = normalizePath(pathname);
  if (path === "/docs") return "packages/docs/src/pages/docs/introduction.tsx";
  return `packages/docs/src${path.replace(/^\/docs/, "/pages/docs")}.tsx`;
}

/**
 * Shared layout for docs pages: breadcrumb, title, intro, sections, previous/next links,
 * and an "On this page" list built from the section headings (on the right from 1280px,
 * a fold-out row under the title below that).
 */
export function DocPage({
  title,
  description,
  usage,
  accessibility,
  children,
}: {
  title: string;
  description: ReactNode;
  /** "Use it for" and "Not for" cards, shown under the first preview. */
  usage?: { use: string[]; avoid: string[] };
  /** The Accessibility section's bullet points, shown before the previous/next links. */
  accessibility?: string[];
  children: ReactNode;
}) {
  const { pathname } = useLocation();
  const nav = findNav(pathname);
  const articleRef = useRef<HTMLElement>(null);
  const toc = useToc(articleRef, pathname);

  return (
    <div className="mx-auto flex max-w-[1200px] gap-12 px-4 py-8 md:px-10 md:py-10">
      <article ref={articleRef} className="min-w-0 max-w-3xl flex-1 space-y-10">
        <header className="space-y-3">
          {nav?.group && (
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-[var(--orbit-muted-foreground)]">
              <span>{nav.group}</span>
              <ChevronRight className="size-3.5" aria-hidden />
              <span className="font-medium text-[var(--orbit-foreground)]">{nav.item.title}</span>
            </nav>
          )}
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
          <p className="text-base text-[var(--orbit-muted-foreground)] md:text-lg">{description}</p>
          <PageActions articleRef={articleRef} source={`${REPO}/blob/main/${sourcePath(pathname)}`} />
          {nav?.group === "Components" || nav?.group === "Forms" || nav?.group === "Overlays" ? (
            <LatestChangeBanner title={nav.item.title} />
          ) : null}
          <TocFold items={toc.items} active={toc.active} />
        </header>

        {usage ? withUsage(children, usage) : children}

        {accessibility && accessibility.length > 0 && <AccessibilitySection items={accessibility} />}

        <Pager prev={nav?.prev} next={nav?.next} />
      </article>

      <aside className="hidden w-56 shrink-0 xl:block">
        <div className="sticky top-24 space-y-5">
          {toc.items.length > 0 && <TocList items={toc.items} active={toc.active} />}
          <a
            href={`${REPO}/blob/main/${sourcePath(pathname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs text-[var(--orbit-muted-foreground)] transition-colors hover:text-[var(--orbit-foreground)]"
          >
            <Pencil className="size-3.5" aria-hidden />
            Edit this page on GitHub
          </a>
        </div>
      </aside>
    </div>
  );
}

/** Puts the Use it for / Not for cards after the first section (the first preview). */
function withUsage(children: ReactNode, usage: { use: string[]; avoid: string[] }) {
  const list = Children.toArray(children);
  return [...list.slice(0, 1), <UseItFor key="use-it-for" {...usage} />, ...list.slice(1)];
}

const chipClass =
  "inline-flex min-h-11 cursor-[var(--orbit-cursor,pointer)] items-center gap-1.5 rounded-[var(--orbit-radius)] border border-[var(--orbit-border)] px-3 text-xs font-medium text-[var(--orbit-foreground)] transition-colors hover:bg-[var(--orbit-secondary)] md:min-h-8 [&_svg]:size-3.5";

/** Copy page, Markdown and Source: the page as Markdown for people and for agents, and its file on GitHub. */
function PageActions({ articleRef, source }: { articleRef: React.RefObject<HTMLElement | null>; source: string }) {
  const [copied, setCopied] = useState(false);
  const markdown = () => (articleRef.current ? articleToMarkdown(articleRef.current) : "");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(markdown());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked: the Markdown chip still opens the text.
    }
  };
  const open = () => {
    const url = URL.createObjectURL(new Blob([markdown()], { type: "text/markdown;charset=utf-8" }));
    window.open(url, "_blank", "noopener");
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  return (
    <div className="flex flex-wrap gap-2 pt-1" data-md-skip>
      <button type="button" onClick={copy} className={chipClass}>
        {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
        {copied ? "Copied" : "Copy page"}
      </button>
      <button type="button" onClick={open} className={chipClass}>
        <FileText aria-hidden />
        Markdown
      </button>
      <a href={source} target="_blank" rel="noopener noreferrer" className={chipClass}>
        <Code2 aria-hidden />
        Source
      </a>
    </div>
  );
}

/** One line with the newest changelog entry that names this component. Hidden when none does. */
function LatestChangeBanner({ title }: { title: string }) {
  const change = latestChange(title);
  if (!change) return null;
  return (
    <div
      data-md-skip
      className="flex min-h-11 items-center gap-2.5 rounded-[var(--orbit-radius)] border border-[var(--orbit-border)] bg-[var(--orbit-card)] px-3.5 py-2 text-xs md:text-[13px]"
    >
      <span className="shrink-0 font-semibold">Latest change</span>
      <span className="shrink-0 rounded-full bg-[color-mix(in_srgb,var(--orbit-primary)_14%,transparent)] px-2 py-0.5 text-[10px] font-semibold text-[var(--orbit-primary)]">
        {change.kind}
      </span>
      <a
        href="https://github.com/bintangyoga/glass-orbit/blob/main/CHANGELOG.md"
        target="_blank"
        rel="noopener noreferrer"
        className="min-w-0 truncate text-[var(--orbit-muted-foreground)] hover:text-[var(--orbit-foreground)]"
      >
        v{change.version} {change.text}
      </a>
    </div>
  );
}

/** Two cards: when to use the component, and when to pick something else. One column on phones. */
function UseItFor({ use, avoid }: { use: string[]; avoid: string[] }) {
  const card = "space-y-2 rounded-[var(--orbit-radius)] border border-[var(--orbit-border)] bg-[var(--orbit-card)] p-4";
  const head = "text-xs font-semibold uppercase tracking-[0.08em] text-[var(--orbit-muted-foreground)]";
  return (
    <section aria-label="When to use it" className="grid gap-3 md:grid-cols-2">
      <div className={card}>
        <h3 className={head}>Use it for</h3>
        <ul className="space-y-1.5 text-sm">
          {use.map((item) => (
            <li key={item} className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-[var(--orbit-primary)]" aria-hidden />
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div className={card}>
        <h3 className={head}>Not for</h3>
        <ul className="space-y-1.5 text-sm">
          {avoid.map((item) => (
            <li key={item} className="flex gap-2">
              <span data-md-skip className="w-4 shrink-0 text-center text-[var(--orbit-muted-foreground)]" aria-hidden>
                –
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The Accessibility section: what the keyboard and a screen reader get. */
export function AccessibilitySection({ items }: { items: string[] }) {
  return (
    <DocSection title="Accessibility">
      <ul className="list-disc space-y-2 pl-5 text-sm">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </DocSection>
  );
}

interface TocItem {
  id: string;
  title: string;
}

/** Reads the section headings after render and follows which one is in view. */
function useToc(articleRef: React.RefObject<HTMLElement | null>, pathname: string) {
  const [items, setItems] = useState<TocItem[]>([]);
  const [active, setActive] = useState<string>();

  useEffect(() => {
    const article = articleRef.current;
    if (!article) return;
    const headings = Array.from(article.querySelectorAll<HTMLElement>("[data-toc]"));
    setItems(headings.map((h) => ({ id: h.dataset.toc!, title: h.textContent ?? "" })));

    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // The last heading that has scrolled past the navbar is the one being read.
        let current = headings[0]?.dataset.toc;
        for (const h of headings) {
          if (h.getBoundingClientRect().top < 120) current = h.dataset.toc;
        }
        // At the very bottom, the last section wins even when it is short.
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
          current = headings[headings.length - 1]?.dataset.toc;
        }
        setActive(current);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [articleRef, pathname]);

  return { items, active };
}

function TocList({
  items,
  active,
  onPick,
  className,
}: {
  items: TocItem[];
  active?: string;
  onPick?: () => void;
  className?: string;
}) {
  return (
    <div className={className}>
      {!onPick && (
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <List className="size-4" aria-hidden />
          On this page
        </p>
      )}
      <ul className="border-l border-[var(--orbit-border)]">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              onClick={onPick}
              aria-current={item.id === active ? "location" : undefined}
              className={cn(
                "-ml-px block border-l py-1 pl-3 text-sm transition-colors",
                item.id === active
                  ? "border-[var(--orbit-primary)] font-medium text-[var(--orbit-primary)]"
                  : "border-transparent text-[var(--orbit-muted-foreground)] hover:text-[var(--orbit-foreground)]",
              )}
            >
              {item.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Below 1280px: a row under the title that folds out the same list. */
function TocFold({ items, active }: { items: TocItem[]; active?: string }) {
  const [open, setOpen] = useState(false);
  if (items.length < 2) return null;
  const current = items.find((item) => item.id === active)?.title ?? items[0].title;

  return (
    <div className="mt-5 rounded-[var(--orbit-radius)] border border-[var(--orbit-border)] bg-[var(--orbit-card)] xl:hidden">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex min-h-11 w-full cursor-[var(--orbit-cursor,pointer)] items-center gap-2 px-4 text-left text-sm"
      >
        <List className="size-4 shrink-0" aria-hidden />
        <span className="font-medium">On this page</span>
        <span className="ml-auto truncate text-[var(--orbit-muted-foreground)]">{current}</span>
        <ChevronDown
          className={cn("size-4 shrink-0 text-[var(--orbit-muted-foreground)] transition-transform", open && "rotate-180")}
          aria-hidden
        />
      </button>
      {open && <TocList items={items} active={active} onPick={() => setOpen(false)} className="px-4 pb-3" />}
    </div>
  );
}

function Pager({
  prev,
  next,
}: {
  prev?: { title: string; href: string };
  next?: { title: string; href: string };
}) {
  if (!prev && !next) return null;
  const card =
    "group flex min-w-0 flex-1 flex-col gap-1 rounded-[var(--orbit-radius)] border border-[var(--orbit-border)] bg-[var(--orbit-card)] px-4 py-3 transition-colors hover:border-[var(--orbit-primary)]";
  return (
    <nav aria-label="Previous and next page" className="flex gap-3 border-t border-[var(--orbit-border)] pt-8">
      {prev ? (
        <a href={prev.href} className={card}>
          <span className="flex items-center gap-1 text-xs text-[var(--orbit-muted-foreground)]">
            <ChevronLeft className="size-3.5" aria-hidden /> Previous
          </span>
          <span className="truncate font-medium group-hover:text-[var(--orbit-primary)]">{prev.title}</span>
        </a>
      ) : (
        <span className="flex-1" />
      )}
      {next ? (
        <a href={next.href} className={cn(card, "items-end text-right")}>
          <span className="flex items-center gap-1 text-xs text-[var(--orbit-muted-foreground)]">
            Next <ChevronRight className="size-3.5" aria-hidden />
          </span>
          <span className="truncate font-medium group-hover:text-[var(--orbit-primary)]">{next.title}</span>
        </a>
      ) : (
        <span className="flex-1" />
      )}
    </nav>
  );
}

export function DocSection({
  id,
  title,
  description,
  children,
}: {
  /** Anchor for links like /docs/web-view#keyboard. Defaults to the title as a slug. */
  id?: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
}) {
  const anchor = id ?? slugify(title);
  return (
    <SectionContext.Provider value={anchor}>
      <section id={anchor} className="scroll-mt-24 space-y-4">
        <h2 data-toc={anchor} className="text-2xl font-semibold tracking-tight">
          {title}
        </h2>
        {description && (
          <p className="text-sm text-[var(--orbit-muted-foreground)]">{description}</p>
        )}
        {children}
      </section>
    </SectionContext.Provider>
  );
}

/** Guesses a label for snippets that plainly are shell commands or imports. */
function guessTitle(code: string) {
  const start = code.trimStart();
  if (/^(npx|npm|pnpm|yarn|bunx?) /.test(start)) return "Terminal";
  if (/^(import|export) /.test(start)) return "tsx";
  return undefined;
}

/** A row of small pill tabs for a code block header: package managers or file names. */
function HeaderTabs<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="tablist" aria-label={label} className="flex min-w-0 items-center gap-0.5 overflow-x-auto">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          role="tab"
          aria-selected={option === value}
          onClick={() => onChange(option)}
          className={cn(
            "shrink-0 cursor-[var(--orbit-cursor,pointer)] rounded-[calc(var(--orbit-radius)*0.5)] px-2.5 py-1 font-mono text-xs transition-colors",
            option === value
              ? "bg-[var(--orbit-card)] text-[var(--orbit-foreground)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
              : "text-[var(--orbit-muted-foreground)] hover:text-[var(--orbit-foreground)]",
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

/**
 * A code snippet under a header row: the language or file name on the left,
 * Copy on the right. npm and npx commands get npm, pnpm, yarn and bun tabs; the choice
 * is remembered across pages. The code scrolls sideways on its own, so it never runs under the button.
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
  const pm = usePackageManager();
  const commands = title === undefined && isPackageCommand(children);
  const code = commands ? convertCommands(children, pm) : children;
  const label = title ?? guessTitle(children);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-[var(--orbit-radius)] border border-[var(--orbit-border)] bg-[var(--orbit-muted)]",
        className,
      )}
    >
      <CodeHeader
        className={commands ? "pl-1.5" : undefined}
        label={
          commands ? (
            <HeaderTabs label="Package manager" options={packageManagers} value={pm} onChange={setPackageManager} />
          ) : (
            label
          )
        }
      >
        <CopyButton text={code} />
      </CodeHeader>
      <CodeArea>{code}</CodeArea>
    </div>
  );
}

/** Several files in one block, one tab per file, with Copy for the open file. */
export function CodeTabs({ files, className }: { files: { name: string; code: string }[]; className?: string }) {
  const [open, setOpen] = useState(files[0].name);
  const file = files.find((f) => f.name === open) ?? files[0];
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[var(--orbit-radius)] border border-[var(--orbit-border)] bg-[var(--orbit-muted)]",
        className,
      )}
    >
      <CodeHeader
        className="pl-1.5"
        label={
          <HeaderTabs label="Files" options={files.map((f) => f.name)} value={file.name} onChange={setOpen} />
        }
      >
        <CopyButton text={file.code} />
      </CodeHeader>
      <CodeArea>{file.code}</CodeArea>
    </div>
  );
}

/** The header row of a code block. Also used by the Preview/Phone/Code tabs. */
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

/** The code part of a code block, in editor colours: scrolls sideways on its own. */
export function CodeArea({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("overflow-x-auto p-4 font-mono text-[13px] leading-[22px] text-[var(--orbit-foreground)]", className)}>
      <pre>
        <HighlightedCode>{children}</HighlightedCode>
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

/**
 * Props as a table: Prop, Type, Default, Description (the Default column shows when a prop has one).
 * From 768px up it is a table. On phones each prop is a card with labelled values, so nothing scrolls sideways.
 */
export function ApiReference({
  props,
}: {
  props: { name: string; type: string; default?: string; description?: string }[];
}) {
  const hasDefault = props.some((prop) => prop.default);
  const code = "rounded bg-[var(--orbit-muted)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--orbit-foreground)]";
  return (
    <DocSection title="API Reference">
      <div className="hidden overflow-x-auto rounded-[var(--orbit-radius)] border border-[var(--orbit-border)] md:block">
        <table className="w-full min-w-[560px] border-collapse text-left text-sm">
          <thead className="bg-[var(--orbit-muted)] text-xs text-[var(--orbit-muted-foreground)]">
            <tr>
              <th scope="col" className="px-4 py-2.5 font-medium">Prop</th>
              <th scope="col" className="px-4 py-2.5 font-medium">Type</th>
              {hasDefault && <th scope="col" className="px-4 py-2.5 font-medium">Default</th>}
              <th scope="col" className="px-4 py-2.5 font-medium">Description</th>
            </tr>
          </thead>
          <tbody>
            {props.map((prop) => (
              <tr key={prop.name} className="border-t border-[var(--orbit-border)] align-top">
                <td className="whitespace-nowrap px-4 py-3 font-mono text-[13px] font-medium">{prop.name}</td>
                <td className="px-4 py-3">
                  <code className={code}>{prop.type}</code>
                </td>
                {hasDefault && (
                  <td className="px-4 py-3">
                    {prop.default ? (
                      <code className={code}>{prop.default}</code>
                    ) : (
                      <span className="text-[var(--orbit-muted-foreground)]">—</span>
                    )}
                  </td>
                )}
                <td className="px-4 py-3 text-[var(--orbit-muted-foreground)]">{prop.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 md:hidden">
        {props.map((prop) => (
          <li
            key={prop.name}
            className="space-y-2 rounded-[var(--orbit-radius)] border border-[var(--orbit-border)] bg-[var(--orbit-card)] p-4"
          >
            <p className="font-mono text-[13px] font-semibold">{prop.name}</p>
            <dl className="grid grid-cols-[4.5rem_1fr] items-baseline gap-x-3 gap-y-1.5 text-xs">
              <dt className="font-semibold text-[var(--orbit-muted-foreground)]">Type</dt>
              <dd className="min-w-0 break-words">
                <code className={code}>{prop.type}</code>
              </dd>
              {prop.default && (
                <>
                  <dt className="font-semibold text-[var(--orbit-muted-foreground)]">Default</dt>
                  <dd>
                    <code className={code}>{prop.default}</code>
                  </dd>
                </>
              )}
            </dl>
            {prop.description && <p className="text-sm text-[var(--orbit-muted-foreground)]">{prop.description}</p>}
          </li>
        ))}
      </ul>
    </DocSection>
  );
}
