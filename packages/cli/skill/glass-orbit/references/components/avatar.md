# Avatar

A photo when there is one, then initials, then an icon, with a status mark and groups. Built on Base UI Avatar.

Docs: https://orbit.bintangyoga.dev/docs/components/avatar

- Add: `npx glass-orbit add avatar`
- Import from: `@/components/glass-orbit/avatar` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`, `class-variance-authority`, `lucide-react`

Exports of `avatar.tsx`:

- Components and helpers: `Avatar`, `AvatarImage`, `AvatarFallback`, `AvatarStatus`, `AvatarGroup`, `AvatarGroupCount`, `avatarInitials`, `avatarTint`, `avatarVariants`

## Default

```tsx
<Avatar name="Ada Park" src={url} />
<Avatar name="Noor Hadi" />
<Avatar />
<Avatar name="Harbour Goods" shape="rounded">
  <Store />
</Avatar>
```

The fallback shows until the photo has loaded, and when it fails.

## Sizes

```tsx
<Avatar size="xs" name="Noor Hadi" />
<Avatar size="sm" name="Ada Park" src={url} />
<Avatar size="md" name="Leo Marsh" />
<Avatar size="lg" shape="rounded"><Building2 /></Avatar>
<Avatar size="xl" name="Mina Sol" />
```

## Status

```tsx
<Avatar size="lg" name="Ada Park" src={url} status="online" />
<Avatar size="lg" name="Tara Osei" status="away" />
<Avatar size="lg" name="Ben Kato" status="busy" />
<Avatar size="lg" name="Mina Sol" status="offline" />
```

## Tints

```tsx
{["Ada Park", "Mina Sol", "Gil Reyes", "Leo Marsh", "Tara Osei", "Noor Hadi"].map((name) => (
  <Avatar key={name} name={name} />
))}
<Avatar name="Ben Kato" tone="neutral" />
```

The name picks one of six tints, so a person keeps their colour everywhere. Set tone to choose one yourself, or tone="neutral" for grey.

## Group

```tsx
<AvatarGroup max={4} aria-label="Team">
  {people.map((name) => <Avatar key={name} name={name} />)}
</AvatarGroup>

<Popover>
  <AvatarGroup max={3} size="sm" aria-label="Packers">
    {people.map((name) => <Avatar key={name} name={name} />)}
    <AvatarGroupCount render={<PopoverTrigger />} />
  </AvatarGroup>
  <PopoverContent>
    <PopoverTitle>Packers</PopoverTitle>
    <ul>{people.map((name) => <li key={name}>{name}</li>)}</ul>
  </PopoverContent>
</Popover>
```

Press the second count to see everyone. The ring between people has the page colour; set --orbit-avatar-ring on a card or another surface. AvatarGroup looks for AvatarGroupCount among its own children, so in a server component put a group with its own count in a client component.

## As a link

```tsx
<Avatar size="lg" name="Noor Hadi" render={<a href="#as-a-link" />} />
```

## From parts

```tsx
<Avatar size="lg">
  <AvatarImage src={url} alt="Ada Park" />
  <AvatarFallback>AP</AvatarFallback>
  <AvatarStatus status="away" />
</Avatar>
```

## Installation

```bash
npx glass-orbit add avatar
```

## Usage

```tsx
import {
  Avatar, AvatarImage, AvatarFallback, AvatarStatus, AvatarGroup, AvatarGroupCount,
} from "@/components/glass-orbit/avatar"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `name` | `string` | gives the initials, the tint and what screen readers hear |
| `src` | `string` | the photo |
| `alt` | `string` | read in place of name; "" next to a visible name |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "xl"` | 24, 32, 40 (default), 56 or 80px |
| `shape` | `"round" \| "rounded"` | round (default) for people, rounded for teams and stores |
| `tone` | `"auto" \| "blue" \| "teal" \| "green" \| "amber" \| "rose" \| "violet" \| "neutral"` | auto (default) picks a tint from the name; icons are neutral |
| `status, statusLabel` | `"online" \| "away" \| "busy" \| "offline", string` | the mark in the corner and its word for screen readers |
| `children` | `ReactNode` | an icon in place of the initials, or the parts |
| `render` | `ReactElement` | a link or a button; it gets hover, focus and disabled looks |
| `AvatarImage, AvatarFallback, AvatarStatus` | `parts` | place them straight inside Avatar. AvatarFallback takes delay in ms, AvatarStatus takes status and label |
| `AvatarGroup max, total, size` | `number, number, size` | people shown (default 4), the real number when you load only a few, and the size of all |
| `AvatarGroup moreLabel` | `(count: number) => string` | what the count says to screen readers; default “4 more people” |
| `AvatarGroupCount` | `part` | the count; pass yours last to give it render or other children |
| `--orbit-avatar-ring` | `CSS variable` | colour of the ring around group members and status marks; default the page colour |
| `--orbit-avatar-blue, -teal, -green, -amber, -rose, -violet` | `CSS variables` | the six tint colours |
