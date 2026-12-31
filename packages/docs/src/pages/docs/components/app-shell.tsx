import { useState, type ReactNode } from "react";
import { Boxes, Copy, Folder, House, MoreHorizontal, Package, Pencil, Plus, Settings, ShoppingBag, Ticket, Trash2, Users } from "lucide-react";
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
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarItem,
  SidebarItemAction,
  SidebarItemRow,
  SidebarItemSkeleton,
  SidebarRail,
  SidebarSub,
  SidebarSubContent,
  SidebarSubItem,
  SidebarSubTrigger,
  SidebarTrigger,
  type SidebarProps,
} from "@registry/app-shell";
import { Button } from "@registry/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@registry/dropdown-menu";
import { StatCard, StatCardGrid } from "@registry/stat-card";
import { ToggleGroup, ToggleGroupItem } from "@registry/toggle-group";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const PAGES = [
  { id: "home", label: "Overview", icon: <House /> },
  { id: "orders", label: "Orders", icon: <ShoppingBag />, badge: 3 },
  { id: "products", label: "Products", icon: <Package /> },
  { id: "stock", label: "Stock", icon: <Boxes /> },
  { id: "customers", label: "Customers", icon: <Users /> },
];

const FRAME =
  "min-h-0 w-full overflow-hidden rounded-[var(--orbit-radius)] [clip-path:inset(0_round_var(--orbit-radius))] border border-[var(--orbit-border)]";

function Brand() {
  return (
    <SidebarHeader>
      <span className="flex size-8 items-center justify-center rounded-lg bg-[var(--orbit-primary)] text-sm font-bold text-[var(--orbit-primary-foreground)]">
        b
      </span>
      <span className="truncate group-data-[collapsed=true]/sidebar:sr-only">Shop</span>
    </SidebarHeader>
  );
}

/** A small App Shell for the demos below the first. Their shortcut is off, so one key press moves one demo. */
function DemoShell({ title, children, rail, footer = true, ...sidebar }: SidebarProps & { title: string; rail?: boolean; footer?: boolean }) {
  return (
    <AppShell className={`h-[600px] ${FRAME}`}>
      <Sidebar className="h-full" shortcut={false} {...sidebar}>
        <Brand />
        <SidebarContent>{children}</SidebarContent>
        {footer && (
          <SidebarFooter>
            <SidebarCollapseButton />
          </SidebarFooter>
        )}
        {rail && <SidebarRail />}
      </Sidebar>
      <AppShellBody className="min-h-0 overflow-y-auto">
        <AppShellHeader>
          <SidebarTrigger />
          <h3 className="font-semibold">{title}</h3>
        </AppShellHeader>
        <AppShellMain>
          <StatCardGrid columns={2}>
            <StatCard label="Sales" value="Rp 12.450.000" />
            <StatCard label="Orders" value="128" />
          </StatCardGrid>
        </AppShellMain>
      </AppShellBody>
    </AppShell>
  );
}

const SUB_PAGES = ["All products", "Categories", "Stock"];

/** Overview, Products with a submenu, and Orders with an action. */
function ShopMenu({ page, onPage, children }: { page: string; onPage: (page: string) => void; children?: ReactNode }) {
  return (
    <>
      <SidebarGroup>
        <SidebarGroupLabel>Selling</SidebarGroupLabel>
        <SidebarItem icon={<House />} active={page === "Overview"} onClick={() => onPage("Overview")}>
          Overview
        </SidebarItem>
        <SidebarSub defaultOpen>
          <SidebarSubTrigger icon={<Package />}>Products</SidebarSubTrigger>
          <SidebarSubContent>
            {SUB_PAGES.map((name) => (
              <SidebarSubItem key={name} active={page === name} onClick={() => onPage(name)}>
                {name}
              </SidebarSubItem>
            ))}
          </SidebarSubContent>
        </SidebarSub>
        <SidebarItemRow>
          <SidebarItem icon={<ShoppingBag />} badge={3} active={page === "Orders"} onClick={() => onPage("Orders")}>
            Orders
          </SidebarItem>
          <SidebarItemAction aria-label="New order">
            <Plus />
          </SidebarItemAction>
        </SidebarItemRow>
      </SidebarGroup>
      {children}
    </>
  );
}

const PROJECTS = ["Summer sale", "New store"];

