import { cn } from "@/lib/utils";

export const navItems = [
  {
    title: "Getting Started",
    items: [
      { title: "Introduction", href: "/docs" },
      { title: "Installation", href: "/docs/installation" },
      { title: "Icons", href: "/docs/icons" },
    ],
  },
  {
    title: "Theming",
    items: [
      { title: "Overview", href: "/docs/theming" },
      { title: "Custom Themes", href: "/docs/theming#custom-themes" },
      { title: "Motion", href: "/docs/motion" },
    ],
  },
  {
    title: "Components",
    items: [
      { title: "Badge", href: "/docs/components/badge" },
      { title: "Bottom Navigation", href: "/docs/components/bottom-navigation" },
      { title: "Button", href: "/docs/components/button" },
      { title: "Calendar", href: "/docs/components/calendar" },
      { title: "Card", href: "/docs/components/card" },
      { title: "Checkbox", href: "/docs/components/checkbox" },
      { title: "Color Picker", href: "/docs/components/color-picker" },
      { title: "Date Picker", href: "/docs/components/date-picker" },
      { title: "Dialog", href: "/docs/components/dialog" },
      { title: "Dropdown Menu", href: "/docs/components/dropdown-menu" },
      { title: "Field", href: "/docs/components/field" },
      { title: "Input", href: "/docs/components/input" },
      { title: "Pagination", href: "/docs/components/pagination" },
      { title: "Popover", href: "/docs/components/popover" },
      { title: "Radio Group", href: "/docs/components/radio-group" },
      { title: "Select", href: "/docs/components/select" },
      { title: "Skeleton", href: "/docs/components/skeleton" },
      { title: "Switch", href: "/docs/components/switch" },
      { title: "Table", href: "/docs/components/table" },
      { title: "Tabs", href: "/docs/components/tabs" },
      { title: "Textarea", href: "/docs/components/textarea" },
      { title: "Toast", href: "/docs/components/toast" },
      { title: "Tooltip", href: "/docs/components/tooltip" },
    ],
  },
  {
    title: "Web View",
    items: [
      { title: "Setup", href: "/docs/web-view" },
      { title: "Safe Area", href: "/docs/web-view#safe-area" },
      { title: "Keyboard", href: "/docs/web-view#keyboard" },
      { title: "Detection", href: "/docs/web-view#detection" },
      { title: "Status Bar", href: "/docs/web-view#status-bar" },
      { title: "Scroll Lock", href: "/docs/web-view#scroll-lock" },
    ],
  },
];

/** The docs navigation list, used by the sidebar and by the phone menu sheet. */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="space-y-6">
      {navItems.map((group) => (
        <div key={group.title}>
          <h4 className="mb-2 text-sm font-semibold text-[var(--orbit-foreground)]">
            {group.title}
          </h4>
          <ul className="space-y-1">
            {group.items.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "block rounded-md px-3 py-1.5 text-sm text-[var(--orbit-muted-foreground)]",
                    "max-md:py-2.5 max-md:text-base",
                    "hover:bg-[var(--orbit-accent)]/10 hover:text-[var(--orbit-accent-foreground)]",
                    "transition-colors duration-150"
                  )}
                >
                  {item.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Fixed sidebar from the md breakpoint up. On phones the same list opens in a sheet from the navbar. */
export function Sidebar() {
  return (
    <aside className="fixed top-16 left-0 z-30 hidden h-[calc(100vh-4rem)] w-64 overflow-y-auto border-r border-[var(--orbit-border)] bg-[var(--orbit-card)] p-4 md:block">
      <SidebarNav />
    </aside>
  );
}
