import { useState } from "react";
import { CircleCheck, Circle, Copy, MoreHorizontal, Pencil, Share2, SquareCheck, Square, Trash2 } from "lucide-react";
import { Button } from "@registry/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@registry/dropdown-menu";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const example = `<DropdownMenu>
  <DropdownMenuTrigger render={<Button variant="glass" size="icon" aria-label="More" />}><MoreHorizontal /></DropdownMenuTrigger>
  <DropdownMenuContent title="Photo">
    <DropdownMenuItem><Pencil /> Edit <DropdownMenuShortcut>⌘E</DropdownMenuShortcut></DropdownMenuItem>
    <DropdownMenuItem><Copy /> Duplicate</DropdownMenuItem>
    <DropdownMenuItem><Share2 /> Share</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem variant="destructive"><Trash2 /> Delete</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`;

export default function DropdownMenuPage() {
  const [grid, setGrid] = useState(true);
  const [captions, setCaptions] = useState(false);
  const [wifi, setWifi] = useState(true);
  const [bluetooth, setBluetooth] = useState(false);
  const [sync, setSync] = useState(true);
  const [sort, setSort] = useState("newest");

  return (
    <DocPage
      usage={{ use: ["A list of actions behind one button", "An action sheet on phones"], avoid: ["Choosing a value: use Select", "Navigation: use links"] }}
      accessibility={["Arrow keys, Home and End move, Enter or Space picks, Escape closes. The same keys work in the phone sheet.", "Typing jumps to an item.", "In the sheet the keys skip disabled items. A disabled link can't be followed.", "On phones it is an action sheet with rows at least 44px tall."]}
      title="Dropdown Menu"
      description="An action sheet that slides up from the bottom on phones, and a menu next to its button from 768px up. You write the items once."
    >
      <DocSection
        title="Default"
        description="On a phone the items become large touch rows with a separate Cancel button. Keyboard shortcuts only show in the desktop menu."
      >
        <ComponentPreview code={example}>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="glass" size="icon" aria-label="More" />}>
              <MoreHorizontal />
            </DropdownMenuTrigger>
            <DropdownMenuContent title="Photo">
              <DropdownMenuItem>
                <Pencil /> Edit <DropdownMenuShortcut>⌘E</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Copy /> Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Share2 /> Share
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">
                <Trash2 /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Checkbox items and labels">
        <ComponentPreview
          code={`<DropdownMenuContent title="View">
  <DropdownMenuLabel>Show</DropdownMenuLabel>
  <DropdownMenuCheckboxItem checked={grid} onCheckedChange={setGrid}>Grid</DropdownMenuCheckboxItem>
  <DropdownMenuCheckboxItem checked={captions} onCheckedChange={setCaptions}>Captions</DropdownMenuCheckboxItem>
</DropdownMenuContent>`}
        >
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" />}>View options</DropdownMenuTrigger>
            <DropdownMenuContent title="View">
              <DropdownMenuLabel>Show</DropdownMenuLabel>
              <DropdownMenuCheckboxItem checked={grid} onCheckedChange={setGrid}>
                Grid
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem checked={captions} onCheckedChange={setCaptions}>
                Captions
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Radio items" description="Pick one of a few options, like a sort order. Works the same on the phone sheet and the desktop menu.">
        <ComponentPreview
          code={`<DropdownMenuContent title="Sort by">
  <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
    <DropdownMenuRadioItem value="newest">Newest</DropdownMenuRadioItem>
    <DropdownMenuRadioItem value="oldest">Oldest</DropdownMenuRadioItem>
    <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
  </DropdownMenuRadioGroup>
</DropdownMenuContent>`}
        >
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" />}>Sort by</DropdownMenuTrigger>
            <DropdownMenuContent title="Sort by">
              <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
                <DropdownMenuRadioItem value="newest">Newest</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="oldest">Oldest</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Custom check icon"
        description={
          <>
            Any icon works, on the phone sheet and the desktop menu alike. Set{" "}
            <code>checkIcon</code> and <code>uncheckedIcon</code> on <code>DropdownMenu</code> for every
            item, or <code>icon</code> and <code>uncheckedIcon</code> on one item. Checked icons take the
            primary color.
          </>
        }
      >
        <ComponentPreview
          code={`import { SquareCheck, Square, CircleCheck, Circle } from "lucide-react"

<DropdownMenu checkIcon={<SquareCheck />} uncheckedIcon={<Square />}>
  <DropdownMenuTrigger render={<Button variant="outline" />}>Connections</DropdownMenuTrigger>
  <DropdownMenuContent title="Connections">
    <DropdownMenuCheckboxItem checked={wifi} onCheckedChange={setWifi}>Wi-Fi</DropdownMenuCheckboxItem>
    <DropdownMenuCheckboxItem checked={bluetooth} onCheckedChange={setBluetooth}>Bluetooth</DropdownMenuCheckboxItem>
    {/* One item with its own icons */}
    <DropdownMenuCheckboxItem checked={sync} onCheckedChange={setSync}
      icon={<CircleCheck />} uncheckedIcon={<Circle />}>
      Sync
    </DropdownMenuCheckboxItem>
  </DropdownMenuContent>
</DropdownMenu>`}
        >
          <DropdownMenu checkIcon={<SquareCheck />} uncheckedIcon={<Square />}>
            <DropdownMenuTrigger render={<Button variant="outline" />}>Connections</DropdownMenuTrigger>
            <DropdownMenuContent title="Connections">
              <DropdownMenuCheckboxItem checked={wifi} onCheckedChange={setWifi}>
                Wi-Fi
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem checked={bluetooth} onCheckedChange={setBluetooth}>
                Bluetooth
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={sync}
                onCheckedChange={setSync}
                icon={<CircleCheck />}
                uncheckedIcon={<Circle />}
              >
                Sync
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Layout"
        description={
          <>
            <code>layout="responsive"</code> is the default. Use <code>"menu"</code> or{" "}
            <code>"sheet"</code> to keep one form on every screen.
          </>
        }
      >
        <ComponentPreview code={`<DropdownMenu layout="sheet">…</DropdownMenu>`}>
          <DropdownMenu layout="sheet">
            <DropdownMenuTrigger render={<Button variant="secondary" />}>Always a sheet</DropdownMenuTrigger>
            <DropdownMenuContent title="Sort by">
              <DropdownMenuItem>Newest</DropdownMenuItem>
              <DropdownMenuItem>Oldest</DropdownMenuItem>
              <DropdownMenuItem>Name</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="dropdown-menu" />

      <DocSection title="Usage">
        <CodeBlock>{`import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuCheckboxItem, DropdownMenuRadioGroup,
  DropdownMenuRadioItem, DropdownMenuLabel, DropdownMenuGroup,
  DropdownMenuSeparator, DropdownMenuShortcut,
} from "@/components/glass-orbit/dropdown-menu"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "DropdownMenuContent shape", type: '"rounded" | "pill"', description: "shape of the rows; the menu itself stays rounded" },
          { name: "layout", type: '"responsive" | "menu" | "sheet"', description: "on DropdownMenu (default responsive)" },
          { name: "checkIcon", type: "ReactNode", description: "on DropdownMenu: icon of every checked checkbox item (default a check mark)" },
          { name: "uncheckedIcon", type: "ReactNode", description: "on DropdownMenu: icon of every unchecked checkbox item (default none)" },
          { name: "icon", type: "ReactNode", description: "on DropdownMenuCheckboxItem: this item's checked icon, wins over checkIcon" },
          { name: "uncheckedIcon (item)", type: "ReactNode", description: "on DropdownMenuCheckboxItem: this item's unchecked icon" },
          { name: "disabled", type: "boolean", description: "on any item, or on DropdownMenuRadioGroup for all its items" },
          { name: "textValue", type: "string", description: "on items: the text typing matches, when it differs from the item's own text" },
          { name: "title", type: "string", description: "on DropdownMenuContent: the sheet heading, and the menu's label for screen readers" },
          { name: "cancelLabel", type: "string | null", description: "on DropdownMenuContent: text of the sheet's Cancel button, null hides it" },
          { name: "variant", type: '"default" | "destructive"', description: "on DropdownMenuItem" },
          { name: "onSelect", type: "(event: Event) => void", description: "on items; call event.preventDefault() to keep it open" },
          { name: "value / onValueChange", type: "string", description: "on DropdownMenuRadioGroup; value on each DropdownMenuRadioItem" },
        ]}
      />
    </DocPage>
  );
}
