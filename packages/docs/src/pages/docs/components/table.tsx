import * as React from "react";
import { Check, Copy, Ellipsis } from "lucide-react";
import { Badge } from "@registry/badge";
import { Checkbox } from "@registry/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableMobileToolbar,
  TableRow,
  TableSelectAll,
  TableSortButton,
  TableSortItem,
  TableSortMenu,
} from "@registry/table";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

type Status = "active" | "redeemed" | "expired";
const rows: { code: string; email: string; days: number; status: Status }[] = [
  { code: "AB12-CD34", email: "dina.pratiwi.wulandari@example.com", days: 30, status: "active" },
  { code: "EF56-GH78", email: "raka@example.com", days: 90, status: "redeemed" },
  { code: "IJ90-KL12", email: "sari@example.com", days: 7, status: "expired" },
];
const badge: Record<Status, "success" | "info" | "neutral"> = {
  active: "success",
  redeemed: "info",
  expired: "neutral",
};

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <button
      type="button"
      aria-label={copied ? `Copied ${value}` : `Copy ${value}`}
      onClick={() => {
        void navigator.clipboard?.writeText(value);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
      }}
      className="relative inline-flex size-8 shrink-0 align-middle after:absolute after:-inset-1.5 md:after:hidden items-center justify-center rounded-[calc(var(--orbit-radius)*0.75)] text-[var(--orbit-muted-foreground)] outline-none hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)] hover:text-[var(--orbit-foreground)] focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]"
    >
      {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
    </button>
  );
}

type SortColumn = "code" | "days";

