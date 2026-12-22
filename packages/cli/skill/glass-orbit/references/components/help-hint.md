# Help Hint

A small ? next to a label. Tap or click it for one or two sentences. Built on Popover, not Tooltip, so it works on a phone too.

Docs: https://orbit.bintangyoga.dev/docs/components/help-hint

- Add: `npx glass-orbit add help-hint`
- Import from: `@/components/glass-orbit/help-hint` (use the project's own components alias)
- Brings along: `utils`, `popover`
- npm packages: `lucide-react`

Exports of `help-hint.tsx`:

- Components and helpers: `HelpHint`, `HelpHintTrigger`, `HelpHintContent`

## In a field

Put it next to the label, not inside it: inside, a tap would focus the input. `FieldLabelRow` with `justify-start gap-1.5` keeps the two together.

```tsx
<Field>
  <FieldLabelRow className="justify-start gap-1.5">
    <FieldLabel>Lead time</FieldLabel>
    <HelpHint label="Lead time">
      Days between placing an order with your supplier and the goods reaching your shelf.
    </HelpHint>
  </FieldLabelRow>
  <Input inputMode="numeric" defaultValue="5" />
  <FieldDescription>From order to arrival.</FieldDescription>
</Field>
```

## In a stat card

Put it in the label, right after the last word with no space between. It brings its own gap, and stays with that word when the label wraps.

```tsx
<StatCard
  label={
    <>
      Repeat rate
      <HelpHint label="Repeat rate">Buyers who ordered again within 60 days of their first order.</HelpHint>
    </>
  }
  value="31.4%"
  change={2.1}
  changeLabel="vs last month"
  icon={<Repeat2 />}
/>
```

## With a title and a link

A link of its own after a paragraph is underlined on hover. A link inside a sentence is always underlined.

```tsx
<HelpHint label="Repeat rate" title="Repeat rate">
  <p>Buyers who ordered again within 60 days of their first order.</p>
  <a href="/docs/components/stat-card">How we count it</a>
</HelpHint>
```

## Longer help

The panel stays small on phones too. `layout="responsive"` opens a bottom sheet there, titled with `label` unless you pass a `title`, and the panel from 768px up.

```tsx
<HelpHint label="Lead time" layout="responsive">
  <p>Days between placing an order with your supplier and the goods reaching your shelf.</p>
  <p>We add it to the reorder level, so you get the reminder early enough.</p>
</HelpHint>
```

## Your own trigger

`HelpHint` is a `Popover` with `HelpHintTrigger` and `HelpHintContent`. Use the parts to change one of them, here a text button in place of the?. `modal={false}` keeps the page scrollable behind the small panel on phones.

```tsx
<Popover modal={false}>
  <PopoverTrigger render={<Button variant="link" size="sm" />}>What are these fees?</PopoverTrigger>
  <HelpHintContent label="Fees">
    The marketplace keeps 4% of each order. We add nothing on top.
  </HelpHintContent>
</Popover>

// The ? button with your own icon
<HelpHintTrigger label="Fees"><Info /></HelpHintTrigger>
```

## Glass off

```tsx
<HelpHint label="Repeat rate" glass={false}>…</HelpHint>
```

## Installation

```bash
npx glass-orbit add help-hint
```

## Usage

```tsx
import { HelpHint } from "@/components/glass-orbit/help-hint"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `label` | `string` | Required. What the hint explains: the button is named "Help: " and this, and it names the panel. |
| `triggerLabel` | `string` | The button's whole name for screen readers, for example in another language. |
| `title` | `ReactNode` | A title above the text. |
| `side` | `"top" \| "bottom" \| "left" \| "right"` | Where the panel opens. It flips to the other side when there is no room, and keeps 16px from the screen edge. |
| `align` | `"start" \| "center" \| "end"` | How the panel lines up with the ?. |
| `layout` | `"popover" \| "responsive" \| "sheet"` | A small panel everywhere, a sheet on phones, or always a sheet. |
| `glass` | `boolean` | Glass or solid panel. |
| `closeLabel` | `string` | Name of the X on the sheet, for screen readers. |
| `open / defaultOpen / onOpenChange` | `Base UI Popover props` | Control it from outside. |
| `HelpHintTrigger` | `part` | The ? button: label, triggerLabel, className, and your own icon as children. Inside a Popover. |
| `HelpHintContent` | `part` | The panel: label, title, glass and the PopoverContent props. Inside a Popover. |
