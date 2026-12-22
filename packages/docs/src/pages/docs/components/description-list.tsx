import { DescriptionDetails, DescriptionItem, DescriptionList, DescriptionTerm } from "@registry/description-list";
import { Badge } from "@registry/badge";
import { Button } from "@registry/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@registry/card";
import { Skeleton } from "@registry/skeleton";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function DescriptionListPage() {
  return (
    <DocPage
      usage={{
        use: ["The details of one thing: an order, a customer, an account", "Totals at the end of an order or invoice"],
        avoid: ["Many things with the same fields: use Table", "Values people edit in place: use Field"],
      }}
      accessibility={[
        "It is a real description list (dl, dt, dd), so screen readers read each label with its value.",
        'The copy button is named after its label ("Copy Order ID"). After a press "Copied" is announced for 2 seconds.',
        'An empty value shows a dash that is hidden from screen readers; they hear "Not set" instead.',
        "Links and the copy button have a 44px touch area on phones, without making the row taller.",
      ]}
      title="Description List"
      description="Labels with their values: the details of an order, a customer or an address, and totals. Copy buttons and empty values included."
    >
      <DocSection title="Rows in a card">
        <ComponentPreview
          code={`<Card>
  <CardHeader>
    <CardTitle>Order #1042</CardTitle>
    <CardDescription>Placed on 14 March 2026</CardDescription>
  </CardHeader>
  <DescriptionList>
    <DescriptionItem>
      <DescriptionTerm>Status</DescriptionTerm>
      <DescriptionDetails><Badge variant="success" dot>Paid</Badge></DescriptionDetails>
    </DescriptionItem>
    <DescriptionItem>
      <DescriptionTerm>Order ID</DescriptionTerm>
      <DescriptionDetails copyValue="ORD-8F2K-1042" />
    </DescriptionItem>
    <DescriptionItem>
      <DescriptionTerm>Customer</DescriptionTerm>
      <DescriptionDetails><a href="#rows-in-a-card">Maya Collins</a></DescriptionDetails>
    </DescriptionItem>
    <DescriptionItem>
      <DescriptionTerm>Delivery note</DescriptionTerm>
      <DescriptionDetails>
        Leave the parcel at the front desk. Call first if nobody is there, and please keep it out of the rain.
      </DescriptionDetails>
    </DescriptionItem>
    <DescriptionItem>
      <DescriptionTerm>Discount code</DescriptionTerm>
      <DescriptionDetails>{null}</DescriptionDetails>
    </DescriptionItem>
  </DescriptionList>
</Card>`}
        >
          <Card className="w-full">
            <CardHeader>
              <CardTitle>Order #1042</CardTitle>
              <CardDescription>Placed on 14 March 2026</CardDescription>
            </CardHeader>
            <DescriptionList>
              <DescriptionItem>
                <DescriptionTerm>Status</DescriptionTerm>
                <DescriptionDetails>
                  <Badge variant="success" dot>
                    Paid
                  </Badge>
                </DescriptionDetails>
              </DescriptionItem>
              <DescriptionItem>
                <DescriptionTerm>Order ID</DescriptionTerm>
                <DescriptionDetails copyValue="ORD-8F2K-1042" />
              </DescriptionItem>
              <DescriptionItem>
                <DescriptionTerm>Customer</DescriptionTerm>
                <DescriptionDetails>
                  <a href="#rows-in-a-card">Maya Collins</a>
                </DescriptionDetails>
              </DescriptionItem>
              <DescriptionItem>
                <DescriptionTerm>Delivery note</DescriptionTerm>
                <DescriptionDetails>
                  Leave the parcel at the front desk. Call first if nobody is there, and please keep it out of the rain.
                </DescriptionDetails>
              </DescriptionItem>
              <DescriptionItem>
                <DescriptionTerm>Discount code</DescriptionTerm>
                <DescriptionDetails>{null}</DescriptionDetails>
              </DescriptionItem>
            </DescriptionList>
          </Card>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          Below 768px each label sits above its value. Straight inside a <code>Card</code> the lines run from edge to edge;
          inside <code>CardContent</code>, or on the page, they are as wide as the list. The label column is 176px wide:
          change it with <code>--orbit-description-label</code> on the list.
        </p>
      </DocSection>

      <DocSection title="Two pairs side by side">
        <ComponentPreview
          code={`<Card>
  <CardHeader>
    <CardTitle>Shipping</CardTitle>
    <CardAction><Button variant="outline" size="sm">Edit</Button></CardAction>
  </CardHeader>
  <CardContent>
    <DescriptionList layout="grid">
      <DescriptionItem>
        <DescriptionTerm>Contact</DescriptionTerm>
        <DescriptionDetails>Maya Collins</DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Email</DescriptionTerm>
        <DescriptionDetails><a href="mailto:maya@example.com">maya@example.com</a></DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Phone</DescriptionTerm>
        <DescriptionDetails>+1 555 010 0142</DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Company</DescriptionTerm>
        <DescriptionDetails />
      </DescriptionItem>
      <DescriptionItem span="full">
        <DescriptionTerm>Address</DescriptionTerm>
        <DescriptionDetails>18 Harbour Lane, Apartment 4, Northfield 20417</DescriptionDetails>
      </DescriptionItem>
    </DescriptionList>
  </CardContent>
</Card>`}
        >
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Shipping</CardTitle>
              <CardAction>
                <Button variant="outline" size="sm">
                  Edit
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent>
              <DescriptionList layout="grid">
                <DescriptionItem>
                  <DescriptionTerm>Contact</DescriptionTerm>
                  <DescriptionDetails>Maya Collins</DescriptionDetails>
                </DescriptionItem>
                <DescriptionItem>
                  <DescriptionTerm>Email</DescriptionTerm>
                  <DescriptionDetails>
                    <a href="mailto:maya@example.com">maya@example.com</a>
                  </DescriptionDetails>
                </DescriptionItem>
                <DescriptionItem>
                  <DescriptionTerm>Phone</DescriptionTerm>
                  <DescriptionDetails>+1 555 010 0142</DescriptionDetails>
                </DescriptionItem>
                <DescriptionItem>
                  <DescriptionTerm>Company</DescriptionTerm>
                  <DescriptionDetails />
                </DescriptionItem>
                <DescriptionItem span="full">
                  <DescriptionTerm>Address</DescriptionTerm>
                  <DescriptionDetails>18 Harbour Lane, Apartment 4, Northfield 20417</DescriptionDetails>
                </DescriptionItem>
              </DescriptionList>
            </CardContent>
          </Card>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Totals">
        <ComponentPreview
          code={`<Card>
  <CardHeader>
    <CardTitle>Payment</CardTitle>
  </CardHeader>
  <DescriptionList align="end">
    <DescriptionItem>
      <DescriptionTerm>Subtotal</DescriptionTerm>
      <DescriptionDetails>$232.00</DescriptionDetails>
    </DescriptionItem>
    <DescriptionItem>
      <DescriptionTerm>Shipping</DescriptionTerm>
      <DescriptionDetails>$16.00</DescriptionDetails>
    </DescriptionItem>
    <DescriptionItem total>
      <DescriptionTerm>Total</DescriptionTerm>
      <DescriptionDetails>$248.00</DescriptionDetails>
    </DescriptionItem>
  </DescriptionList>
</Card>`}
        >
          <Card className="w-full max-w-xs">
            <CardHeader>
              <CardTitle>Payment</CardTitle>
            </CardHeader>
            <DescriptionList align="end">
              <DescriptionItem>
                <DescriptionTerm>Subtotal</DescriptionTerm>
                <DescriptionDetails>$232.00</DescriptionDetails>
              </DescriptionItem>
              <DescriptionItem>
                <DescriptionTerm>Shipping</DescriptionTerm>
                <DescriptionDetails>$16.00</DescriptionDetails>
              </DescriptionItem>
              <DescriptionItem total>
                <DescriptionTerm>Total</DescriptionTerm>
                <DescriptionDetails>$248.00</DescriptionDetails>
              </DescriptionItem>
            </DescriptionList>
          </Card>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          With <code>align="end"</code> label and value stay on one line on phones too.
        </p>
      </DocSection>

      <DocSection title="Long values and loading">
        <ComponentPreview
          code={`<DescriptionList>
  <DescriptionItem>
    <DescriptionTerm>Packing slip</DescriptionTerm>
    <DescriptionDetails copyValue="https://files.example.com/orders/2026/03/14/ORD-8F2K-1042/packing-slip-signed-by-the-front-desk.pdf" />
  </DescriptionItem>
  <DescriptionItem aria-busy="true">
    <DescriptionTerm>Courier</DescriptionTerm>
    <DescriptionDetails>
      <Skeleton className="my-[3px] h-3.5 w-44" />
      <span className="sr-only">Loading</span>
    </DescriptionDetails>
  </DescriptionItem>
</DescriptionList>`}
        >
          <DescriptionList>
            <DescriptionItem>
              <DescriptionTerm>Packing slip</DescriptionTerm>
              <DescriptionDetails copyValue="https://files.example.com/orders/2026/03/14/ORD-8F2K-1042/packing-slip-signed-by-the-front-desk.pdf" />
            </DescriptionItem>
            <DescriptionItem aria-busy="true">
              <DescriptionTerm>Courier</DescriptionTerm>
              <DescriptionDetails>
                <Skeleton className="my-[3px] h-3.5 w-44" />
                <span className="sr-only">Loading</span>
              </DescriptionDetails>
            </DescriptionItem>
          </DescriptionList>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          Long text and long addresses wrap, also inside a word. Nothing is cut off.
        </p>
      </DocSection>

      <DocSection title="Other languages">
        <CodeBlock>{`<DescriptionList
  emptyLabel="Belum diisi"
  labels={{ copy: "Salin", copied: "Tersalin", copyFailed: "Gagal menyalin" }}
>`}</CodeBlock>
      </DocSection>

      <InstallSection name="description-list" />

      <DocSection title="Usage">
        <CodeBlock>{`import { DescriptionList, DescriptionItem, DescriptionTerm, DescriptionDetails } from "@/components/glass-orbit/description-list"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "DescriptionList layout", type: '"rows" | "grid"', default: '"rows"', description: "From 768px up: labels in a column on the left, or two pairs side by side" },
          { name: "DescriptionList align", type: '"start" | "end"', default: '"start"', description: 'end is for totals: the value at the far end of the label\'s line. With layout="rows" only' },
          { name: "DescriptionList emptyLabel", type: "string", default: '"Not set"', description: "What screen readers hear for an empty value" },
          { name: "DescriptionList labels", type: "{ copy, copied, copyFailed }", description: "Words of the copy button" },
          { name: "DescriptionItem span", type: '"auto" | "full"', default: '"auto"', description: 'layout="grid": full takes the whole width from 768px up' },
          { name: "DescriptionItem total", type: "boolean", default: "false", description: 'align="end": bold, with a line above it' },
          { name: "DescriptionDetails copyValue", type: "string | null", description: "Adds a button that copies this text, and shows it when there are no children" },
          { name: "DescriptionDetails emptyLabel", type: "string", description: "Replaces the list's emptyLabel for this value" },
        ]}
      />
    </DocPage>
  );
}
