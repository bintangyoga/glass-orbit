# Page Header

The top of a page: a breadcrumb, the title with its status, a line of text and the page's actions. Actions go under the text on phones and to the right from 768px up.

Docs: https://orbit.bintangyoga.dev/docs/components/page-header

- Add: `npx glass-orbit add page-header`
- Import from: `@/components/glass-orbit/page-header` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`

Exports of `page-header.tsx`:

- Components and helpers: `PageHeader`, `PageHeaderContent`, `PageHeaderTitle`, `PageHeaderDescription`, `PageHeaderActions`

## Default

```tsx
<PageHeader>
  <Breadcrumb>
    <BreadcrumbItem href="#default">Home</BreadcrumbItem>
    <BreadcrumbItem href="#default">Orders</BreadcrumbItem>
    <BreadcrumbItem>Order #1042</BreadcrumbItem>
  </Breadcrumb>
  <PageHeaderContent>
    <PageHeaderTitle render={<h3 />} badge={<Badge variant="success" dot>Paid</Badge>}>Order #1042</PageHeaderTitle>
    <PageHeaderDescription>Placed on 14 March 2026 by Maya Collins</PageHeaderDescription>
  </PageHeaderContent>
  <PageHeaderActions>
    <Button variant="outline" className="hidden md:inline-flex"><Printer /> Print</Button>
    <Button>Fulfil order</Button>
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" size="icon" aria-label="More actions" />}>
        <Ellipsis />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" title="More actions">
        <DropdownMenuItem className="md:hidden"><Printer /> Print</DropdownMenuItem>
        <DropdownMenuItem><Copy /> Duplicate</DropdownMenuItem>
        <DropdownMenuItem variant="destructive"><CircleX /> Cancel order</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </PageHeaderActions>
</PageHeader>
```

On phones show two buttons at most. Hide the others with `hidden md:inline-flex` and repeat them in the menu, which opens there as an action sheet. This page has its own h1, so the example renders an h3.

## Two buttons

```tsx
<PageHeader>
  <PageHeaderContent>
    <PageHeaderTitle render={<h3 />}>Products</PageHeaderTitle>
    <PageHeaderDescription>128 products, 6 of them low on stock</PageHeaderDescription>
  </PageHeaderContent>
  <PageHeaderActions>
    <Button variant="outline">Import</Button>
    <Button><Plus /> Add product</Button>
  </PageHeaderActions>
</PageHeader>
```

## Long title

```tsx
<PageHeader>
  <PageHeaderContent>
    <PageHeaderTitle render={<h3 />} badge={<Badge variant="neutral">Draft</Badge>}>
      Quarterly stock count for the north warehouse and the harbour store
    </PageHeaderTitle>
    <PageHeaderDescription>
      A long description wraps under the title and never pushes the buttons off the page. They stay level with the title.
    </PageHeaderDescription>
  </PageHeaderContent>
  <PageHeaderActions>
    <Button>Start count</Button>
  </PageHeaderActions>
</PageHeader>
```

## Loading

```tsx
<PageHeader aria-busy="true">
  <PageHeaderContent>
    <span className="sr-only">Loading order</span>
    <Skeleton className="h-6 w-56" />
    <Skeleton className="mt-1 h-3 w-72 max-w-full rounded-md" />
  </PageHeaderContent>
</PageHeader>
```

## Installation

```bash
npx glass-orbit add page-header
```

## Usage

```tsx
import {
  PageHeader, PageHeaderContent, PageHeaderTitle, PageHeaderDescription, PageHeaderActions,
} from "@/components/glass-orbit/page-header"
```

The breadcrumb is a component of its own: `npx glass-orbit add breadcrumb`.

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `PageHeaderTitle badge` | `ReactNode` | A status next to the title. It moves under a title that needs the whole line |
| `PageHeaderTitle render` | `ReactElement` | The heading level |
| `PageHeaderActions` | `div` | The page's buttons. On phones buttons with words share the width; size="icon" stays 44px |
