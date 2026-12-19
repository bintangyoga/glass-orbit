import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocation } from "react-router";
import { ChevronRight, Search, X } from "lucide-react";
import { navGroups, normalizePath, type NavGroup } from "@/lib/nav";
import { cn } from "@/lib/utils";

/** Title text with the letters that match the search in bold and in the primary colour. */
function Highlight({ text, query }: { text: string; query: string }): ReactNode {
  const at = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <span className="font-bold text-[var(--orbit-primary)]">{text.slice(at, at + query.length)}</span>
      {text.slice(at + query.length)}
    </>
  );
}

function NavItem({
  item,
  active,
  query,
  onNavigate,
}: {
  item: { title: string; href: string };
  active: boolean;
  query: string;
  onNavigate?: () => void;
}) {
  return (
    <li>
      <a
        href={item.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(
          "relative block rounded-[calc(var(--orbit-radius)*0.75)] py-1.5 pl-4 pr-3 text-sm transition-colors duration-150",
          "max-md:flex max-md:min-h-11 max-md:items-center max-md:text-base",
          active
            ? "bg-[color-mix(in_srgb,var(--orbit-primary)_12%,transparent)] font-semibold text-[var(--orbit-primary)]"
            : "text-[var(--orbit-muted-foreground)] hover:bg-[var(--orbit-accent)]/10 hover:text-[var(--orbit-foreground)]",
        )}
      >
        {/* The bar on the left of the current page, over the group's thin line */}
        {active && <span aria-hidden className="absolute -left-px bottom-1.5 top-1.5 w-[3px] rounded-full bg-[var(--orbit-primary)]" />}
        <Highlight text={item.title} query={query} />
      </a>
    </li>
  );
}

