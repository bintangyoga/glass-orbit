import { Copy, Download, Pencil, Trash2 } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipShortcut, TooltipTrigger } from "@registry/tooltip";
import { Button } from "@registry/button";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function TooltipPage() {
  return (
    <DocPage
      usage={{ use: ["A short label for an icon-only control", "Extra detail that is not essential"], avoid: ["Anything people must read: put it on the page", "Touch only flows: tooltips need hover or focus"] }}
      accessibility={["It opens on hover and on keyboard focus, and Escape closes it.", "The tooltip text is not linked to its trigger for screen readers, so give the trigger its own name: an aria-label on icon buttons.", "Never put the only copy of important information in a tooltip."]}
      title="Tooltip"
      description="A short glass hint for icon buttons. It opens on hover or keyboard focus, and on phones when you press and hold. Built on Base UI Tooltip."
    >
      <DocSection
        title="Default"
        description="Hover the button, focus it with the keyboard, or on a phone press and hold it for half a second."
      >
        <ComponentPreview
          code={`<Tooltip>
  <TooltipTrigger render={<Button size="icon" variant="outline" aria-label="Copy code" />}>
    <Copy />
  </TooltipTrigger>
  <TooltipContent>
    Copy code <TooltipShortcut>⌘C</TooltipShortcut>
  </TooltipContent>
</Tooltip>`}
        >
          <Tooltip>
            <TooltipTrigger render={<Button size="icon" variant="outline" aria-label="Copy code" />}>
              <Copy />
            </TooltipTrigger>
            <TooltipContent>
              Copy code <TooltipShortcut>⌘C</TooltipShortcut>
            </TooltipContent>
          </Tooltip>
        </ComponentPreview>
      </DocSection>

      <DocSection title="On phones">
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          Phones have no hover, so a tooltip opens when you press and hold the button for half a second. The press then
          does not count as a tap, and the tooltip hides 1.5s after you let go (<code>touchDuration</code>). A normal tap
          still runs the button straight away. <code>touch="off"</code> turns this off. Because many people never press
          and hold, a tooltip should only repeat what the button already says: give icon buttons an{" "}
          <code>aria-label</code>. For a hint people must read, use a{" "}
          <a href="/docs/components/popover" className="underline underline-offset-4">
            Popover
          </a>{" "}
          instead.
        </p>
      </DocSection>

      <DocSection title="A toolbar">
        <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
          Wrap a group of buttons in <code>TooltipProvider</code>: after the first tooltip opens, moving to the next button
          opens its tooltip without waiting.
        </p>
        <ComponentPreview
          code={`<TooltipProvider>
  <div className="flex gap-2">
    <Tooltip>
      <TooltipTrigger render={<Button size="icon" variant="ghost" aria-label="Edit" />}>
        <Pencil />
      </TooltipTrigger>
      <TooltipContent>Edit</TooltipContent>
    </Tooltip>
    …
  </div>
</TooltipProvider>`}
        >
          <TooltipProvider>
            <div className="flex gap-2">
              {[
                { label: "Edit", icon: Pencil },
                { label: "Download CSV", icon: Download },
                { label: "Turn off this code", icon: Trash2 },
              ].map((item) => (
                <Tooltip key={item.label}>
                  <TooltipTrigger render={<Button size="icon" variant="ghost" aria-label={item.label} />}>
                    <item.icon />
                  </TooltipTrigger>
                  <TooltipContent>{item.label}</TooltipContent>
                </Tooltip>
              ))}
            </div>
          </TooltipProvider>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Side">
        <ComponentPreview
          code={`<TooltipContent side="bottom">Download CSV</TooltipContent>`}
        >
          <div className="flex flex-wrap gap-3">
            {(["top", "right", "bottom", "left"] as const).map((side) => (
              <Tooltip key={side}>
                <TooltipTrigger render={<Button variant="outline" size="sm" />}>{side}</TooltipTrigger>
                <TooltipContent side={side}>Opens on the {side}</TooltipContent>
              </Tooltip>
            ))}
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Glass off">
        <ComponentPreview code={`<TooltipContent glass={false}>Download CSV</TooltipContent>`}>
          <Tooltip>
            <TooltipTrigger render={<Button size="icon" variant="outline" aria-label="Download CSV" />}>
              <Download />
            </TooltipTrigger>
            <TooltipContent glass={false}>Download CSV</TooltipContent>
          </Tooltip>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="tooltip" />

      <DocSection title="Usage">
        <CodeBlock>{`import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipShortcut,
  TooltipTrigger,
} from "@/components/glass-orbit/tooltip"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "Tooltip touch", type: '"long-press" | "off"', description: "how touch opens it; default long-press" },
          { name: "Tooltip touchDuration", type: "number", description: "ms it stays after a long press; default 1500" },
          { name: "Tooltip open / defaultOpen / onOpenChange", type: "boolean / (open) => void", description: "controlled or starting state" },
          { name: "TooltipTrigger delay", type: "number", description: "ms of hover before it opens; default 400" },
          { name: "TooltipTrigger render", type: "ReactElement", description: "your button, e.g. <Button size=\"icon\" />" },
          { name: "TooltipContent side / align", type: '"top" | "right" | "bottom" | "left"', description: "default top, centered" },
          { name: "TooltipContent sideOffset", type: "number", description: "gap to the trigger; default 8" },
          { name: "TooltipContent glass", type: "boolean", description: "default true; false gives a solid bubble" },
          { name: "TooltipShortcut", type: "kbd", description: "a keyboard shortcut at the end of the hint" },
        ]}
      />
    </DocPage>
  );
}
