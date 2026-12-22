import { useState } from "react";
import { Boxes, House, Package, Settings, ShoppingBag, Ticket, Users } from "lucide-react";
import {
  AppShell,
  AppShellBody,
  AppShellHeader,
  AppShellMain,
  Sidebar,
  SidebarCollapseButton,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarItem,
  SidebarTrigger,
} from "@registry/app-shell";
import { StatCard, StatCardGrid } from "@registry/stat-card";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const PAGES = [
  { id: "home", label: "Overview", icon: <House /> },
  { id: "orders", label: "Orders", icon: <ShoppingBag />, badge: 3 },
  { id: "products", label: "Products", icon: <Package /> },
  { id: "stock", label: "Stock", icon: <Boxes /> },
  { id: "customers", label: "Customers", icon: <Users /> },
];

export default function AppShellPage() {
  const [page, setPage] = useState("home");
  const current = PAGES.find((p) => p.id === page) ?? PAGES[0];

  return (
    <DocPage
      usage={{ use: ["The frame of a dashboard: sidebar, top bar, content", "A drawer on phones, a fixed rail on desktop"], avoid: ["A single page: use plain markup", "A marketing site"] }}
      accessibility={["The sidebar is a nav landmark; the drawer traps focus while open.", "The menu button has an accessible name.", "The rail collapses without losing labels for screen readers."]}
      title="App Shell"
      description="The frame of a dashboard: a sidebar, a top bar and the page. A drawer from the left on phones, a rail that folds to icons on desktop."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<AppShell>
  <Sidebar>
    <SidebarHeader>Shop</SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel>Selling</SidebarGroupLabel>
        <SidebarItem active icon={<House />} render={<Link to="/" />}>Overview</SidebarItem>
        <SidebarItem icon={<ShoppingBag />} badge={3} render={<Link to="/orders" />}>Orders</SidebarItem>
        <SidebarItem icon={<Package />} render={<Link to="/products" />}>Products</SidebarItem>
      </SidebarGroup>
    </SidebarContent>
    <SidebarFooter>
      <SidebarCollapseButton />
    </SidebarFooter>
  </Sidebar>
  <AppShellBody>
    <AppShellHeader>
      <SidebarTrigger />
      <h1 className="font-semibold">Overview</h1>
    </AppShellHeader>
    <AppShellMain>...</AppShellMain>
    {/* Phones: the 3 to 5 places people go most, and room to scroll clear of the bar */}
    <BottomNavigationSpacer />
    <BottomNavigation>...</BottomNavigation>
  </AppShellBody>
</AppShell>`}
        >
          <AppShell className="h-[520px] min-h-0 w-full overflow-hidden rounded-[var(--orbit-radius)] [clip-path:inset(0_round_var(--orbit-radius))] border border-[var(--orbit-border)]">
            <Sidebar className="h-full">
              <SidebarHeader>
                <span className="flex size-8 items-center justify-center rounded-lg bg-[var(--orbit-primary)] text-sm font-bold text-[var(--orbit-primary-foreground)]">
                  b
                </span>
                <span className="truncate group-data-[collapsed=true]/sidebar:sr-only">Shop</span>
              </SidebarHeader>
              <SidebarContent>
                <SidebarGroup>
                  <SidebarGroupLabel>Selling</SidebarGroupLabel>
                  {PAGES.map((p) => (
                    <SidebarItem key={p.id} active={page === p.id} icon={p.icon} badge={p.badge} onClick={() => setPage(p.id)}>
                      {p.label}
                    </SidebarItem>
                  ))}
                </SidebarGroup>
                <SidebarGroup>
                  <SidebarGroupLabel>Premium</SidebarGroupLabel>
                  <SidebarItem icon={<Ticket />} active={page === "codes"} onClick={() => setPage("codes")}>
                    Codes
                  </SidebarItem>
                  <SidebarItem icon={<Settings />} active={page === "settings"} onClick={() => setPage("settings")}>
                    Settings
                  </SidebarItem>
                </SidebarGroup>
              </SidebarContent>
              <SidebarFooter>
                <SidebarCollapseButton />
              </SidebarFooter>
            </Sidebar>
            <AppShellBody className="min-h-0 overflow-y-auto">
              <AppShellHeader>
                <SidebarTrigger />
                <h3 className="font-semibold">{PAGES.find((p) => p.id === page)?.label ?? "Premium"}</h3>
              </AppShellHeader>
              <AppShellMain>
                <StatCardGrid>
                  <StatCard label="Sales" value="Rp 12.450.000" change={23.3} changeLabel="vs last week" />
                  <StatCard label="Orders" value="128" change={8} changeLabel="vs last week" />
                  <StatCard label="Shipped" value="117" change={-2} changeLabel="vs last week" />
                  <StatCard label="Returns" value="3" change={-40} invert changeLabel="vs last week" />
                </StatCardGrid>
                <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">{current.label} goes here.</p>
              </AppShellMain>
            </AppShellBody>
          </AppShell>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          Make the window narrower than 768px to see the phone form: the rail goes away and the menu button opens the
          sidebar as a drawer, which closes when you pick a page, tap outside or press Escape.
        </p>
      </DocSection>

      <DocSection title="Keep the folded rail">
        <CodeBlock>{`const [collapsed, setCollapsed] = useState(() => localStorage.getItem("rail") === "1");

<AppShell
  collapsed={collapsed}
  onCollapsedChange={(next) => {
    setCollapsed(next);
    localStorage.setItem("rail", next ? "1" : "0");
  }}
>`}</CodeBlock>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          Folded, the rail is 76px and shows icons only; labels stay for screen readers and show as a tooltip.
          <code>useSidebar()</code> reads and changes it from anywhere inside.
        </p>
      </DocSection>

      <InstallSection name="app-shell" />

      <DocSection title="Usage">
        <CodeBlock>{`import {
  AppShell, AppShellBody, AppShellHeader, AppShellMain,
  Sidebar, SidebarHeader, SidebarContent, SidebarGroup, SidebarGroupLabel,
  SidebarItem, SidebarFooter, SidebarTrigger, SidebarCollapseButton,
} from "@/components/glass-orbit/app-shell"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "AppShell defaultCollapsed / collapsed", type: "boolean", description: "the desktop rail folded to 76px" },
          { name: "AppShell onCollapsedChange", type: "(collapsed: boolean) => void", description: "to keep it yourself" },
          { name: "AppShell open / onOpenChange", type: "boolean", description: "the phone drawer" },
          { name: "AppShell glass", type: "boolean", description: "default true; false gives solid surfaces, the phone drawer included" },
          { name: "Sidebar aria-label", type: "string", description: 'name of the navigation; default "Main"' },
          { name: "SidebarGroup", type: "part", description: "a group of items, named for screen readers by the SidebarGroupLabel inside it" },
          { name: "SidebarItem active", type: "boolean", description: 'the current page (aria-current="page")' },
          { name: "SidebarItem icon / badge", type: "ReactNode", description: "icon before, count after" },
          { name: "SidebarItem render", type: "ReactElement", description: "a link or your router's Link" },
          { name: "SidebarTrigger label", type: "string", description: 'default "Open menu"; hidden from 768px' },
          { name: "SidebarCollapseButton labels", type: "{ collapse, expand }", description: "desktop only" },
        ]}
      />
    </DocPage>
  );
}