/** One group: a tinted heading row that folds the pages under it, which hang off a thin line. */
function NavGroupSection({
  group,
  open,
  onToggle,
  current,
  query,
  onNavigate,
}: {
  group: NavGroup;
  open: boolean;
  onToggle: () => void;
  current: string;
  query: string;
  onNavigate?: () => void;
}) {
  const listId = useId();
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={onToggle}
        className={cn(
          "flex min-h-11 w-full cursor-[var(--orbit-cursor,pointer)] items-center gap-2 rounded-[calc(var(--orbit-radius)*0.75)] px-3 text-left md:min-h-9",
          "bg-[var(--orbit-muted)] text-sm font-semibold text-[var(--orbit-foreground)] transition-colors hover:bg-[color-mix(in_srgb,var(--orbit-muted)_80%,var(--orbit-foreground)_8%)]",
          "max-md:text-[15px]",
        )}
      >
        <ChevronRight
          aria-hidden
          className={cn(
            "size-4 shrink-0 text-[var(--orbit-muted-foreground)] transition-transform duration-[var(--orbit-duration-press,200ms)] motion-reduce:transition-none",
            open && "rotate-90",
          )}
        />
        <span className="min-w-0 flex-1 truncate">{group.title}</span>
        <span className="text-xs font-normal text-[var(--orbit-muted-foreground)]">{group.items.length}</span>
      </button>
      {/* Folds by animating the row height; inert keeps a folded list out of the tab order */}
      <div
        id={listId}
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows] duration-[var(--orbit-duration-press,200ms)] ease-[var(--orbit-ease-press,cubic-bezier(0.4,0,0.2,1))] motion-reduce:transition-none",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <ul className="ml-[17px] min-h-0 overflow-hidden border-l border-[var(--orbit-border)]">
          {group.items.map((item) => (
            <NavItem
              key={item.href}
              item={item}
              active={item.href === current}
              query={query}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      </div>
    </div>
  );
}

/**
 * The docs navigation, used by the sidebar and by the phone menu sheet: a search field, then the
 * groups. Typing filters every page by its title; Enter opens the first result. The group that
 * holds the current page starts open and the others folded. `shortcut` adds Cmd/Ctrl+K to focus
 * the field (the fixed sidebar turns it on).
 */
export function SidebarNav({ onNavigate, shortcut }: { onNavigate?: () => void; shortcut?: boolean }) {
  const current = normalizePath(useLocation().pathname);
  const [query, setQuery] = useState("");
  const [folded, setFolded] = useState<Set<string>>(() => new Set());
  const inputRef = useRef<HTMLInputElement>(null);
  const searching = query.trim().length > 0;
  const needle = query.trim();

  // Groups other than the current one start folded.
  const currentGroup = useMemo(
    () => navGroups.find((group) => group.items.some((item) => item.href === current))?.title,
    [current],
  );
  useEffect(() => {
    setFolded(new Set(navGroups.map((group) => group.title).filter((title) => title && title !== currentGroup)));
  }, [currentGroup]);

  useEffect(() => {
    if (!shortcut) return;
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut]);

  const results = useMemo(() => {
    if (!searching) return navGroups;
    const word = needle.toLowerCase();
    return navGroups
      .map((group) => ({ ...group, items: group.items.filter((item) => item.title.toLowerCase().includes(word)) }))
      .filter((group) => group.items.length > 0);
  }, [searching, needle]);
  const count = results.reduce((sum, group) => sum + group.items.length, 0);

  const toggle = (title: string) =>
    setFolded((previous) => {
      const next = new Set(previous);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      return next;
    });

  return (
    <nav aria-label="Docs" className="space-y-3">
      <div
        className={[
          // Opaque (the card colour laid over the page colour, so nothing shows through),
          // with a short fade below it into the list
          "sticky top-0 z-10 -mx-3 px-3 pb-2 pt-1",
          "bg-[linear-gradient(var(--orbit-card),var(--orbit-card)),linear-gradient(var(--orbit-background),var(--orbit-background))]",
          "after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-5",
          "after:bg-[linear-gradient(to_bottom,var(--orbit-card),transparent),linear-gradient(to_bottom,var(--orbit-background),transparent)]",
        ].join(" ")}
      >
        <div className="relative">
          <Search
            aria-hidden
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--orbit-muted-foreground)]"
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setQuery("");
              if (event.key === "Enter" && searching && results[0]) {
                window.location.assign(results[0].items[0].href);
              }
            }}
            placeholder="Search docs"
            aria-label="Search docs"
            autoComplete="off"
            // 16px on phones so iOS does not zoom when the field gets focus
            className={cn(
              "h-11 w-full rounded-[var(--orbit-radius)] border border-[var(--orbit-border)] bg-[var(--orbit-background)] pl-9 pr-16 text-base outline-none md:h-9 md:text-sm",
              "placeholder:text-[var(--orbit-muted-foreground)] focus-visible:border-[var(--orbit-primary)] focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
              "[&::-webkit-search-cancel-button]:hidden",
            )}
          />
          {searching ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="absolute right-1 top-1/2 inline-flex size-11 -translate-y-1/2 cursor-[var(--orbit-cursor,pointer)] items-center justify-center text-[var(--orbit-muted-foreground)] hover:text-[var(--orbit-foreground)] md:size-8 [&_svg]:size-4"
            >
              <X aria-hidden />
            </button>
          ) : (
            shortcut && (
              <kbd className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 rounded-md border border-[var(--orbit-border)] px-1.5 py-0.5 font-sans text-[11px] text-[var(--orbit-muted-foreground)] md:block">
                ⌘K
              </kbd>
            )
          )}
        </div>
      </div>

      {searching && (
        <p role="status" className="px-1 text-xs text-[var(--orbit-muted-foreground)]">
          {count === 0 ? `No pages match “${needle}”` : `${count} ${count === 1 ? "result" : "results"}`}
        </p>
      )}

      {results.map((group) =>
        group.title ? (
          <NavGroupSection
            key={group.title}
            group={group}
            // While searching, every group with a match is open
            open={searching || !folded.has(group.title)}
            onToggle={() => toggle(group.title)}
            current={current}
            query={searching ? needle : ""}
            onNavigate={onNavigate}
          />
        ) : (
          <ul key="start">
            {group.items.map((item) => (
              <NavItem
                key={item.href}
                item={item}
                active={item.href === current}
                query={searching ? needle : ""}
                onNavigate={onNavigate}
              />
            ))}
          </ul>
        ),
      )}
    </nav>
  );
}

/** Fixed sidebar from the md breakpoint up. On phones the same list opens in a sheet from the navbar. */
export function Sidebar() {
  return (
    <aside className="fixed top-16 left-0 z-30 hidden h-[calc(100vh-4rem)] w-64 overflow-y-auto border-r border-[var(--orbit-border)] bg-[var(--orbit-card)] px-3 pb-6 pt-3 md:block">
      <SidebarNav shortcut />
    </aside>
  );
}
