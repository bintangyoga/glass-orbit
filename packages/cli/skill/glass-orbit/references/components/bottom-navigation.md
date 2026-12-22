# Bottom Navigation

The tab bar at the bottom of a phone screen, for the 3 to 5 places people go most. It pads itself for the home indicator and hides on desktop, where a sidebar takes over.

Docs: https://orbit.bintangyoga.dev/docs/components/bottom-navigation

- Add: `npx glass-orbit add bottom-navigation`
- Import from: `@/components/glass-orbit/bottom-navigation` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`, `class-variance-authority`

Exports of `bottom-navigation.tsx`:

- Components and helpers: `BottomNavigation`, `BottomNavigationItem`, `BottomNavigationIcon`, `BottomNavigationLabel`, `BottomNavigationBadge`, `BottomNavigationSpacer`, `bottomNavigationVariants`

## Default

```tsx
<BottomNavigation aria-label="Main">
  <BottomNavigationItem active render={<a href="/" />}>
    <BottomNavigationIcon><House /></BottomNavigationIcon>
    <BottomNavigationLabel>Home</BottomNavigationLabel>
  </BottomNavigationItem>
  <BottomNavigationItem render={<a href="/codes" />} aria-label="Codes, 3 new">
    <BottomNavigationIcon>
      <Ticket />
      <BottomNavigationBadge>3</BottomNavigationBadge>
    </BottomNavigationIcon>
    <BottomNavigationLabel>Codes</BottomNavigationLabel>
  </BottomNavigationItem>
  <BottomNavigationItem render={<a href="/reports" />}>
    <BottomNavigationIcon><ChartColumn /></BottomNavigationIcon>
    <BottomNavigationLabel>Reports</BottomNavigationLabel>
  </BottomNavigationItem>
  <BottomNavigationItem render={<a href="/settings" />}>
    <BottomNavigationIcon>
      <Settings />
      <BottomNavigationBadge />
    </BottomNavigationIcon>
    <BottomNavigationLabel>Settings</BottomNavigationLabel>
  </BottomNavigationItem>
</BottomNavigation>
<BottomNavigationSpacer />
```

The previews sit inside a pretend phone with `position="static"` and `desktop="visible"`. In an app, leave both out: the bar is fixed to the bottom of the screen and hidden from 768px up.

## Floating

A glass pill 12px from the edges, above the home indicator.

```tsx
<BottomNavigation aria-label="Main" variant="floating">…</BottomNavigation>
<BottomNavigationSpacer variant="floating" />
```

## Links and the active page

Items are buttons unless you pass `render`. Pass your router's link and mark the current page with `active`: it gets the pill behind the icon and `aria-current="page"`. The pill grows with the press motion, so `data-orbit-motion="bouncy"` gives it a small overshoot.

```tsx
import { Link, useLocation } from "react-router-dom";

const { pathname } = useLocation();

<BottomNavigationItem active={pathname === "/codes"} render={<Link to="/codes" />}>
  <BottomNavigationIcon><Ticket /></BottomNavigationIcon>
  <BottomNavigationLabel>Codes</BottomNavigationLabel>
</BottomNavigationItem>
```

## Safe area

The bar adds the bottom safe area (the home indicator) under its items and the side safe areas in landscape. It reads `--orbit-safe-bottom`, `--orbit-safe-left` and `--orbit-safe-right` from the [web view helpers](../web-view.md), and falls back to `env(safe-area-inset-*)` without them. Either way the page needs `viewport-fit=cover` in its viewport meta tag.

Put `<BottomNavigationSpacer />` at the end of the page, with the same `variant` and `desktop` as the bar, so the last content can scroll out from under it.

While it is fixed and showing, the bar keeps its height, safe area included, in `--orbit-bottom-navigation-height` on `<html>`. [Toast](toast.md) reads it to sit above the bar, and your own fixed elements can too.

## Glass off

```tsx
<BottomNavigation aria-label="Main" glass={false}>…</BottomNavigation>
```

## Installation

```bash
npx glass-orbit add bottom-navigation
```

## Usage

```tsx
import {
  BottomNavigation,
  BottomNavigationItem,
  BottomNavigationIcon,
  BottomNavigationLabel,
  BottomNavigationBadge,
  BottomNavigationSpacer,
} from "@/components/glass-orbit/bottom-navigation"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `variant` | `"bar" \| "floating"` | on the bottom edge (default), or a glass pill above it |
| `position` | `"fixed" \| "sticky" \| "static"` | default fixed to the bottom of the screen |
| `desktop` | `"hidden" \| "visible"` | default hidden from 768px up |
| `glass` | `boolean` | default true; false gives a solid bar |
| `listClassName` | `string` | classes for the row of items (the pill when floating) |
| `BottomNavigationItem active` | `boolean` | the current page; sets aria-current="page" |
| `BottomNavigationItem render` | `ReactElement` | a link or your router's Link instead of a button |
| `BottomNavigationBadge` | `children?: number \| string, max?: number` | a count (99+ above max), or a dot with no children |
| `BottomNavigationSpacer` | `variant, desktop` | space as tall as the bar, for the end of the page |
