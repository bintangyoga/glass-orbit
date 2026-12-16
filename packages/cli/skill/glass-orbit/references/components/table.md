# Table

Plain, composable table parts on a glass card. On phones the table scrolls sideways, or each row stacks into a card.

Docs: https://orbit.bintangyoga.dev/docs/components/table

- Add: `npx glass-orbit add table`
- Import from: `@/components/glass-orbit/table` (use the project's own components alias)
- Brings along: `utils`, `depth`
- npm packages: `class-variance-authority`, `lucide-react`

Exports of `table.tsx`:

- Components and helpers: `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableSortButton`, `TableCell`, `TableCaption`, `TableEmpty`

## Stacked on phones

```tsx
<Table layout="stack">
  <TableHeader>
    <TableRow>
      <TableHead>Code</TableHead>
      <TableHead sort={sort}>
        <TableSortButton sort={sort} onClick={toggleSort}>Days</TableSortButton>
      </TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell label="Code">AB12-CD34</TableCell>
      <TableCell label="Days">30</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

## Scrolls on phones

```tsx
<Table>…</Table>
```

## Sticky columns

Scroll the table sideways: the checkbox and Code stay on the left, the actions on the right. Put the same `sticky` value on the column's `TableHead` and on its `TableCell` in every row. Several pinned columns line up by themselves, and the inner edge gets a soft shadow only while columns slide underneath.

```tsx
<Table className="min-w-[880px]">
  <TableHeader>
    <TableRow>
      <TableHead sticky="left" className="w-10"><input type="checkbox" /></TableHead>
      <TableHead sticky="left">Code</TableHead>
      <TableHead>Email</TableHead>
      {/* … more columns … */}
      <TableHead sticky="right"><span className="sr-only">Actions</span></TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow data-state={selected ? "selected" : undefined}>
      <TableCell sticky="left"><input type="checkbox" /></TableCell>
      <TableCell sticky="left">AB12-CD34</TableCell>
      <TableCell>dina@example.com</TableCell>
      {/* … */}
      <TableCell sticky="right"><ActionsMenu /></TableCell>
    </TableRow>
  </TableBody>
</Table>
```

## Sticky columns, glass off

```tsx
<Table variant="solid" className="min-w-[880px]">…</Table>
```

## Empty

```tsx
<TableBody>
  <TableEmpty colSpan={4}>No codes match your search.</TableEmpty>
</TableBody>
```

## Installation

```bash
npx glass-orbit add table
```

## Usage

```tsx
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/glass-orbit/table"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `Table layout` | `"scroll" \| "stack"` | phones only: scroll sideways (default) or stack rows into cards |
| `Table variant` | `"glass" \| "solid" \| "plain"` | plain draws no card |
| `TableHead sort` | `"asc" \| "desc" \| false` | sets aria-sort |
| `TableSortButton sort` | `"asc" \| "desc" \| false` | label with a sort arrow; toggle in onClick |
| `TableHead sticky` | `"left" \| "right"` | pins the column to that edge while the table scrolls sideways; give its TableCells the same value |
| `TableCell label` | `string` | column name shown in front of the value when stacked |
| `TableCell sticky` | `"left" \| "right"` | pins the cell with its column; several pinned columns line up by themselves |
| `--orbit-table-sticky-bg` | `CSS colour` | opaque background of pinned cells; set it on containerClassName when a plain table sits on another surface |
| `TableEmpty colSpan` | `number` | a full-width row for empty and loading states |
