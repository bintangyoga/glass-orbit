# List

Rows with a picture or icon, a title, a line of text and something at the end. Each row can be a link, a button or plain, with its own actions beside it.

Docs: https://orbit.bintangyoga.dev/docs/components/list

- Add: `npx glass-orbit add list`
- Import from: `@/components/glass-orbit/list` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`, `class-variance-authority`, `lucide-react`

Exports of `list.tsx`:

- Components and helpers: `List`, `ListGroup`, `ListLabel`, `Item`, `ItemMedia`, `ItemContent`, `ItemTitle`, `ItemDescription`, `ItemMeta`, `ItemActions`, `listVariants`, `itemMediaVariants`

## Links

```tsx
<ListGroup>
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
</ListGroup>
```

On phones `ItemMeta` stacks its children; from 768px up they run in one line with the first child last. For your router's link write `render={<Link to="/orders/1042" />}`. A row that is a link or a button needs an `ItemTitle`, since that is what holds it.

## With actions

```tsx
<ListGroup>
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
```

`ItemActions` also works in a row that is a link: its buttons sit above the link as targets of their own. Put every control of the row there.

## Pick one

```tsx
<ListGroup>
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
</ListGroup>
```

## Plain, in a card

```tsx
<Card>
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
</Card>
```

Straight inside a `Card` the lines run to the card's edges. On the page, `plain` has no side padding.

## Loading, without glass

```tsx
<List glass={false} aria-label="Orders" aria-busy="true">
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
```

## Heading levels

`ListLabel` is an h3 and `ItemTitle` a div. Pass `render` for the level that fits your page:

```tsx
<ListLabel render={<h2 />}>Recent orders</ListLabel>
<ItemTitle render={<h3 />}>Ceramic mug set</ItemTitle>
```

## Installation

```bash
npx glass-orbit add list
```

## Usage

```tsx
import {
  List, ListGroup, ListLabel,
  Item, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemMeta, ItemActions,
} from "@/components/glass-orbit/list"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `List variant` | `"glass" \| "solid" \| "plain"` | plain has no surface, for use in a Card or on the page |
| `List glass` | `boolean` | false is the same as variant="solid" |
| `ListLabel action` | `ReactNode` | Something at the end of the line, outside the heading |
| `ListLabel render` | `ReactElement` | The heading level |
| `Item render` | `ReactElement` | The link the row opens: an a, or your router's Link |
| `Item onClick` | `(event) => void` | Without render it makes the row a button |
| `Item selected` | `boolean` | Tint and check. true or false sets aria-pressed on a button |
| `Item disabled` | `boolean` | Faded and out of the tab order |
| `Item chevron` | `boolean` | The arrow at the end. Links have it unless you pass false; a selected row shows its check instead |
| `Item selectedLabel` | `string` | Read out for a selected row that is neither link nor button |
| `ItemMedia variant` | `"icon" \| "image" \| "avatar"` | A 36px square, a 44px picture or a 40px circle. Icons and initials are hidden from screen readers |
| `ItemTitle render` | `ReactElement` | A heading, when each row needs one |
