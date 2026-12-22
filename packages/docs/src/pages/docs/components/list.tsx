import { useState } from "react";
import { Bell, Coffee, Ellipsis, Lamp, Shirt, Store, Undo2, Warehouse } from "lucide-react";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemMeta,
  ItemTitle,
  List,
  ListGroup,
  ListLabel,
} from "@registry/list";
import { Badge } from "@registry/badge";
import { Button } from "@registry/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@registry/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@registry/dropdown-menu";
import { Skeleton } from "@registry/skeleton";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const ORDERS = [
  { id: 1042, icon: <Coffee />, title: "Ceramic mug set", items: "2 items", total: "$48.00", status: "Paid", tone: "success" },
  { id: 1041, icon: <Shirt />, title: "Linen shirt, sand", items: "1 item", total: "$64.00", status: "Packing", tone: "info" },
  { id: 1040, icon: <Lamp />, title: "Desk lamp with a dimmer and a long cable", items: "1 item", total: "$136.00", status: "Unpaid", tone: "warning" },
] as const;

const TEAM = [
  { initials: "MC", name: "Maya Collins", role: "Owner" },
  { initials: "TP", name: "Theo Park", role: "Can edit" },
  { initials: "ID", name: "Ines Duarte", role: "Can view" },
];

const PLACES = [
  { id: "north", icon: <Warehouse />, name: "North warehouse", note: "Same-day pickup" },
  { id: "harbour", icon: <Store />, name: "Harbour store", note: "Open until 20:00" },
  { id: "returns", icon: <Undo2 />, name: "Returns desk", note: "Closed on Sunday" },
];

