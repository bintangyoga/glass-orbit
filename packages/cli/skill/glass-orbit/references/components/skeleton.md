# Skeleton

Placeholders in the shape of content that is still loading, with a soft shine that sweeps across. Still when the device asks for reduced motion.

Docs: https://orbit.bintangyoga.dev/docs/components/skeleton

- Add: `npx glass-orbit add skeleton`
- Import from: `@/components/glass-orbit/skeleton` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `class-variance-authority`

Exports of `skeleton.tsx`:

- Components and helpers: `Skeleton`, `SkeletonText`, `skeletonVariants`

## Default

```tsx
<div className="flex items-center gap-3">
  <Skeleton className="size-10 rounded-full" />
  <div className="flex flex-1 flex-col gap-2">
    <Skeleton className="h-3.5 w-2/5 rounded-md" />
    <Skeleton className="h-3 w-3/4 rounded-md" />
  </div>
  <Skeleton className="h-6 w-14 rounded-full" />
</div>
```

## Text

```tsx
<SkeletonText lines={3} />
```

## While a list loads

Skeletons are hidden from screen readers. Mark the area with `aria-busy` and say what is loading in text people can hear, then swap in the real rows.

```tsx
<Card aria-busy={loading}>
  <CardContent>
    {loading ? (
      <>
        <span className="sr-only">Loading codes…</span>
        <CodeRowSkeleton />
        <CodeRowSkeleton />
        <CodeRowSkeleton />
      </>
    ) : (
      codes.map((code) => <CodeRow key={code.id} code={code} />)
    )}
  </CardContent>
</Card>
```

## Animation

```tsx
<Skeleton animation="shimmer" />  // default
<Skeleton animation="pulse" />
<Skeleton animation="none" />
```

Tune it with `--orbit-duration-skeleton` (default 1.6s) and `--orbit-skeleton-shine` (the shine colour). With reduced motion all of them stay still.

## Glass off

```tsx
<Skeleton glass={false} className="h-12" />
```

## Installation

```bash
npx glass-orbit add skeleton
```

## Usage

```tsx
import { Skeleton, SkeletonText } from "@/components/glass-orbit/skeleton"
```

`glass-orbit add skeleton` also adds the shimmer keyframes to your global CSS, once.

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `className` | `string` | size and shape, e.g. size-10 rounded-full |
| `animation` | `"shimmer" \| "pulse" \| "none"` | default shimmer |
| `glass` | `boolean` | default true; false gives a solid fill |
| `SkeletonText lines` | `number` | default 3; the last line is shorter |
| `SkeletonText lastLineWidth` | `string` | default "60%" |
| `SkeletonText lineClassName` | `string` | classes for each line (12px tall by default) |
