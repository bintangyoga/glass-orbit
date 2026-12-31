# App Shell

The frame of a dashboard: a sidebar, a top bar and the page. A drawer on phones, a rail that folds to icons on desktop.

Docs: https://orbit.bintangyoga.dev/docs/components/app-shell

- Add: `npx glass-orbit add app-shell`
- Import from: `@/components/glass-orbit/app-shell` (use the project's own components alias)
- Brings along: `utils`, `motion`, `collapsible`, `popover`, `skeleton`, `tooltip`
- npm packages: `@base-ui/react`, `lucide-react`

Exports of `app-shell.tsx`:

- Components and helpers: `AppShell`, `AppShellBody`, `AppShellHeader`, `AppShellMain`, `Sidebar`, `SidebarCollapseButton`, `SidebarContent`, `SidebarFooter`, `SidebarGroup`, `SidebarGroupAction`, `SidebarGroupLabel`, `SidebarHeader`, `SidebarItem`, `SidebarItemAction`, `SidebarItemRow`, `SidebarItemSkeleton`, `SidebarRail`, `SidebarSub`, `SidebarSubContent`, `SidebarSubItem`, `SidebarSubTrigger`, `SidebarTrigger`, `useSidebar`

## Default

```tsx
<AppShell>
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
</AppShell>
```

Make the window narrower than 768px to see the phone form: the rail goes away and the menu button opens the sidebar as a drawer, which closes when you pick a page, tap outside or press Escape.

## Submenus and actions

```tsx
<SidebarGroup>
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
</SidebarGroup>
```

Folded, a submenu opens in a panel beside its icon, and the actions wait until the sidebar is open again. Actions are always visible; `showOnHover` on `SidebarItemAction` shows one only while its row is hovered or focused, for people with a mouse.

## Variants and side

```tsx
<AppShell>
  <Sidebar variant="floating" side="right">
    ...
    <SidebarRail />
  </Sidebar>
  <AppShellBody>...</AppShellBody>
</AppShell>
```

Variants are for desktop; phones keep the drawer, which comes from the same side. `SidebarRail`, last in the sidebar, turns its edge into a handle: hover it for the line, click it to fold or unfold. In the inset variant `--orbit-sidebar-inset` sets the colour behind the page. The floating sidebar and the inset page have a border and no shadow, like [Card](card.md#shadow); `--orbit-card-shadow` turns one on for all of them.

## Loading

```tsx
<SidebarGroup aria-busy="true">
  <SidebarGroupLabel>Projects</SidebarGroupLabel>
  <span className="sr-only">Loading projects…</span>
  <SidebarItemSkeleton />
  <SidebarItemSkeleton />
  <SidebarItemSkeleton icon={false} labelWidth="60%" />
</SidebarGroup>
```

## Keyboard shortcut

```tsx
<Sidebar />                    // Ctrl+B, or Cmd+B on a Mac
<Sidebar shortcut="m" />       // another key
<Sidebar shortcut={false} />   // off

const { toggle } = useSidebar();  // the same from your own button
```

It folds or unfolds the rail, and opens or closes the drawer on phones. The collapse button shows the keys in its tooltip. On this page it works on the first example.

## Keep the folded rail

```
const [collapsed, setCollapsed] = useState(() => localStorage.getItem("rail") === "1");

<AppShell
  collapsed={collapsed}
  onCollapsedChange={(next) => {
    setCollapsed(next);
    localStorage.setItem("rail", next ? "1" : "0");
  }}
>
```

Folded, the rail is 76px and shows icons only; labels stay for screen readers and show as a tooltip.`useSidebar()` reads and changes it from anywhere inside.

## Installation

```bash
npx glass-orbit add app-shell
```

## Usage

```tsx
import {
  AppShell, AppShellBody, AppShellHeader, AppShellMain,
  Sidebar, SidebarHeader, SidebarContent, SidebarGroup, SidebarGroupLabel,
  SidebarItem, SidebarFooter, SidebarTrigger, SidebarCollapseButton,
  // when you need them
  SidebarSub, SidebarSubTrigger, SidebarSubContent, SidebarSubItem,
  SidebarItemRow, SidebarItemAction, SidebarGroupAction, SidebarItemSkeleton, SidebarRail,
} from "@/components/glass-orbit/app-shell"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `AppShell defaultCollapsed / collapsed` | `boolean` | the desktop rail folded to 76px |
| `AppShell onCollapsedChange` | `(collapsed: boolean) => void` | to keep it yourself |
| `AppShell open / onOpenChange` | `boolean` | the phone drawer |
| `AppShell glass` | `boolean` | default true; false gives solid surfaces, the phone drawer included |
| `Sidebar aria-label` | `string` | name of the navigation; default "Main" |
| `Sidebar variant` | `"sidebar" \| "floating" \| "inset"` | desktop look; default "sidebar" |
| `Sidebar side` | `"left" \| "right"` | default "left"; the drawer comes from the same side |
| `Sidebar shortcut` | `string \| false` | the key with Ctrl or Cmd; default "b" |
| `SidebarGroup` | `part` | a group of items, named for screen readers by the SidebarGroupLabel inside it |
| `SidebarItem active` | `boolean` | the current page (aria-current="page") |
| `SidebarItem icon / badge` | `ReactNode` | icon before, count after |
| `SidebarItem render` | `ReactElement` | a link or your router's Link |
| `SidebarSub defaultOpen / open / onOpenChange` | `boolean` | the submenu; closed by default |
| `SidebarSubTrigger icon / badge` | `ReactNode` | the item that opens it |
| `SidebarSubItem active / badge / render` | `props` | like SidebarItem |
| `SidebarItemRow` | `part` | holds an item and its SidebarItemAction |
| `SidebarItemAction showOnHover` | `boolean` | default false; also takes render, e.g. inside a DropdownMenuTrigger |
| `SidebarGroupAction` | `part` | a button at the end of the group's label |
| `SidebarItemSkeleton icon / labelWidth` | `boolean / string` | icon square, default true; width of the label |
| `SidebarRail labels` | `{ collapse, expand }` | the edge as a handle, desktop only |
| `useSidebar()` | `hook` | collapsed, open, isDesktop, their setters and toggle() |
| `SidebarTrigger label` | `string` | default "Open menu"; hidden from 768px |
| `SidebarCollapseButton labels` | `{ collapse, expand }` | desktop only |
