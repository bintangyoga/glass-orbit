# Tag Input

A text field that collects free words as tags. Type a word, or paste a whole list.

Docs: https://orbit.bintangyoga.dev/docs/components/tag-input

- Add: `npx glass-orbit add tag-input`
- Import from: `@/components/glass-orbit/tag-input` (use the project's own components alias)
- Brings along: `utils`, `chip`
- npm packages: `@base-ui/react`, `lucide-react`

Exports of `tag-input.tsx`:

- Components and helpers: `TagInput`, `splitTags`, `addTags`

## Default

```tsx
const [tags, setTags] = useState(["ceramic", "handmade"]);

<Field>
  <FieldLabel>Tags</FieldLabel>
  <TagInput value={tags} onValueChange={setTags} placeholder="Add a tag" />
  <FieldDescription>Type a word, then press Enter or a comma.</FieldDescription>
</Field>
```

Try adding "ceramic" again: a tag that is already there is not added twice, whatever its capitals, and the field says so. `allowDuplicates` turns that off. Paste "linen, oak, wool" to add three at once; lines and tabs split a pasted list too.

## Check each word

```tsx
<Field>
  <FieldLabel>Invite by e-mail</FieldLabel>
  <TagInput
    value={emails}
    onValueChange={setEmails}
    max={3}
    splitOn={[",", ";", " "]}
    validate={(tag) => (/^\S+@\S+\.\S+$/.test(tag) ? null : `“${tag}” is not an e-mail address.`)}
    inputMode="email"
    placeholder="name@company.com"
  />
  <FieldDescription>Up to 3 addresses.</FieldDescription>
</Field>
```

`validate` returns a message to turn a word away. The word stays in the box, so people can correct it.

## Disabled

```tsx
<Field disabled>
  <FieldLabel>Tags</FieldLabel>
  <TagInput defaultValue={["ceramic", "handmade"]} />
</Field>
```

## In a form

```tsx
<TagInput name="tags" defaultValue={["ceramic", "gift"]} />   // posts tags=ceramic&tags=gift
```

A word that is still in the box is not sent. Enter never submits the form from this field. A form reset brings `defaultValue` back.

The Field's own `validate`, and `onFormSubmit` of a Base UI Form, get the text in the box, not the tags. Check each word with `validate` on TagInput, and the whole list yourself:

```tsx
<Field name="tags" invalid={tags.length > 5}>
  <FieldLabel>Tags</FieldLabel>
  <TagInput value={tags} onValueChange={setTags} />
  {tags.length > 5 && <FieldError>At most 5 tags.</FieldError>}
</Field>
```

## Installation

```bash
npx glass-orbit add tag-input
```

## Usage

```tsx
import { TagInput } from "@/components/glass-orbit/tag-input"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `value / defaultValue` | `string[]` | the tags |
| `onValueChange` | `(tags) => void` | called with the new list |
| `max` | `number` | the most tags |
| `allowDuplicates` | `boolean` | let the same tag in twice |
| `validate` | `(tag, tags) => string \| null` | checks one word; return a message to turn it away |
| `splitOn` | `string[]` | what ends a tag besides Enter; pasted text is also split on tabs and new lines |
| `onReject` | `(rejections) => void` | words that were not added: tag and reason ("duplicate", "limit" or "invalid") |
| `name / form / required` | `string / string / boolean` | each tag is posted under the name; required asks for at least one |
| `shape` | `"rounded" \| "pill"` | default: --orbit-shape, else rounded |
| `glass` | `boolean` | false gives a solid field |
| `labels` | `Partial<TagInputLabels>` | every built-in text: remove, duplicate, limit, added, removed |
| `className` | `string` | class of the field; the other props go to the text box |
