import * as React from "react";
import { Ellipsis } from "lucide-react";
import { Badge } from "@registry/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
  TableSortButton,
} from "@registry/table";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

type Status = "active" | "redeemed" | "expired";
const rows: { code: string; email: string; days: number; status: Status }[] = [
  { code: "AB12-CD34", email: "dina@example.com", days: 30, status: "active" },
  { code: "EF56-GH78", email: "raka@example.com", days: 90, status: "redeemed" },
  { code: "IJ90-KL12", email: "sari@example.com", days: 7, status: "expired" },
];
const badge: Record<Status, "success" | "info" | "neutral"> = {
  active: "success",
  redeemed: "info",
  expired: "neutral",
};

function CodesTable({ layout }: { layout: "scroll" | "stack" }) {
  const [sort, setSort] = React.useState<"asc" | "desc">("asc");
  const sorted = [...rows].sort((a, b) => (sort === "asc" ? a.days - b.days : b.days - a.days));
  return (
    <Table layout={layout} containerClassName="w-full">
      <TableHeader>
        <TableRow>
          <TableHead>Code</TableHead>
          <TableHead>Email</TableHead>
          <TableHead sort={sort}>
            <TableSortButton sort={sort} onClick={() => setSort(sort === "asc" ? "desc" : "asc")}>
              Days
            </TableSortButton>
          </TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.map((r) => (
          <TableRow key={r.code}>
            <TableCell label="Code" className="font-mono">{r.code}</TableCell>
            <TableCell label="Email">{r.email}</TableCell>
            <TableCell label="Days" className="tabular-nums">{r.days}</TableCell>
            <TableCell label="Status">
              <Badge variant={badge[r.status]} dot className="capitalize">{r.status}</Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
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
      title="Table"
      description="Plain, composable table parts on a glass card. On phones the table scrolls sideways, or each row stacks into a card."
    >
      <DocSection title="Stacked on phones">
        <ComponentPreview
          code={`<Table layout="stack">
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
</Table>`}
        >
          <CodesTable layout="stack" />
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
        <CodeBlock>{`import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/glass-orbit/table"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "Table layout", type: '"scroll" | "stack"', description: "phones only: scroll sideways (default) or stack rows into cards" },
          { name: "Table variant", type: '"glass" | "solid" | "plain"', description: "plain draws no card" },
          { name: "TableHead sort", type: '"asc" | "desc" | false', description: "sets aria-sort" },
          { name: "TableSortButton sort", type: '"asc" | "desc" | false', description: "label with a sort arrow; toggle in onClick" },
          { name: "TableHead sticky", type: '"left" | "right"', description: "pins the column to that edge while the table scrolls sideways; give its TableCells the same value" },
          { name: "TableCell label", type: "string", description: "column name shown in front of the value when stacked" },
          { name: "TableCell sticky", type: '"left" | "right"', description: "pins the cell with its column; several pinned columns line up by themselves" },
          { name: "--orbit-table-sticky-bg", type: "CSS colour", description: "opaque background of pinned cells; set it on containerClassName when a plain table sits on another surface" },
          { name: "TableEmpty colSpan", type: "number", description: "a full-width row for empty and loading states" },
        ]}
      />
    </DocPage>
  );
}
