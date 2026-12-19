# Badge

A small label for status, counts and tags.

Docs: https://orbit.bintangyoga.dev/docs/components/badge

- Add: `npx glass-orbit add badge`
- Import from: `@/components/glass-orbit/badge` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`, `class-variance-authority`

Exports of `badge.tsx`:

- Components and helpers: `Badge`, `badgeVariants`

## Variants

```tsx
<Badge>Default</Badge>
<Badge variant="secondary">Secondary</Badge>
<Badge variant="outline">Outline</Badge>
<Badge variant="destructive">Destructive</Badge>
<Badge variant="glass">Glass</Badge>
```

## Status

```tsx
<Badge variant="success" dot>Active</Badge>
<Badge variant="info" dot>Redeemed</Badge>
<Badge variant="warning" dot>Expiring</Badge>
<Badge variant="danger" dot>Expired</Badge>
<Badge variant="neutral" dot>Inactive</Badge>
```

## With an icon

```tsx
<Badge variant="glass"><Check /> Verified</Badge>
```

## Installation

```bash
npx glass-orbit add badge
```

## Usage

```tsx
import { Badge } from "@/components/glass-orbit/badge"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `shape` | `"pill" \| "rounded"` | default pill; rounded gives the corners --orbit-radius |
| `variant` | `"default" \| "secondary" \| "outline" \| "destructive" \| "glass" \| "success" \| "warning" \| "info" \| "danger" \| "neutral"` | status colors use --orbit-success, --orbit-warning and --orbit-info when set |
| `dot` | `boolean` | a small dot before the label, for statuses |
| `render` | `ReactElement \| function` | render as your own element, e.g. a link (Base UI render prop) |
| `asChild` | `boolean` | deprecated alias of render, still works |
