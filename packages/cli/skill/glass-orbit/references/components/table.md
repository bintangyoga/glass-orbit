# Table

Plain, composable table parts on a glass card. On phones each row folds into a short item that opens on tap, stacks into a card, or the table scrolls sideways.

Docs: https://orbit.bintangyoga.dev/docs/components/table

- Add: `npx glass-orbit add table`
- Import from: `@/components/glass-orbit/table` (use the project's own components alias)
- Brings along: `utils`, `dropdown-menu`
- npm packages: `class-variance-authority`, `lucide-react`

Exports of `table.tsx`:

- Components and helpers: `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableSortButton`, `TableMobileToolbar`, `TableSelectAll`, `TableSortMenu`, `TableSortItem`, `TableCell`, `TableCaption`, `TableEmpty`, `scrollsSideways`
- Types: `TableLayout`, `TableCellOverflow`

## Collapsible rows on phones

On a screen under 768px wide each row is one line: its summary columns side by side and a chevron. Tap the row or the chevron to open the other cells under it, one line each with its `label`. Pick the summary with `summaryColumns` (0-based, default the first column), or put `summary` on a cell. A value too long for its line stays on that line and scrolls sideways inside its cell, so the list never runs down the page. Buttons and links inside a row keep working and don't open it. From 768px up it is a normal table.

```tsx
<TableMobileToolbar>
  <TableSortMenu>
    <TableSortItem sort={sortOf("code")} onClick={() => toggleSort("code")}>Code</TableSortItem>
    <TableSortItem sort={sortOf("days")} onClick={() => toggleSort("days")}>Days</TableSortItem>
  </TableSortMenu>
</TableMobileToolbar>
<Table layout="collapse" summaryColumns={[0, 3]}>
  <TableHeader>
    <TableRow>
      <TableHead sort={sortOf("code")}>
        <TableSortButton sort={sortOf("code")} onClick={() => toggleSort("code")}>Code</TableSortButton>
      </TableHead>
      <TableHead>Email</TableHead>
      <TableHead sort={sortOf("days")}>
        <TableSortButton sort={sortOf("days")} onClick={() => toggleSort("days")}>Days</TableSortButton>
      </TableHead>
      <TableHead>Status</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell label="Code">AB12-CD34 <CopyButton /></TableCell>
      <TableCell label="Email">dina@example.com</TableCell>
      <TableCell label="Days">30</TableCell>
      <TableCell label="Status"><Badge>Active</Badge></TableCell>
    </TableRow>
  </TableBody>
</Table>
```

A row can be controlled with `open` and `onOpenChange` on `TableRow`, for example to open every row at once. Name the chevron in your language with `detailsLabels`:

```tsx
<Table layout="collapse" detailsLabels={{ expand: "Lihat detail", collapse: "Tutup detail" }}>
```

`cellOverflow` picks what a long value does on phones: `"scroll"` (default for collapse) scrolls it sideways, `"truncate"` cuts it with an ellipsis, and `"wrap"` (default for stack) runs it onto more lines.

```tsx
<Table layout="collapse" cellOverflow="truncate">
```

## Stacked on phones

Stacked and collapsible rows have no header row on phones, so sorting and select-all go in a `TableMobileToolbar` above the table. It shows below 768px only. A `TableSortItem` takes the same `sort` and `onClick` as the column's `TableSortButton`, and `TableSelectAll` is a 44px label for your own checkbox.

```tsx
<TableMobileToolbar>
  <TableSelectAll>
    <Checkbox checked={all} indeterminate={some && !all} onCheckedChange={selectAll} />
    Select all
  </TableSelectAll>
  <TableSortMenu>
    <TableSortItem sort={sort} onClick={toggleSort}>Days</TableSortItem>
  </TableSortMenu>
</TableMobileToolbar>
<Table layout="stack">
  <TableHeader>
    <TableRow>
      <TableHead>
        <Checkbox checked={all} indeterminate={some && !all} onCheckedChange={selectAll} aria-label="Select all" />
      </TableHead>
      <TableHead>Code</TableHead>
      <TableHead sort={sort}>
        <TableSortButton sort={sort} onClick={toggleSort}>Days</TableSortButton>
      </TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell label="Select"><Checkbox aria-label="Select AB12-CD34" /></TableCell>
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

// Sorting and select-all
import { TableSortButton, TableMobileToolbar, TableSelectAll, TableSortMenu, TableSortItem } from "@/components/glass-orbit/table"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `Table layout` | `"scroll" \| "stack" \| "collapse"` | phones only: scroll sideways (default), stack rows into cards, or fold rows into items that open on tap |
| `Table summaryColumns` | `number[]` | collapse: 0-based columns that stay visible while a row is closed; default [0] |
| `Table cellOverflow` | `"scroll" \| "truncate" \| "wrap"` | stack and collapse, phones: a long value scrolls sideways on its line, is cut with an ellipsis, or wraps; default "scroll" for collapse and "wrap" for stack |
| `Table detailsLabels` | `{ expand?: string; collapse?: string }` | collapse: names of the chevron button; default "Show details" and "Hide details" |
| `TableRow open / defaultOpen / onOpenChange` | `boolean / boolean / (open) => void` | collapse: control whether a row's details are open on phones |
| `TableCell summary` | `boolean` | collapse: keep this cell in the summary (true) or move it into the details (false); wins over summaryColumns |
| `Table scrollLabel` | `string` | name of the card while it scrolls sideways, when the table has no aria-label, aria-labelledby or caption; default "Table" |
| `Table variant` | `"glass" \| "solid" \| "plain"` | plain draws no card |
| `TableHead sort` | `"asc" \| "desc" \| false` | sets aria-sort |
| `TableSortButton sort` | `"asc" \| "desc" \| false` | label with a sort arrow; toggle in onClick |
| `TableMobileToolbar` | `div` | bar above a stacked or collapsible table for sorting and select-all; shows below 768px only |
| `TableSelectAll` | `label` | 44px label for your select-all checkbox and its words |
| `TableSortMenu label / cancelLabel / sortLabels` | `string / string / { asc: string; desc: string }` | button with the sorted column that opens a sheet of TableSortItems; default "Sort", "Cancel" and "ascending" / "descending" (read to screen readers) |
| `TableSortItem sort / onClick` | `"asc" \| "desc" \| false / () => void` | a column in the sheet; pass what its TableSortButton gets |
| `TableHead sticky` | `"left" \| "right"` | pins the column to that edge while the table scrolls sideways; give its TableCells the same value |
| `TableCell label` | `string` | column name shown in front of the value when stacked or in a row's details |
| `TableCell sticky` | `"left" \| "right"` | pins the cell with its column; several pinned columns line up by themselves |
| `--orbit-table-sticky-bg` | `CSS colour` | opaque background of pinned cells; set it on containerClassName when a plain table sits on another surface |
| `TableEmpty colSpan` | `number` | a full-width row for empty and loading states |