export default function AppShellPage() {
  const [page, setPage] = useState("home");
  const current = PAGES.find((p) => p.id === page) ?? PAGES[0];
  const [subPage, setSubPage] = useState("Categories");
  const [projects, setProjects] = useState(PROJECTS);
  const [variantPage, setVariantPage] = useState("Overview");
  const [variant, setVariant] = useState<NonNullable<SidebarProps["variant"]>>("floating");
  const [side, setSide] = useState<NonNullable<SidebarProps["side"]>>("left");
  const [loading, setLoading] = useState(true);

  return (
    <DocPage
      usage={{ use: ["The frame of a dashboard: sidebar, top bar, content", "A drawer on phones, a fixed rail on desktop", "Menus with a second level, or with an action on each item"], avoid: ["A single page: use plain markup", "A marketing site"] }}
      accessibility={["The sidebar is a nav landmark; the drawer traps focus while open.", "The menu button has an accessible name.", "The rail collapses without losing labels for screen readers.", "A submenu says if it is open; closed, its item is marked while the current page is inside.", "Ctrl+B (Cmd+B on a Mac) folds the rail, but not while typing in a rich text editor.", "The edge rail is for the mouse only: keep SidebarCollapseButton for the keyboard."]}
      title="App Shell"
      description="The frame of a dashboard: a sidebar, a top bar and the page. A drawer on phones, a rail that folds to icons on desktop."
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
          <AppShell className={`h-[520px] ${FRAME}`}>
            <Sidebar className="h-full">
              <Brand />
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

      <DocSection title="Submenus and actions">
        <ComponentPreview
          code={`<SidebarGroup>
  <SidebarGroupLabel>Selling</SidebarGroupLabel>
  <SidebarSub defaultOpen={isProductPage}>
    <SidebarSubTrigger icon={<Package />}>Products</SidebarSubTrigger>
    <SidebarSubContent>
      <SidebarSubItem render={<Link to="/products" />}>All products</SidebarSubItem>
      <SidebarSubItem active render={<Link to="/categories" />}>Categories</SidebarSubItem>
    </SidebarSubContent>
  </SidebarSub>
  <SidebarItemRow>
    <SidebarItem icon={<ShoppingBag />} badge={3} render={<Link to="/orders" />}>Orders</SidebarItem>
    <SidebarItemAction aria-label="New order"><Plus /></SidebarItemAction>
  </SidebarItemRow>
</SidebarGroup>

<SidebarGroup>
  <SidebarGroupLabel>Projects</SidebarGroupLabel>
  <SidebarGroupAction aria-label="New project"><Plus /></SidebarGroupAction>
  <SidebarItemRow>
    <SidebarItem icon={<Folder />}>Summer sale</SidebarItem>
    <DropdownMenu>
      <DropdownMenuTrigger render={<SidebarItemAction aria-label="Summer sale actions" />}>
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent title="Summer sale" side="right" align="start">
        <DropdownMenuItem><Pencil /> Rename</DropdownMenuItem>
        <DropdownMenuItem variant="destructive"><Trash2 /> Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </SidebarItemRow>
</SidebarGroup>`}
        >
          <DemoShell title={subPage}>
            <ShopMenu page={subPage} onPage={setSubPage}>
              <SidebarGroup>
                <SidebarGroupLabel>Projects</SidebarGroupLabel>
                <SidebarGroupAction aria-label="New project" onClick={() => setProjects((all) => [...all, `Project ${all.length + 1}`])}>
                  <Plus />
                </SidebarGroupAction>
                {projects.map((name) => (
                  <SidebarItemRow key={name}>
                    <SidebarItem icon={<Folder />} active={subPage === name} onClick={() => setSubPage(name)}>
                      {name}
                    </SidebarItem>
                    <DropdownMenu>
                      <DropdownMenuTrigger render={<SidebarItemAction aria-label={`${name} actions`} />}>
                        <MoreHorizontal />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent title={name} side="right" align="start">
                        <DropdownMenuItem>
                          <Pencil /> Rename
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Copy /> Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive" onClick={() => setProjects((all) => all.filter((p) => p !== name))}>
                          <Trash2 /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </SidebarItemRow>
                ))}
              </SidebarGroup>
            </ShopMenu>
          </DemoShell>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          Folded, a submenu opens in a panel beside its icon, and the actions wait until the sidebar is open again.
          Actions are always visible; <code>showOnHover</code> on <code>SidebarItemAction</code> shows one only while its
          row is hovered or focused, for people with a mouse.
        </p>
      </DocSection>

      <DocSection title="Variants and side">
        <div className="mb-4 flex flex-wrap gap-3">
          <ToggleGroup aria-label="Variant" value={variant} onValueChange={(next) => setVariant(next as typeof variant)}>
            <ToggleGroupItem value="sidebar">Sidebar</ToggleGroupItem>
            <ToggleGroupItem value="floating">Floating</ToggleGroupItem>
            <ToggleGroupItem value="inset">Inset</ToggleGroupItem>
          </ToggleGroup>
          <ToggleGroup aria-label="Side" value={side} onValueChange={(next) => setSide(next as typeof side)}>
            <ToggleGroupItem value="left">Left</ToggleGroupItem>
            <ToggleGroupItem value="right">Right</ToggleGroupItem>
          </ToggleGroup>
        </div>
        <ComponentPreview
          code={`<AppShell>
  <Sidebar variant="floating" side="right">
    ...
    <SidebarRail />
  </Sidebar>
  <AppShellBody>...</AppShellBody>
</AppShell>`}
        >
          <DemoShell title={variantPage} variant={variant} side={side} rail>
            <ShopMenu page={variantPage} onPage={setVariantPage} />
          </DemoShell>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          Variants are for desktop; phones keep the drawer, which comes from the same side. <code>SidebarRail</code>, last in
          the sidebar, turns its edge into a handle: hover it for the line, click it to fold or unfold. In the inset variant{" "}
          <code>--orbit-sidebar-inset</code> sets the colour behind the page.
          The floating sidebar and the inset page have a border and no shadow, like{" "}
          <a href="/docs/components/card#shadow" className="text-[var(--orbit-foreground)] underline underline-offset-4">
            Card
          </a>
          ; <code>--orbit-card-shadow</code> turns one on for all of them.
        </p>
      </DocSection>

      <DocSection title="Loading">
        <ComponentPreview
          code={`<SidebarGroup aria-busy="true">
  <SidebarGroupLabel>Projects</SidebarGroupLabel>
  <span className="sr-only">Loading projects…</span>
  <SidebarItemSkeleton />
  <SidebarItemSkeleton />
  <SidebarItemSkeleton icon={false} labelWidth="60%" />
</SidebarGroup>`}
        >
          <DemoShell title="Projects">
            <SidebarGroup aria-busy={loading}>
              <SidebarGroupLabel>Projects</SidebarGroupLabel>
              {loading ? (
                <>
                  <span className="sr-only">Loading projects…</span>
                  <SidebarItemSkeleton />
                  <SidebarItemSkeleton />
                  <SidebarItemSkeleton />
                </>
              ) : (
                ["Summer sale", "New store", "Ramadan"].map((name) => (
                  <SidebarItem key={name} icon={<Folder />}>
                    {name}
                  </SidebarItem>
                ))
              )}
            </SidebarGroup>
          </DemoShell>
        </ComponentPreview>
        <Button className="mt-4" variant="outline" onClick={() => setLoading(!loading)}>
          {loading ? "Finish loading" : "Load again"}
        </Button>
      </DocSection>

      <DocSection title="Keyboard shortcut">
        <CodeBlock>{`<Sidebar />                    // Ctrl+B, or Cmd+B on a Mac
<Sidebar shortcut="m" />       // another key
<Sidebar shortcut={false} />   // off

const { toggle } = useSidebar();  // the same from your own button`}</CodeBlock>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          It folds or unfolds the rail, and opens or closes the drawer on phones. The collapse button shows the keys in its
          tooltip. On this page it works on the first example.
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
  // when you need them
  SidebarSub, SidebarSubTrigger, SidebarSubContent, SidebarSubItem,
  SidebarItemRow, SidebarItemAction, SidebarGroupAction, SidebarItemSkeleton, SidebarRail,
} from "@/components/glass-orbit/app-shell"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "AppShell defaultCollapsed / collapsed", type: "boolean", description: "the desktop rail folded to 76px" },
          { name: "AppShell onCollapsedChange", type: "(collapsed: boolean) => void", description: "to keep it yourself" },
          { name: "AppShell open / onOpenChange", type: "boolean", description: "the phone drawer" },
          { name: "AppShell glass", type: "boolean", description: "default true; false gives solid surfaces, the phone drawer included" },
          { name: "Sidebar aria-label", type: "string", description: 'name of the navigation; default "Main"' },
          { name: "Sidebar variant", type: '"sidebar" | "floating" | "inset"', description: 'desktop look; default "sidebar"' },
          { name: "Sidebar side", type: '"left" | "right"', description: 'default "left"; the drawer comes from the same side' },
          { name: "Sidebar shortcut", type: "string | false", description: 'the key with Ctrl or Cmd; default "b"' },
          { name: "SidebarGroup", type: "part", description: "a group of items, named for screen readers by the SidebarGroupLabel inside it" },
          { name: "SidebarItem active", type: "boolean", description: 'the current page (aria-current="page")' },
          { name: "SidebarItem icon / badge", type: "ReactNode", description: "icon before, count after" },
          { name: "SidebarItem render", type: "ReactElement", description: "a link or your router's Link" },
          { name: "SidebarSub defaultOpen / open / onOpenChange", type: "boolean", description: "the submenu; closed by default" },
          { name: "SidebarSubTrigger icon / badge", type: "ReactNode", description: "the item that opens it" },
          { name: "SidebarSubItem active / badge / render", type: "props", description: "like SidebarItem" },
          { name: "SidebarItemRow", type: "part", description: "holds an item and its SidebarItemAction" },
          { name: "SidebarItemAction showOnHover", type: "boolean", description: "default false; also takes render, e.g. inside a DropdownMenuTrigger" },
          { name: "SidebarGroupAction", type: "part", description: "a button at the end of the group's label" },
          { name: "SidebarItemSkeleton icon / labelWidth", type: "boolean / string", description: "icon square, default true; width of the label" },
          { name: "SidebarRail labels", type: "{ collapse, expand }", description: "the edge as a handle, desktop only" },
          { name: "useSidebar()", type: "hook", description: "collapsed, open, isDesktop, their setters and toggle()" },
          { name: "SidebarTrigger label", type: "string", description: 'default "Open menu"; hidden from 768px' },
          { name: "SidebarCollapseButton labels", type: "{ collapse, expand }", description: "desktop only" },
        ]}
      />
    </DocPage>
  );
}
