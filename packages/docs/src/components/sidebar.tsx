import { useLocation } from "react-router";
import { navGroups, normalizePath } from "@/lib/nav";
import { cn } from "@/lib/utils";

/** The docs navigation list, used by the sidebar and by the phone menu sheet. */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const current = normalizePath(useLocation().pathname);

  return (
    <nav aria-label="Docs" className="space-y-5">
      {navGroups.map((group) => (
        <div key={group.title || "start"}>
          {group.title && (
            <h4 className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--orbit-muted-foreground)]">
              {group.title}
            </h4>
          )}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = item.href === current;
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "block rounded-[calc(var(--orbit-radius)*0.6)] px-3 py-1.5 text-sm transition-colors duration-150",
                      "max-md:py-2.5 max-md:text-base",
                      active
                        ? "bg-[color-mix(in_srgb,var(--orbit-primary)_12%,transparent)] font-medium text-[var(--orbit-primary)]"
                        : "text-[var(--orbit-muted-foreground)] hover:bg-[var(--orbit-accent)]/10 hover:text-[var(--orbit-foreground)]",
                    )}
                  >
                    {item.title}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Fixed sidebar from the md breakpoint up. On phones the same list opens in a sheet from the navbar. */
export function Sidebar() {
  return (
    <aside className="fixed top-16 left-0 z-30 hidden h-[calc(100vh-4rem)] w-64 overflow-y-auto border-r border-[var(--orbit-border)] bg-[var(--orbit-card)] px-3 py-6 md:block">
      <SidebarNav />
    </aside>
  );
}
