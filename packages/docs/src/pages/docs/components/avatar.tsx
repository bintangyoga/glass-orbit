import { Building2, Store } from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
  AvatarStatus,
} from "@registry/avatar";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@registry/popover";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

/** A drawn stand-in for a photo, so the page loads nothing from elsewhere. */
const PHOTO = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><path fill="#d0e6fb" d="M0 0h56v56H0z"/><circle cx="38" cy="15" r="5.5" fill="#f6c667"/><circle cx="14" cy="57" r="26" fill="#6fa58c"/><circle cx="48" cy="62" r="26" fill="#4c8573"/></svg>'
)}`;

const PEOPLE = ["Ada Park", "Noor Hadi", "Leo Marsh", "Mina Sol", "Gil Reyes", "Tara Osei", "Ben Kato", "Ivy Chen"];

export default function AvatarPage() {
  return (
    <DocPage
      usage={{
        use: ["People in a list, a comment or a menu", "A team, a store or a company, with shape=\"rounded\""],
        avoid: ["A product photo: use an image", "Choosing a profile photo: use Image Upload"],
      }}
      accessibility={[
        "The photo's alt is the name. Initials are hidden and the name is read once in their place.",
        "Next to a visible name pass alt=\"\", so it is not read twice.",
        "The status is read as a word after the name (“Ada Park, online”); set statusLabel for another language. Each status has its own mark, so it does not rely on colour alone.",
        "A group is a list. Name it with aria-label; the count reads “4 more people”, or what moreLabel returns.",
        "As a link or button it has a focus ring, and a 44px touch area on phones.",
      ]}
      title="Avatar"
      description="A photo when there is one, then initials, then an icon, with a status mark and groups. Built on Base UI Avatar."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<Avatar name="Ada Park" src={url} />
<Avatar name="Noor Hadi" />
<Avatar />
<Avatar name="Harbour Goods" shape="rounded">
  <Store />
</Avatar>`}
        >
          <div className="flex flex-wrap items-center gap-4">
            <Avatar name="Ada Park" src={PHOTO} />
            <Avatar name="Noor Hadi" />
            <Avatar />
            <Avatar name="Harbour Goods" shape="rounded">
              <Store />
            </Avatar>
          </div>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          The fallback shows until the photo has loaded, and when it fails.
        </p>
      </DocSection>

      <DocSection title="Sizes">
        <ComponentPreview
          code={`<Avatar size="xs" name="Noor Hadi" />
<Avatar size="sm" name="Ada Park" src={url} />
<Avatar size="md" name="Leo Marsh" />
<Avatar size="lg" shape="rounded"><Building2 /></Avatar>
<Avatar size="xl" name="Mina Sol" />`}
        >
          <div className="flex flex-wrap items-end gap-4">
            <Avatar size="xs" name="Noor Hadi" />
            <Avatar size="sm" name="Ada Park" src={PHOTO} />
            <Avatar size="md" name="Leo Marsh" />
            <Avatar size="lg" shape="rounded">
              <Building2 />
            </Avatar>
            <Avatar size="xl" name="Mina Sol" />
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Status">
        <ComponentPreview
          code={`<Avatar size="lg" name="Ada Park" src={url} status="online" />
<Avatar size="lg" name="Tara Osei" status="away" />
<Avatar size="lg" name="Ben Kato" status="busy" />
<Avatar size="lg" name="Mina Sol" status="offline" />`}
        >
          <div className="flex flex-wrap items-center gap-4">
            <Avatar size="lg" name="Ada Park" src={PHOTO} status="online" />
            <Avatar size="lg" name="Tara Osei" status="away" />
            <Avatar size="lg" name="Ben Kato" status="busy" />
            <Avatar size="lg" name="Mina Sol" status="offline" />
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Tints">
        <ComponentPreview
          code={`{["Ada Park", "Mina Sol", "Gil Reyes", "Leo Marsh", "Tara Osei", "Noor Hadi"].map((name) => (
  <Avatar key={name} name={name} />
))}
<Avatar name="Ben Kato" tone="neutral" />`}
        >
          <div className="flex flex-wrap items-center gap-3">
            {["Ada Park", "Mina Sol", "Gil Reyes", "Leo Marsh", "Tara Osei", "Noor Hadi"].map((name) => (
              <Avatar key={name} name={name} />
            ))}
            <Avatar name="Ben Kato" tone="neutral" />
          </div>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          The name picks one of six tints, so a person keeps their colour everywhere. Set tone to choose one yourself, or
          tone="neutral" for grey.
        </p>
      </DocSection>

      <DocSection title="Group">
        <ComponentPreview
          code={`<AvatarGroup max={4} aria-label="Team">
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
</Popover>`}
        >
          <div className="flex flex-wrap items-center gap-8">
            <AvatarGroup max={4} aria-label="Team">
              {PEOPLE.map((name) => (
                <Avatar key={name} name={name} src={name === "Ada Park" ? PHOTO : undefined} />
              ))}
            </AvatarGroup>
            <Popover>
              <AvatarGroup max={3} size="sm" aria-label="Packers">
                {PEOPLE.map((name) => (
                  <Avatar key={name} name={name} src={name === "Ada Park" ? PHOTO : undefined} />
                ))}
                <AvatarGroupCount render={<PopoverTrigger />} />
              </AvatarGroup>
              <PopoverContent>
                <PopoverTitle>Packers</PopoverTitle>
                <ul className="mt-2 grid gap-2 text-sm">
                  {PEOPLE.map((name) => (
                    <li key={name} className="flex items-center gap-2">
                      <Avatar size="xs" name={name} alt="" />
                      {name}
                    </li>
                  ))}
                </ul>
              </PopoverContent>
            </Popover>
          </div>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          Press the second count to see everyone. The ring between people has the page colour; set --orbit-avatar-ring on a card or
          another surface. AvatarGroup looks for AvatarGroupCount among its own children, so in a server component put a group with
          its own count in a client component.
        </p>
      </DocSection>

      <DocSection title="As a link">
        <ComponentPreview code={`<Avatar size="lg" name="Noor Hadi" render={<a href="#as-a-link" />} />`}>
          <Avatar size="lg" name="Noor Hadi" render={<a href="#as-a-link" />} />
        </ComponentPreview>
      </DocSection>

      <DocSection title="From parts">
        <ComponentPreview
          code={`<Avatar size="lg">
  <AvatarImage src={url} alt="Ada Park" />
  <AvatarFallback>AP</AvatarFallback>
  <AvatarStatus status="away" />
</Avatar>`}
        >
          <Avatar size="lg">
            <AvatarImage src={PHOTO} alt="Ada Park" />
            <AvatarFallback>AP</AvatarFallback>
            <AvatarStatus status="away" />
          </Avatar>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="avatar" />

      <DocSection title="Usage">
        <CodeBlock>{`import {
  Avatar, AvatarImage, AvatarFallback, AvatarStatus, AvatarGroup, AvatarGroupCount,
} from "@/components/glass-orbit/avatar"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "name", type: "string", description: "gives the initials, the tint and what screen readers hear" },
          { name: "src", type: "string", description: "the photo" },
          { name: "alt", type: "string", description: "read in place of name; \"\" next to a visible name" },
          { name: "size", type: '"xs" | "sm" | "md" | "lg" | "xl"', description: "24, 32, 40 (default), 56 or 80px" },
          { name: "shape", type: '"round" | "rounded"', description: "round (default) for people, rounded for teams and stores" },
          { name: "tone", type: '"auto" | "blue" | "teal" | "green" | "amber" | "rose" | "violet" | "neutral"', description: "auto (default) picks a tint from the name; icons are neutral" },
          { name: "status, statusLabel", type: '"online" | "away" | "busy" | "offline", string', description: "the mark in the corner and its word for screen readers" },
          { name: "children", type: "ReactNode", description: "an icon in place of the initials, or the parts" },
          { name: "render", type: "ReactElement", description: "a link or a button; it gets hover, focus and disabled looks" },
          { name: "AvatarImage, AvatarFallback, AvatarStatus", type: "parts", description: "place them straight inside Avatar. AvatarFallback takes delay in ms, AvatarStatus takes status and label" },
          { name: "AvatarGroup max, total, size", type: "number, number, size", description: "people shown (default 4), the real number when you load only a few, and the size of all" },
          { name: "AvatarGroup moreLabel", type: "(count: number) => string", description: "what the count says to screen readers; default “4 more people”" },
          { name: "AvatarGroupCount", type: "part", description: "the count; pass yours last to give it render or other children" },
          { name: "--orbit-avatar-ring", type: "CSS variable", description: "colour of the ring around group members and status marks; default the page colour" },
          { name: "--orbit-avatar-blue, -teal, -green, -amber, -rose, -violet", type: "CSS variables", description: "the six tint colours" },
        ]}
      />
    </DocPage>
  );
}
