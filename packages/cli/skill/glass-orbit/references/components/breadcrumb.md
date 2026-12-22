# Breadcrumb

Where a page sits, with a link to every level above it. One back link on phones, the full trail from 768px up.

Docs: https://orbit.bintangyoga.dev/docs/components/breadcrumb

- Add: `npx glass-orbit add breadcrumb`
- Import from: `@/components/glass-orbit/breadcrumb` (use the project's own components alias)
- Brings along: `utils`, `dropdown-menu`
- npm packages: `@base-ui/react`, `lucide-react`

Exports of `breadcrumb.tsx`:

- Components and helpers: `Breadcrumb`, `BreadcrumbItem`, `foldLevels`

## Default

```tsx
<Breadcrumb>
  <BreadcrumbItem href="#default">Home</BreadcrumbItem>
  <BreadcrumbItem href="#default">Orders</BreadcrumbItem>
  <BreadcrumbItem>Order #1042</BreadcrumbItem>
</Breadcrumb>
```

The last item is the current page and always plain text. Below 768px only the last link shows, as a back link. It goes to the level above, not back in the browser's history.

## Many levels

```tsx
<Breadcrumb maxItems={4}>
  <BreadcrumbItem href="#many-levels">Home</BreadcrumbItem>
  <BreadcrumbItem href="#many-levels">Catalog</BreadcrumbItem>
  <BreadcrumbItem href="#many-levels">Kitchen</BreadcrumbItem>
  <BreadcrumbItem href="#many-levels">Tableware</BreadcrumbItem>
  <BreadcrumbItem href="#many-levels">Mugs</BreadcrumbItem>
  <BreadcrumbItem>Ceramic mug set</BreadcrumbItem>
</Breadcrumb>
```

With more than `maxItems` levels the middle folds into "…", which opens a Dropdown Menu with the hidden levels.

## The trail on phones

```tsx
<Breadcrumb layout="trail">
  <BreadcrumbItem href="#the-trail-on-phones">Home</BreadcrumbItem>
  <BreadcrumbItem href="#the-trail-on-phones">Kitchen</BreadcrumbItem>
  <BreadcrumbItem href="#the-trail-on-phones">Mugs</BreadcrumbItem>
  <BreadcrumbItem>Ceramic mug set</BreadcrumbItem>
</Breadcrumb>
```

`layout="trail"` keeps the trail below 768px, folded to the first level, "…" and the last two. The menu opens there as an action sheet.

## An icon and a long name

```tsx
<Breadcrumb>
  <BreadcrumbItem href="#an-icon-and-a-long-name" aria-label="Home"><House /></BreadcrumbItem>
  <BreadcrumbItem href="#an-icon-and-a-long-name">Products</BreadcrumbItem>
  <BreadcrumbItem>Hand-thrown ceramic mug set with a wooden tray</BreadcrumbItem>
</Breadcrumb>
```

A name longer than 32 characters is cut with "…". Screen readers still read all of it, and it shows as a tooltip. Give an icon an `aria-label`.

## With your router

```tsx
<BreadcrumbItem render={<Link to="/orders" />}>Orders</BreadcrumbItem>
```

## Other languages

```tsx
<Breadcrumb
  aria-label="Lokasi halaman"
  labels={{ back: "Kembali ke", more: (count) => `Tampilkan ${count} tingkat lagi`, menu: "Tingkat lainnya" }}
>
```

## Installation

```bash
npx glass-orbit add breadcrumb
```

## Usage

```tsx
import { Breadcrumb, BreadcrumbItem } from "@/components/glass-orbit/breadcrumb"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `Breadcrumb maxItems` | `number` | Most levels in the trail, counting "…". 3 or more |
| `Breadcrumb layout` | `"responsive" \| "trail"` | Below 768px: one back link, or the folded trail |
| `Breadcrumb labels` | `{ back, more, menu }` | Words before the back link's name, the name of "…" and the heading of its menu |
| `BreadcrumbItem href` | `string` | Where the level goes. Without it (and without render) it is plain text |
| `BreadcrumbItem render` | `ReactElement` | Your router's link |
