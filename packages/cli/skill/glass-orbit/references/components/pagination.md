# Pagination

Composable page links with 44px tap targets on phones. Buttons by default, or links with the render prop.

Docs: https://orbit.bintangyoga.dev/docs/components/pagination

- Add: `npx glass-orbit add pagination`
- Import from: `@/components/glass-orbit/pagination` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`, `lucide-react`

Exports of `pagination.tsx`:

- Components and helpers: `Pagination`, `PaginationContent`, `PaginationItem`, `PaginationLink`, `PaginationPrevious`, `PaginationNext`, `PaginationEllipsis`, `PaginationSummary`, `getPageRange`

## Default

```tsx
<Pagination>
  <PaginationContent>
    <PaginationItem>
      <PaginationPrevious disabled={page === 1} onClick={() => setPage(page - 1)} />
    </PaginationItem>
    {getPageRange({ page, pageCount }).map((p, i) =>
      p === "ellipsis" ? (
        <PaginationItem key={`e${i}`}><PaginationEllipsis /></PaginationItem>
      ) : (
        <PaginationItem key={p}>
          <PaginationLink isActive={p === page} onClick={() => setPage(p)}>{p}</PaginationLink>
        </PaginationItem>
      )
    )}
    <PaginationItem>
      <PaginationNext disabled={page === pageCount} onClick={() => setPage(page + 1)} />
    </PaginationItem>
  </PaginationContent>
</Pagination>
```

## As links

```tsx
<PaginationLink render={<a href="?page=3" />} isActive>3</PaginationLink>
```

## Installation

```bash
npx glass-orbit add pagination
```

## Usage

```tsx
import { Pagination, PaginationContent, PaginationItem, PaginationLink, getPageRange } from "@/components/glass-orbit/pagination"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `Pagination shape` | `"rounded" \| "pill"` | corner shape of the page buttons |
| `PaginationLink isActive / disabled` | `boolean` | current page (aria-current) / turned off (aria-disabled) |
| `PaginationLink render` | `ReactElement` | render as a link or your router's Link |
| `PaginationPrevious / Next label` | `string` | text beside the arrow from 640px up, default Previous / Next |
| `getPageRange({ page, pageCount, siblings })` | `(number \| "ellipsis")[]` | pages to show, same length while you page |
| `PaginationSummary` | `p` | a polite live region for "Page 2 of 9" |
