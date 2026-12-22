import { CircleX, Copy, Ellipsis, Plus, Printer } from "lucide-react";
import { PageHeader, PageHeaderActions, PageHeaderContent, PageHeaderDescription, PageHeaderTitle } from "@registry/page-header";
import { Badge } from "@registry/badge";
import { Breadcrumb, BreadcrumbItem } from "@registry/breadcrumb";
import { Button } from "@registry/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@registry/dropdown-menu";
import { Skeleton } from "@registry/skeleton";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function PageHeaderPage() {
  return (
    <DocPage
      usage={{
        use: ["The top of a page in a dashboard: title, status and main actions", "The first thing in AppShellMain"],
        avoid: ["The bar that stays at the top of the app: use AppShellHeader", "The title of a card or a dialog: use CardTitle or DialogTitle"],
      }}
      accessibility={[
        "The title is an h1. Use render for another level; a page should have one h1.",
        'The badge sits next to the heading, not inside it, so the heading is read as "Order #1042".',
        "Tab goes to the breadcrumb first, then to the actions.",
      ]}
      title="Page Header"
      description="The top of a page: a breadcrumb, the title with its status, a line of text and the page's actions. Actions go under the text on phones and to the right from 768px up."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<PageHeader>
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
</PageHeader>`}
        >
          <PageHeader>
            <Breadcrumb>
              <BreadcrumbItem href="#default">Home</BreadcrumbItem>
              <BreadcrumbItem href="#default">Orders</BreadcrumbItem>
              <BreadcrumbItem>Order #1042</BreadcrumbItem>
            </Breadcrumb>
            <PageHeaderContent>
              <PageHeaderTitle
                render={<h3 />}
                badge={
                  <Badge variant="success" dot>
                    Paid
                  </Badge>
                }
              >
                Order #1042
              </PageHeaderTitle>
              <PageHeaderDescription>Placed on 14 March 2026 by Maya Collins</PageHeaderDescription>
            </PageHeaderContent>
            <PageHeaderActions>
              <Button variant="outline" className="hidden md:inline-flex">
                <Printer /> Print
              </Button>
              <Button>Fulfil order</Button>
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="outline" size="icon" aria-label="More actions" />}>
                  <Ellipsis />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" title="More actions">
                  <DropdownMenuItem className="md:hidden">
                    <Printer /> Print
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Copy /> Duplicate
                  </DropdownMenuItem>
                  <DropdownMenuItem variant="destructive">
                    <CircleX /> Cancel order
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </PageHeaderActions>
          </PageHeader>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          On phones show two buttons at most. Hide the others with <code>hidden md:inline-flex</code> and repeat them in the
          menu, which opens there as an action sheet. This page has its own h1, so the example renders an h3.
        </p>
      </DocSection>

      <DocSection title="Two buttons">
        <ComponentPreview
          code={`<PageHeader>
  <PageHeaderContent>
    <PageHeaderTitle render={<h3 />}>Products</PageHeaderTitle>
    <PageHeaderDescription>128 products, 6 of them low on stock</PageHeaderDescription>
  </PageHeaderContent>
  <PageHeaderActions>
    <Button variant="outline">Import</Button>
    <Button><Plus /> Add product</Button>
  </PageHeaderActions>
</PageHeader>`}
        >
          <PageHeader>
            <PageHeaderContent>
              <PageHeaderTitle render={<h3 />}>Products</PageHeaderTitle>
              <PageHeaderDescription>128 products, 6 of them low on stock</PageHeaderDescription>
            </PageHeaderContent>
            <PageHeaderActions>
              <Button variant="outline">Import</Button>
              <Button>
                <Plus /> Add product
              </Button>
            </PageHeaderActions>
          </PageHeader>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Long title">
        <ComponentPreview
          code={`<PageHeader>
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
</PageHeader>`}
        >
          <PageHeader>
            <PageHeaderContent>
              <PageHeaderTitle render={<h3 />} badge={<Badge variant="neutral">Draft</Badge>}>
                Quarterly stock count for the north warehouse and the harbour store
              </PageHeaderTitle>
              <PageHeaderDescription>
                A long description wraps under the title and never pushes the buttons off the page. They stay level with the
                title.
              </PageHeaderDescription>
            </PageHeaderContent>
            <PageHeaderActions>
              <Button>Start count</Button>
            </PageHeaderActions>
          </PageHeader>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Loading">
        <ComponentPreview
          code={`<PageHeader aria-busy="true">
  <PageHeaderContent>
    <span className="sr-only">Loading order</span>
    <Skeleton className="h-6 w-56" />
    <Skeleton className="mt-1 h-3 w-72 max-w-full rounded-md" />
  </PageHeaderContent>
</PageHeader>`}
        >
          <PageHeader aria-busy="true">
            <PageHeaderContent>
              <span className="sr-only">Loading order</span>
              <Skeleton className="h-6 w-56" />
              <Skeleton className="mt-1 h-3 w-72 max-w-full rounded-md" />
            </PageHeaderContent>
          </PageHeader>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="page-header" />

      <DocSection title="Usage">
        <CodeBlock>{`import {
  PageHeader, PageHeaderContent, PageHeaderTitle, PageHeaderDescription, PageHeaderActions,
} from "@/components/glass-orbit/page-header"`}</CodeBlock>
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          The breadcrumb is a component of its own: <code>npx glass-orbit add breadcrumb</code>.
        </p>
      </DocSection>

      <ApiReference
        props={[
          { name: "PageHeaderTitle badge", type: "ReactNode", description: "A status next to the title. It moves under a title that needs the whole line" },
          { name: "PageHeaderTitle render", type: "ReactElement", default: "<h1 />", description: "The heading level" },
          { name: "PageHeaderActions", type: "div", description: "The page's buttons. On phones buttons with words share the width; size=\"icon\" stays 44px" },
        ]}
      />
    </DocPage>
  );
}
