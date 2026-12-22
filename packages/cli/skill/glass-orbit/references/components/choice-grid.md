# Choice Grid

Pick one option from cards with an icon, a title and a short example. Two columns on phones, three from 768px. Built on Base UI Radio Group.

Docs: https://orbit.bintangyoga.dev/docs/components/choice-grid

- Add: `npx glass-orbit add choice-grid`
- Import from: `@/components/glass-orbit/choice-grid` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`, `lucide-react`

Exports of `choice-grid.tsx`:

- Components and helpers: `ChoiceGrid`, `ChoiceGridItem`

## Default

```tsx
<ChoiceGrid label="What is it for?" value={value} onValueChange={setValue}>
  <ChoiceGridItem value="software" icon={<Laptop />} description="e.g. Canva, Google Workspace">
    Software
  </ChoiceGridItem>
  <ChoiceGridItem value="ads" icon={<Megaphone />} description="e.g. Instagram ads, printed flyers">
    Ads
  </ChoiceGridItem>
  …
</ChoiceGrid>
```

Make the window narrower than 768px: the grid goes to two columns. Use the arrow keys to move the choice.

## In a Field

```tsx
<Field invalid>
  <FieldLabel>What is it for?</FieldLabel>
  <ChoiceGrid>
    <ChoiceGridItem value="software" icon={<Laptop />} description="e.g. Canva, Google Workspace">
      Software
    </ChoiceGridItem>
    …
  </ChoiceGrid>
  <FieldError>Choose one.</FieldError>
</Field>
```

## Invalid and disabled

```tsx
<ChoiceGrid label="What is it for?" invalid value={value} onValueChange={setValue}>…</ChoiceGrid>
<ChoiceGrid label="What is it for?" disabled defaultValue="ads">…</ChoiceGrid>
```

## Glass off

```tsx
<ChoiceGrid glass={false} …>…</ChoiceGrid>
```

## Installation

```bash
npx glass-orbit add choice-grid
```

## Usage

```tsx
import { ChoiceGrid, ChoiceGridItem } from "@/components/glass-orbit/choice-grid"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `label` | `string` | name for screen readers when there is no visible legend |
| `value / defaultValue` | `string` | the chosen option |
| `onValueChange` | `(value) => void` | called with the new value |
| `columns` | `2 \| 3 \| 4` | columns from 768px up; phones always get two; default 3 |
| `invalid` | `boolean` | red border on the cards and aria-invalid on the group |
| `glass` | `boolean` | false gives opaque cards |
| `name, disabled, readOnly, required` | `from Base UI` | work as on Radio Group |
| `ChoiceGridItem value` | `string` | the value this card stands for |
| `ChoiceGridItem icon` | `ReactNode` | small icon before the title |
| `ChoiceGridItem description` | `ReactNode` | a short example under the title, cut after two lines |
