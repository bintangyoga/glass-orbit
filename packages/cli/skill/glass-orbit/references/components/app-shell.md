# App Shell

The frame of a dashboard: a sidebar, a top bar and the page. A drawer from the left on phones, a rail that folds to icons on desktop.

Docs: https://orbit.bintangyoga.dev/docs/components/app-shell

- Add: `npx glass-orbit add app-shell`
- Import from: `@/components/glass-orbit/app-shell` (use the project's own components alias)
- Brings along: `utils`, `motion`
- npm packages: `@base-ui/react`, `lucide-react`

Exports of `app-shell.tsx`:

- Components and helpers: `AppShell`, `AppShellBody`, `AppShellHeader`, `AppShellMain`, `Sidebar`, `SidebarCollapseButton`, `SidebarContent`, `SidebarFooter`, `SidebarGroup`, `SidebarGroupLabel`, `SidebarHeader`, `SidebarItem`, `SidebarTrigger`, `useSidebar`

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
| `SidebarGroup` | `part` | a group of items, named for screen readers by the SidebarGroupLabel inside it |
| `SidebarItem active` | `boolean` | the current page (aria-current="page") |
| `SidebarItem icon / badge` | `ReactNode` | icon before, count after |
| `SidebarItem render` | `ReactElement` | a link or your router's Link |
| `SidebarTrigger label` | `string` | default "Open menu"; hidden from 768px |
| `SidebarCollapseButton labels` | `{ collapse, expand }` | desktop only |
