import * as React from "react";
import {
  getPageRange,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationSummary,
} from "@registry/pagination";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

function Demo() {
  const [page, setPage] = React.useState(5);
  const pageCount = 20;
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <Pagination>
        <PaginationContent pageCount={pageCount}>
          <PaginationItem>
            <PaginationPrevious disabled={page === 1} onClick={() => setPage(page - 1)} />
          </PaginationItem>
          {getPageRange({ page, pageCount }).map((p, i) =>
            p === "ellipsis" ? (
              <PaginationItem key={`e${i}`}>
                <PaginationEllipsis />
              </PaginationItem>
            ) : (
              <PaginationItem key={p}>
                <PaginationLink isActive={p === page} onClick={() => setPage(p)}>
                  {p}
                </PaginationLink>
              </PaginationItem>
            )
          )}
          <PaginationItem>
            <PaginationNext disabled={page === pageCount} onClick={() => setPage(page + 1)} />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
      <PaginationSummary>
        Page {page} of {pageCount}
      </PaginationSummary>
    </div>
  );
}

export default function PaginationPage() {
  return (
    <DocPage
      usage={{ use: ["Paging through long lists", "A compact previous / 2 / 8 / next on phones"], avoid: ["Endless feeds: load more on scroll", "A few items: show them all"] }}
      accessibility={["It is a nav landmark with a label; the current page has aria-current.", "Previous and next are 44px buttons on phones.", "Disabled buttons are announced as unavailable."]}
      title="Pagination"
      description="Composable page links with 44px tap targets on phones. Buttons by default, or links with the render prop."
    >
      <DocSection
        title="Default"
        description={
          <>With <code>pageCount</code> on <code>PaginationContent</code>, phones (below 768px) show previous, "5 / 20" and next; the page numbers appear from 768px up.</>
        }
      >
        <ComponentPreview
          code={`<Pagination>
  <PaginationContent pageCount={pageCount}>
    <PaginationItem>
      <PaginationPrevious disabled={page === 1} onClick={() => setPage(page - 1)} />
    </PaginationItem>
    {getPageRange({ page, pageCount }).map((p, i) =>
      p === "ellipsis" ? (
        <PaginationItem key={\`e\${i}\`}><PaginationEllipsis /></PaginationItem>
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
<PaginationSummary>Page {page} of {pageCount}</PaginationSummary>`}
        >
          <Demo />
        </ComponentPreview>
      </DocSection>

      <DocSection title="As links">
        <CodeBlock>{`<PaginationLink render={<a href="?page=3" />} isActive>3</PaginationLink>`}</CodeBlock>
      </DocSection>

      <InstallSection name="pagination" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Pagination, PaginationContent, PaginationItem, PaginationLink, getPageRange } from "@/components/glass-orbit/pagination"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "Pagination shape", type: '"rounded" | "pill"', description: "corner shape of the page buttons" },
          { name: "PaginationContent pageCount", type: "number", description: "number of pages; phones then show previous, 5 / 20, next. Without it every number shows on phones too" },
          { name: "PaginationLink isActive / disabled", type: "boolean", description: "current page (aria-current) / turned off (aria-disabled)" },
          { name: "PaginationLink render", type: "ReactElement", description: "render as a link or your router's Link" },
          { name: "PaginationPrevious / Next label", type: "string", description: "text beside the arrow from 640px up, default Previous / Next" },
          { name: "getPageRange({ page, pageCount, siblings })", type: '(number | "ellipsis")[]', description: "pages to show, same length while you page" },
          { name: "PaginationSummary", type: "p", description: "a polite live region for \"Page 2 of 9\"" },
        ]}
      />
    </DocPage>
  );
}