function CodesTable({ layout, selectable = false }: { layout: "scroll" | "stack" | "collapse"; selectable?: boolean }) {
  const [sort, setSort] = React.useState<{ column: SortColumn; order: "asc" | "desc" }>({ column: "days", order: "asc" });
  const sortOf = (column: SortColumn) => sort.column === column && sort.order;
  const toggleSort = (column: SortColumn) =>
    setSort({ column, order: sortOf(column) === "asc" ? "desc" : "asc" });
  const sorted = [...rows].sort((a, b) => {
    const order = sort.column === "days" ? a.days - b.days : a.code.localeCompare(b.code);
    return sort.order === "asc" ? order : -order;
  });

  const [selected, setSelected] = React.useState<string[]>([]);
  const selectAll = {
    checked: selected.length === rows.length,
    indeterminate: selected.length > 0 && selected.length < rows.length,
    onCheckedChange: (on: boolean) => setSelected(on ? rows.map((r) => r.code) : []),
  };

  return (
    <div className="w-full">
      {layout !== "scroll" && (
        <TableMobileToolbar>
          {selectable && (
            <TableSelectAll>
              <Checkbox {...selectAll} />
              Select all
            </TableSelectAll>
          )}
          <TableSortMenu>
            <TableSortItem sort={sortOf("code")} onClick={() => toggleSort("code")}>Code</TableSortItem>
            <TableSortItem sort={sortOf("days")} onClick={() => toggleSort("days")}>Days</TableSortItem>
          </TableSortMenu>
        </TableMobileToolbar>
      )}
      <Table layout={layout} summaryColumns={[0, 3]}>
        <TableHeader>
          <TableRow>
            {selectable && (
              <TableHead>
                <Checkbox {...selectAll} aria-label="Select all" className="align-middle" />
              </TableHead>
            )}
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
          {sorted.map((r) => (
            <TableRow key={r.code} data-state={selected.includes(r.code) ? "selected" : undefined}>
              {selectable && (
                <TableCell label="Select">
                  <label className="flex items-center justify-end max-md:-my-2 max-md:size-11">
                    <Checkbox
                      aria-label={`Select ${r.code}`}
                      checked={selected.includes(r.code)}
                      onCheckedChange={(on) =>
                        setSelected((list) => (on ? [...list, r.code] : list.filter((c) => c !== r.code)))
                      }
                    />
                  </label>
                </TableCell>
              )}
              <TableCell label="Code" className="whitespace-nowrap">
                <span className="font-mono">{r.code}</span>
                <CopyButton value={r.code} />
              </TableCell>
              <TableCell label="Email">{r.email}</TableCell>
              <TableCell label="Days" className="tabular-nums">{r.days}</TableCell>
              <TableCell label="Status">
                <Badge variant={badge[r.status]} dot className="capitalize">{r.status}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

const wideRows = [
  { code: "AB12-CD34", email: "dina.pratiwi@example.com", days: 30, expires: "7 Jan 2027", created: "8 Dec 2026", status: "active" as Status },
  { code: "EF56-GH78", email: "raka.saputra@example.com", days: 90, expires: "8 Mar 2027", created: "8 Dec 2026", status: "redeemed" as Status },
  { code: "IJ90-KL12", email: "sari.wulandari@example.com", days: 7, expires: "1 Dec 2026", created: "24 Nov 2026", status: "expired" as Status },
  { code: "MN34-OP56", email: "bayu.nugroho@example.com", days: 30, expires: "5 Jan 2027", created: "6 Dec 2026", status: "active" as Status },
];

function StickyTable({ variant }: { variant?: "glass" | "solid" }) {
  const [selected, setSelected] = React.useState<string[]>(["EF56-GH78"]);
  const toggle = (code: string) =>
    setSelected((s) => (s.includes(code) ? s.filter((c) => c !== code) : [...s, code]));
  return (
    <Table variant={variant} containerClassName="w-full" className="min-w-[880px]">
      <TableHeader>
        <TableRow>
          <TableHead sticky="left" className="w-10">
            <input
              type="checkbox"
              aria-label="Select all"
              className="size-4 align-middle accent-[var(--orbit-primary)]"
              checked={selected.length === wideRows.length}
              onChange={(e) => setSelected(e.target.checked ? wideRows.map((r) => r.code) : [])}
            />
          </TableHead>
          <TableHead sticky="left">Code</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Duration</TableHead>
          <TableHead>Expires</TableHead>
          <TableHead>Created</TableHead>
          <TableHead>Status</TableHead>
          <TableHead sticky="right" className="w-14">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {wideRows.map((r) => (
          <TableRow key={r.code} data-state={selected.includes(r.code) ? "selected" : undefined}>
            <TableCell sticky="left" className="w-10">
              <input
                type="checkbox"
                aria-label={`Select ${r.code}`}
                className="size-4 align-middle accent-[var(--orbit-primary)]"
                checked={selected.includes(r.code)}
                onChange={() => toggle(r.code)}
              />
            </TableCell>
            <TableCell sticky="left" className="whitespace-nowrap font-mono">{r.code}</TableCell>
            <TableCell className="whitespace-nowrap">{r.email}</TableCell>
            <TableCell className="whitespace-nowrap tabular-nums">{r.days} days</TableCell>
            <TableCell className="whitespace-nowrap">{r.expires}</TableCell>
            <TableCell className="whitespace-nowrap text-[var(--orbit-muted-foreground)]">{r.created}</TableCell>
            <TableCell>
              <Badge variant={badge[r.status]} dot className="capitalize">{r.status}</Badge>
            </TableCell>
            <TableCell sticky="right" className="w-14 text-right">
              <button
                type="button"
                aria-label={`Actions for ${r.code}`}
                className="inline-flex size-9 items-center justify-center rounded-[calc(var(--orbit-radius)*0.75)] text-[var(--orbit-muted-foreground)] outline-none hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)] hover:text-[var(--orbit-foreground)] focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]"
              >
                <Ellipsis className="size-4" aria-hidden />
              </button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default function TablePage() {
  return (
    <DocPage
      usage={{ use: ["Rows of data with several columns", "Lists that fold into cards on phones"], avoid: ["A handful of key-value pairs: use a description list", "Layout: use CSS grid or flex"] }}
      accessibility={["Real table elements: headers use scope and rows keep their reading order.", "On phones each row is a card with labelled cells, so values keep their meaning.", "Sortable headers are buttons that announce the sort direction.", "While the table is wider than its card, the card takes keyboard focus so the arrow keys can scroll it, and is named after the table."]}
      title="Table"
      description="Plain, composable table parts on a glass card. On phones each row folds into a short item that opens on tap, stacks into a card, or the table scrolls sideways."
    >
      <DocSection title="Collapsible rows on phones">
        <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
          On a screen under 768px wide each row is one line: its summary columns side by side and a
          chevron. Tap the row or the chevron to open the other cells under it, one line each with its{" "}
          <code>label</code>. Pick the summary with <code>summaryColumns</code> (0-based, default the
          first column), or put <code>summary</code> on a cell. A value too long for its line stays on
          that line and scrolls sideways inside its cell, so the list never runs down the page. Buttons
          and links inside a row keep working and don&apos;t open it. From 768px up it is a normal table.
        </p>
        <ComponentPreview
          code={`<TableMobileToolbar>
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
</Table>`}
        >
          <CodesTable layout="collapse" />
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          A row can be controlled with <code>open</code> and <code>onOpenChange</code> on{" "}
          <code>TableRow</code>, for example to open every row at once. Name the chevron in your
          language with <code>detailsLabels</code>:
        </p>
        <CodeBlock>{`<Table layout="collapse" detailsLabels={{ expand: "Lihat detail", collapse: "Tutup detail" }}>`}</CodeBlock>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          <code>cellOverflow</code> picks what a long value does on phones: <code>"scroll"</code>{" "}
          (default for collapse) scrolls it sideways, <code>"truncate"</code> cuts it with an ellipsis,
          and <code>"wrap"</code> (default for stack) runs it onto more lines.
        </p>
        <CodeBlock>{`<Table layout="collapse" cellOverflow="truncate">`}</CodeBlock>
      </DocSection>

      <DocSection title="Stacked on phones">
        <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
          Stacked and collapsible rows have no header row on phones, so sorting and select-all go in a{" "}
          <code>TableMobileToolbar</code> above the table. It shows below 768px only. A{" "}
          <code>TableSortItem</code> takes the same <code>sort</code> and <code>onClick</code> as the
          column&apos;s <code>TableSortButton</code>, and <code>TableSelectAll</code> is a 44px label for
          your own checkbox.
        </p>
        <ComponentPreview
          code={`<TableMobileToolbar>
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
</Table>`}
        >
          <CodesTable layout="stack" selectable />
        </ComponentPreview>
      </DocSection>

      <DocSection title="Scrolls on phones">
        <ComponentPreview code={`<Table>…</Table>`}>
          <CodesTable layout="scroll" />
        </ComponentPreview>
      </DocSection>

      <DocSection title="Sticky columns">
        <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
          Scroll the table sideways: the checkbox and Code stay on the left, the actions on the right.
          Put the same <code>sticky</code> value on the column&apos;s <code>TableHead</code> and on its{" "}
          <code>TableCell</code> in every row. Several pinned columns line up by themselves, and the inner
          edge gets a soft shadow only while columns slide underneath.
        </p>
        <ComponentPreview
          code={`<Table className="min-w-[880px]">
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
</Table>`}
        >
          <StickyTable />
        </ComponentPreview>
      </DocSection>

      <DocSection title="Sticky columns, glass off">
        <ComponentPreview code={`<Table variant="solid" className="min-w-[880px]">…</Table>`}>
          <StickyTable variant="solid" />
        </ComponentPreview>
      </DocSection>

      <DocSection title="Empty">
        <ComponentPreview
          code={`<TableBody>
  <TableEmpty colSpan={4}>No codes match your search.</TableEmpty>
</TableBody>`}
        >
          <Table containerClassName="w-full">
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Email</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableEmpty colSpan={2}>No codes match your search.</TableEmpty>
            </TableBody>
          </Table>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="table" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/glass-orbit/table"

// Sorting and select-all
import { TableSortButton, TableMobileToolbar, TableSelectAll, TableSortMenu, TableSortItem } from "@/components/glass-orbit/table"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "Table layout", type: '"scroll" | "stack" | "collapse"', description: "phones only: scroll sideways (default), stack rows into cards, or fold rows into items that open on tap" },
          { name: "Table summaryColumns", type: "number[]", description: "collapse: 0-based columns that stay visible while a row is closed; default [0]" },
          { name: "Table cellOverflow", type: '"scroll" | "truncate" | "wrap"', description: 'stack and collapse, phones: a long value scrolls sideways on its line, is cut with an ellipsis, or wraps; default "scroll" for collapse and "wrap" for stack' },
          { name: "Table detailsLabels", type: "{ expand?: string; collapse?: string }", description: 'collapse: names of the chevron button; default "Show details" and "Hide details"' },
          { name: "TableRow open / defaultOpen / onOpenChange", type: "boolean / boolean / (open) => void", description: "collapse: control whether a row's details are open on phones" },
          { name: "TableCell summary", type: "boolean", description: "collapse: keep this cell in the summary (true) or move it into the details (false); wins over summaryColumns" },
          { name: "Table scrollLabel", type: "string", description: 'name of the card while it scrolls sideways, when the table has no aria-label, aria-labelledby or caption; default "Table"' },
          { name: "Table variant", type: '"glass" | "solid" | "plain"', description: "plain draws no card" },
          { name: "TableHead sort", type: '"asc" | "desc" | false', description: "sets aria-sort" },
          { name: "TableSortButton sort", type: '"asc" | "desc" | false', description: "label with a sort arrow; toggle in onClick" },
          { name: "TableMobileToolbar", type: "div", description: "bar above a stacked or collapsible table for sorting and select-all; shows below 768px only" },
          { name: "TableSelectAll", type: "label", description: "44px label for your select-all checkbox and its words" },
          { name: "TableSortMenu label / cancelLabel / sortLabels", type: "string / string / { asc: string; desc: string }", description: 'button with the sorted column that opens a sheet of TableSortItems; default "Sort", "Cancel" and "ascending" / "descending" (read to screen readers)' },
          { name: "TableSortItem sort / onClick", type: '"asc" | "desc" | false / () => void', description: "a column in the sheet; pass what its TableSortButton gets" },
          { name: "TableHead sticky", type: '"left" | "right"', description: "pins the column to that edge while the table scrolls sideways; give its TableCells the same value" },
          { name: "TableCell label", type: "string", description: "column name shown in front of the value when stacked or in a row's details" },
          { name: "TableCell sticky", type: '"left" | "right"', description: "pins the cell with its column; several pinned columns line up by themselves" },
          { name: "--orbit-table-sticky-bg", type: "CSS colour", description: "opaque background of pinned cells; set it on containerClassName when a plain table sits on another surface" },
          { name: "TableEmpty colSpan", type: "number", description: "a full-width row for empty and loading states" },
        ]}
      />
    </DocPage>
  );
}