export default function ListPage() {
  const [place, setPlace] = useState("north");

  return (
    <DocPage
      usage={{
        use: ["Things to open one by one: orders, messages, settings", "People or places with one or two actions each"],
        avoid: ["Comparing many fields: use Table", "Labels with values of one thing: use Description List", "A choice in a form: use Radio Group or Choice Grid"],
      }}
      accessibility={[
        "It is a list, named by its ListLabel when they share a ListGroup.",
        "The link or button of a row is its title, stretched over the row. Screen readers read it by the title, with the description as its hint.",
        "Tab goes row by row, then to that row's own actions. A button is never inside a link.",
        "selected shows a check as well as a tint. It sets aria-pressed on buttons and aria-current on links.",
        "Rows are at least 56px tall. The focus ring is drawn inside the row, so the card does not cut it.",
      ]}
      title="List"
      description="Rows with a picture or icon, a title, a line of text and something at the end. Each row can be a link, a button or plain, with its own actions beside it."
    >
      <DocSection title="Links">
        <ComponentPreview
          code={`<ListGroup>
  <ListLabel action={<a href="#links">View all</a>}>Recent orders</ListLabel>
  <List>
    {orders.map((order) => (
      <Item key={order.id} render={<a href="#links" />}>
        <ItemMedia variant="image">{order.icon}</ItemMedia>
        <ItemContent>
          <ItemTitle>{order.title}</ItemTitle>
          <ItemDescription>#{order.id} · {order.items}</ItemDescription>
        </ItemContent>
        <ItemMeta>
          {order.total}
          <Badge variant={order.tone}>{order.status}</Badge>
        </ItemMeta>
      </Item>
    ))}
  </List>
</ListGroup>`}
        >
          <ListGroup>
            <ListLabel action={<a href="#links">View all</a>}>Recent orders</ListLabel>
            <List>
              {ORDERS.map((order) => (
                <Item key={order.id} render={<a href="#links" />}>
                  <ItemMedia variant="image">{order.icon}</ItemMedia>
                  <ItemContent>
                    <ItemTitle>{order.title}</ItemTitle>
                    <ItemDescription>
                      #{order.id} · {order.items}
                    </ItemDescription>
                  </ItemContent>
                  <ItemMeta>
                    {order.total}
                    <Badge variant={order.tone}>{order.status}</Badge>
                  </ItemMeta>
                </Item>
              ))}
            </List>
          </ListGroup>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          On phones <code>ItemMeta</code> stacks its children; from 768px up they run in one line with the first child last.
          For your router's link write <code>{`render={<Link to="/orders/1042" />}`}</code>. A row that is a link or a button
          needs an <code>ItemTitle</code>, since that is what holds it.
        </p>
      </DocSection>

      <DocSection title="With actions">
        <ComponentPreview
          code={`<ListGroup>
  <ListLabel>Team</ListLabel>
  <List>
    {team.map((person) => (
      <Item key={person.name}>
        <ItemMedia variant="avatar">{person.initials}</ItemMedia>
        <ItemContent>
          <ItemTitle>{person.name}</ItemTitle>
          <ItemDescription>{person.role}</ItemDescription>
        </ItemContent>
        <ItemActions>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={\`Actions for \${person.name}\`} />}>
              <Ellipsis />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" title={person.name}>
              <DropdownMenuItem>Change role</DropdownMenuItem>
              <DropdownMenuItem variant="destructive">Remove</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </ItemActions>
      </Item>
    ))}
  </List>
</ListGroup>`}
        >
          <ListGroup className="max-w-sm">
            <ListLabel>Team</ListLabel>
            <List>
              {TEAM.map((person) => (
                <Item key={person.name}>
                  <ItemMedia variant="avatar">{person.initials}</ItemMedia>
                  <ItemContent>
                    <ItemTitle>{person.name}</ItemTitle>
                    <ItemDescription>{person.role}</ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <DropdownMenu>
                      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={`Actions for ${person.name}`} />}>
                        <Ellipsis />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" title={person.name}>
                        <DropdownMenuItem>Change role</DropdownMenuItem>
                        <DropdownMenuItem variant="destructive">Remove</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </ItemActions>
                </Item>
              ))}
            </List>
          </ListGroup>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          <code>ItemActions</code> also works in a row that is a link: its buttons sit above the link as targets of their own.
          Put every control of the row there.
        </p>
      </DocSection>

      <DocSection title="Pick one">
        <ComponentPreview
          code={`<ListGroup>
  <ListLabel>Ship from</ListLabel>
  <List>
    {places.map((p) => (
      <Item key={p.id} onClick={() => setPlace(p.id)} selected={p.id === place}>
        <ItemMedia>{p.icon}</ItemMedia>
        <ItemContent>
          <ItemTitle>{p.name}</ItemTitle>
          <ItemDescription>{p.note}</ItemDescription>
        </ItemContent>
      </Item>
    ))}
  </List>
</ListGroup>`}
        >
          <ListGroup className="max-w-sm">
            <ListLabel>Ship from</ListLabel>
            <List>
              {PLACES.map((p) => (
                <Item key={p.id} onClick={() => setPlace(p.id)} selected={p.id === place}>
                  <ItemMedia>{p.icon}</ItemMedia>
                  <ItemContent>
                    <ItemTitle>{p.name}</ItemTitle>
                    <ItemDescription>{p.note}</ItemDescription>
                  </ItemContent>
                </Item>
              ))}
            </List>
          </ListGroup>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Plain, in a card">
        <ComponentPreview
          code={`<Card>
  <CardHeader>
    <CardTitle>Settings</CardTitle>
    <CardDescription>For this store</CardDescription>
  </CardHeader>
  <List variant="plain" aria-label="Settings">
    <Item render={<a href="#plain-in-a-card" />}>
      <ItemMedia><Bell /></ItemMedia>
      <ItemContent>
        <ItemTitle>Notifications</ItemTitle>
      </ItemContent>
      <ItemMeta className="text-[var(--orbit-muted-foreground)]">On</ItemMeta>
    </Item>
    <Item render={<a href="#plain-in-a-card" />} disabled>
      <ItemMedia><Store /></ItemMedia>
      <ItemContent>
        <ItemTitle>Pickup points</ItemTitle>
        <ItemDescription>Not in your plan</ItemDescription>
      </ItemContent>
    </Item>
  </List>
</Card>`}
        >
          <Card className="w-full max-w-sm">
            <CardHeader>
              <CardTitle>Settings</CardTitle>
              <CardDescription>For this store</CardDescription>
            </CardHeader>
            <List variant="plain" aria-label="Settings">
              <Item render={<a href="#plain-in-a-card" />}>
                <ItemMedia>
                  <Bell />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>Notifications</ItemTitle>
                </ItemContent>
                <ItemMeta className="text-[var(--orbit-muted-foreground)]">On</ItemMeta>
              </Item>
              <Item render={<a href="#plain-in-a-card" />} disabled>
                <ItemMedia>
                  <Store />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>Pickup points</ItemTitle>
                  <ItemDescription>Not in your plan</ItemDescription>
                </ItemContent>
              </Item>
            </List>
          </Card>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          Straight inside a <code>Card</code> the lines run to the card's edges. On the page, <code>plain</code> has no side
          padding.
        </p>
      </DocSection>

      <DocSection title="Loading, without glass">
        <ComponentPreview
          code={`<List glass={false} aria-label="Orders" aria-busy="true">
  <Item>
    <Skeleton className="size-9" />
    <ItemContent>
      <span className="sr-only">Loading orders</span>
      <Skeleton className="h-3 w-40 rounded-md" />
      <Skeleton className="mt-2 h-2.5 w-24 rounded-md" />
    </ItemContent>
    <Skeleton className="h-3 w-12 rounded-md" />
  </Item>
</List>`}
        >
          <List glass={false} aria-label="Orders" aria-busy="true" className="max-w-sm">
            <Item>
              <Skeleton className="size-9" />
              <ItemContent>
                <span className="sr-only">Loading orders</span>
                <Skeleton className="h-3 w-40 rounded-md" />
                <Skeleton className="mt-2 h-2.5 w-24 rounded-md" />
              </ItemContent>
              <Skeleton className="h-3 w-12 rounded-md" />
            </Item>
          </List>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Heading levels">
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          <code>ListLabel</code> is an h3 and <code>ItemTitle</code> a div. Pass <code>render</code> for the level that fits
          your page:
        </p>
        <CodeBlock>{`<ListLabel render={<h2 />}>Recent orders</ListLabel>
<ItemTitle render={<h3 />}>Ceramic mug set</ItemTitle>`}</CodeBlock>
      </DocSection>

      <InstallSection name="list" />

      <DocSection title="Usage">
        <CodeBlock>{`import {
  List, ListGroup, ListLabel,
  Item, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemMeta, ItemActions,
} from "@/components/glass-orbit/list"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "List variant", type: '"glass" | "solid" | "plain"', default: '"glass"', description: "plain has no surface, for use in a Card or on the page" },
          { name: "List glass", type: "boolean", default: "true", description: 'false is the same as variant="solid"' },
          { name: "ListLabel action", type: "ReactNode", description: "Something at the end of the line, outside the heading" },
          { name: "ListLabel render", type: "ReactElement", default: "<h3 />", description: "The heading level" },
          { name: "Item render", type: "ReactElement", description: "The link the row opens: an a, or your router's Link" },
          { name: "Item onClick", type: "(event) => void", description: "Without render it makes the row a button" },
          { name: "Item selected", type: "boolean", description: "Tint and check. true or false sets aria-pressed on a button" },
          { name: "Item disabled", type: "boolean", default: "false", description: "Faded and out of the tab order" },
          { name: "Item chevron", type: "boolean", description: "The arrow at the end. Links have it unless you pass false; a selected row shows its check instead" },
          { name: "Item selectedLabel", type: "string", default: '"Selected"', description: "Read out for a selected row that is neither link nor button" },
          { name: "ItemMedia variant", type: '"icon" | "image" | "avatar"', default: '"icon"', description: "A 36px square, a 44px picture or a 40px circle. Icons and initials are hidden from screen readers" },
          { name: "ItemTitle render", type: "ReactElement", default: "<div />", description: "A heading, when each row needs one" },
        ]}
      />
    </DocPage>
  );
}
