import { useState } from "react";
import { Field, FieldDescription, FieldLabel } from "@registry/field";
import { TagInput } from "@registry/tag-input";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function TagInputPage() {
  const [tags, setTags] = useState(["ceramic", "handmade"]);
  const [emails, setEmails] = useState<string[]>([]);

  return (
    <DocPage
      usage={{
        use: ["Free words that people make up: product tags, keywords", "Several e-mail addresses, typed or pasted"],
        avoid: ["Choosing from a list you have: use Multi Select", "One value: use Input"],
      }}
      accessibility={[
        "Enter or a comma adds a tag. Backspace or Left in an empty box goes to the last tag; there Left and Right move, Backspace or Delete takes it off, Escape goes back to the box.",
        "The field is one Tab stop. Each tag has a button named after it: \"Remove ceramic\".",
        "Added and removed tags are read out. A tag that is already there marks the box invalid, and the message is an alert.",
        "On phones the whole tag is the button that removes it.",
      ]}
      title="Tag Input"
      description="A text field that collects free words as tags. Type a word, or paste a whole list."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`const [tags, setTags] = useState(["ceramic", "handmade"]);

<Field>
  <FieldLabel>Tags</FieldLabel>
  <TagInput value={tags} onValueChange={setTags} placeholder="Add a tag" />
  <FieldDescription>Type a word, then press Enter or a comma.</FieldDescription>
</Field>`}
        >
          <Field className="w-full max-w-sm">
            <FieldLabel>Tags</FieldLabel>
            <TagInput value={tags} onValueChange={setTags} placeholder="Add a tag" />
            <FieldDescription>Type a word, then press Enter or a comma.</FieldDescription>
          </Field>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          Try adding "ceramic" again: a tag that is already there is not added twice, whatever its capitals, and the field
          says so. <code>allowDuplicates</code> turns that off. Paste "linen, oak, wool" to add three at once; lines and tabs
          split a pasted list too.
        </p>
      </DocSection>

      <DocSection title="Check each word">
        <ComponentPreview
          code={`<Field>
  <FieldLabel>Invite by e-mail</FieldLabel>
  <TagInput
    value={emails}
    onValueChange={setEmails}
    max={3}
    splitOn={[",", ";", " "]}
    validate={(tag) => (/^\\S+@\\S+\\.\\S+$/.test(tag) ? null : \`“\${tag}” is not an e-mail address.\`)}
    inputMode="email"
    placeholder="name@company.com"
  />
  <FieldDescription>Up to 3 addresses.</FieldDescription>
</Field>`}
        >
          <Field className="w-full max-w-sm">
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
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          <code>validate</code> returns a message to turn a word away. The word stays in the box, so people can correct it.
        </p>
      </DocSection>

      <DocSection title="Disabled">
        <ComponentPreview
          code={`<Field disabled>
  <FieldLabel>Tags</FieldLabel>
  <TagInput defaultValue={["ceramic", "handmade"]} />
</Field>`}
        >
          <Field disabled className="w-full max-w-sm">
            <FieldLabel>Tags</FieldLabel>
            <TagInput defaultValue={["ceramic", "handmade"]} />
          </Field>
        </ComponentPreview>
      </DocSection>

      <DocSection title="In a form">
        <CodeBlock>{`<TagInput name="tags" defaultValue={["ceramic", "gift"]} />   // posts tags=ceramic&tags=gift`}</CodeBlock>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          A word that is still in the box is not sent. Enter never submits the form from this field. A form reset brings{" "}
          <code>defaultValue</code> back.
        </p>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          The Field's own <code>validate</code>, and <code>onFormSubmit</code> of a Base UI Form, get the text in the box, not
          the tags. Check each word with <code>validate</code> on TagInput, and the whole list yourself:
        </p>
        <CodeBlock>{`<Field name="tags" invalid={tags.length > 5}>
  <FieldLabel>Tags</FieldLabel>
  <TagInput value={tags} onValueChange={setTags} />
  {tags.length > 5 && <FieldError>At most 5 tags.</FieldError>}
</Field>`}</CodeBlock>
      </DocSection>

      <InstallSection name="tag-input" />

      <DocSection title="Usage">
        <CodeBlock>{`import { TagInput } from "@/components/glass-orbit/tag-input"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "value / defaultValue", type: "string[]", description: "the tags" },
          { name: "onValueChange", type: "(tags) => void", description: "called with the new list" },
          { name: "max", type: "number", description: "the most tags" },
          { name: "allowDuplicates", type: "boolean", default: "false", description: "let the same tag in twice" },
          { name: "validate", type: "(tag, tags) => string | null", description: "checks one word; return a message to turn it away" },
          { name: "splitOn", type: "string[]", default: '[","]', description: "what ends a tag besides Enter; pasted text is also split on tabs and new lines" },
          { name: "onReject", type: "(rejections) => void", description: 'words that were not added: tag and reason ("duplicate", "limit" or "invalid")' },
          { name: "name / form / required", type: "string / string / boolean", description: "each tag is posted under the name; required asks for at least one" },
          { name: "shape", type: '"rounded" | "pill"', description: "default: --orbit-shape, else rounded" },
          { name: "glass", type: "boolean", default: "true", description: "false gives a solid field" },
          { name: "labels", type: "Partial<TagInputLabels>", description: "every built-in text: remove, duplicate, limit, added, removed" },
          { name: "className", type: "string", description: "class of the field; the other props go to the text box" },
        ]}
      />
    </DocPage>
  );
}
