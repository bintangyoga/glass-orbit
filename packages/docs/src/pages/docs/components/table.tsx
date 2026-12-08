import * as React from "react";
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
          { name: "TableCell label", type: "string", description: "column name shown in front of the value when stacked" },
          { name: "TableEmpty colSpan", type: "number", description: "a full-width row for empty and loading states" },
        ]}
      />
    </DocPage>
  );
}
