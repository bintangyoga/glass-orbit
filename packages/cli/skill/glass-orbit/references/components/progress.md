# Progress

A progress bar and ring built from parts. With no children it draws the bar; with children you place the label, the value and the bar yourself. Built on Base UI Progress.

Docs: https://orbit.bintangyoga.dev/docs/components/progress

- Add: `npx glass-orbit add progress`
- Import from: `@/components/glass-orbit/progress` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`

Exports of `progress.tsx`:

- Components and helpers: `Progress`, `ProgressTrack`, `ProgressIndicator`, `ProgressLabel`, `ProgressValue`, `ProgressCircle`

## Default

```tsx
<Progress value={value} aria-label="Uploading report.pdf" />
```

## Label and value

```tsx
<Progress value={value}>
  <div className="flex justify-between">
    <ProgressLabel>Uploading report.pdf</ProgressLabel>
    <ProgressValue />
  </div>
  <ProgressTrack>
    <ProgressIndicator />
  </ProgressTrack>
</Progress>
```

## Sizes and tones

```tsx
<Progress size="sm" value={60} aria-label="Small" />
<Progress size="md" value={60} aria-label="Medium" />
<Progress size="lg" value={60} aria-label="Large" />
<Progress tone="success" value={100} aria-label="Done" />
<Progress tone="danger" value={40} aria-label="Failed" />
```

## Indeterminate

```tsx
<Progress value={null} aria-label="Preparing" />
```

## Ring

```tsx
<ProgressCircle value={value} diameter={64} thickness={6}>{value}%</ProgressCircle>
<ProgressCircle value={value} />
<ProgressCircle tone="success" value={100} diameter={24} thickness={3} />
<ProgressCircle />   {/* indeterminate */}
```

## Glass off

```tsx
<Progress glass={false} value={value} aria-label="Uploading" />
```

## Installation

```bash
npx glass-orbit add progress
```

## Usage

```tsx
import {
  Progress, ProgressTrack, ProgressIndicator, ProgressLabel, ProgressValue, ProgressCircle,
} from "@/components/glass-orbit/progress"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `value` | `number \| null` | 0 to 100 (or min to max); null is indeterminate |
| `min, max` | `number` | the range; default 0 and 100 |
| `size` | `"sm" \| "md" \| "lg"` | 4px, 6px (default) or 10px tall |
| `tone` | `"default" \| "success" \| "danger"` | colour of the indicator |
| `glass` | `boolean` | false gives a solid track |
| `format, locale, getAriaValueText` | `from Base UI` | how ProgressValue and aria-valuetext are written |
| `ProgressTrack, ProgressIndicator` | `parts` | the bar; Progress draws them when it has no children |
| `ProgressLabel, ProgressValue` | `parts` | the name (it labels the bar) and the formatted value |
| `ProgressCircle value` | `number \| null` | the ring; null spins |
| `ProgressCircle diameter, thickness` | `number` | px, default 40 and 4; children go in the middle |
