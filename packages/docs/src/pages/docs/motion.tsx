import { useEffect, useState } from "react";
import { Copy, MoreHorizontal, Share2 } from "lucide-react";
import { Button } from "@registry/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@registry/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@registry/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@registry/dropdown-menu";
import { Tabs, TabsList, TabsTrigger } from "@registry/tabs";
import { CodeBlock, DocPage, DocSection } from "@/components/doc-page";

type Preset = "default" | "bouncy";

/** Sets data-orbit-motion on <html> while this page is open, so portaled sheets and menus get it too. */
function useMotionPreset(preset: Preset) {
  useEffect(() => {
    const root = document.documentElement;
    if (preset === "default") root.removeAttribute("data-orbit-motion");
    else root.setAttribute("data-orbit-motion", preset);
  }, [preset]);

  useEffect(() => () => document.documentElement.removeAttribute("data-orbit-motion"), []);
}

function MotionPlayground() {
  const [preset, setPreset] = useState<Preset>("default");
  useMotionPreset(preset);

  return (
    <div className="rounded-[var(--orbit-radius)] border border-[var(--orbit-border)] bg-[var(--orbit-card)] p-4 space-y-5">
      <div className="space-y-2">
        <p className="text-sm text-[var(--orbit-muted-foreground)]">Preset</p>
        <Tabs value={preset} onValueChange={(value) => setPreset(value as Preset)}>
          <TabsList className="w-full max-w-xs">
            <TabsTrigger value="default">Default</TabsTrigger>
            <TabsTrigger value="bouncy">Bouncy</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Dialog>
          <DialogTrigger asChild>
            <Button>Open dialog</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Feel the motion</DialogTitle>
              <DialogDescription>
                A sheet on phones, a modal from 768px up. Drag the handle a little and let go to see
                it spring back.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="secondary">Close</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="glass" size="icon" aria-label="Open menu">
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent title="Photo">
            <DropdownMenuItem>
              <Copy /> Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Share2 /> Share
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button variant="outline">Press me</Button>
      </div>

      <Tabs defaultValue="photos" className="w-full max-w-md">
        <TabsList>
          <TabsTrigger value="photos">Photos</TabsTrigger>
          <TabsTrigger value="albums">Albums</TabsTrigger>
          <TabsTrigger value="shared">Shared</TabsTrigger>
        </TabsList>
      </Tabs>

      <Card interactive className="max-w-md">
        <CardHeader>
          <CardTitle>Interactive card</CardTitle>
          <CardDescription>Press and hold, then let go.</CardDescription>
        </CardHeader>
      </Card>

      <code className="block text-sm text-[var(--orbit-foreground)]">
        {preset === "default"
          ? "<html>  (nothing to set, this is the default)"
          : `<html data-orbit-motion="bouncy">`}
      </code>
    </div>
  );
}

const variables: { name: string; value: string; what: string }[] = [
  { name: "--orbit-ease-sheet / --orbit-duration-sheet", value: "cubic-bezier(0.32, 0.72, 0, 1) / 360ms", what: "Sheet sliding up" },
  { name: "--orbit-ease-snap / --orbit-duration-snap", value: "cubic-bezier(0.32, 0.72, 0, 1) / 240ms", what: "Sheet springing back after a drag" },
  { name: "--orbit-sheet-overscroll", value: "0px", what: "Sheet that runs on below the screen edge, so an overshoot shows no gap" },
  { name: "--orbit-ease-modal / --orbit-duration-modal", value: "ease-out / 200ms", what: "Modal opening" },
  { name: "--orbit-modal-scale", value: "0.96", what: "Size the modal grows from" },
  { name: "--orbit-ease-popover / --orbit-duration-popover", value: "ease-out / 150ms", what: "Desktop menu opening" },
  { name: "--orbit-popover-scale", value: "0.96", what: "Size the menu grows from" },
  { name: "--orbit-ease-tabs / --orbit-duration-tabs", value: "cubic-bezier(0.32, 0.72, 0, 1) / 300ms", what: "Tabs indicator sliding" },
  { name: "--orbit-ease-press / --orbit-duration-press", value: "cubic-bezier(0.4, 0, 0.2, 1) / 200ms", what: "Button and interactive card press" },
];

export default function MotionPage() {
  return (
    <DocPage
      title="Motion"
      description="Glass Orbit moves calmly by default. Switch to the bouncy preset for a small overshoot that settles, or tune each animation with CSS variables. Closing always stays quick."
    >
      <DocSection title="Try it" description="Pick a preset, then open the dialog and the menu, switch tabs and press the button. On a phone, or below 768px, the dialog and menu are sheets.">
        <MotionPlayground />
      </DocSection>

      <DocSection
        id="bouncy"
        title="Bouncy preset"
        description="Put the attribute on <html> so dialogs and menus, which render at the end of <body>, get it too. Leave it off and nothing changes."
      >
        <CodeBlock>{`<!-- index.html, or your root layout -->
<html data-orbit-motion="bouncy">`}</CodeBlock>
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          You can also put it on one component, for example{" "}
          <code>{`<DialogContent data-orbit-motion="bouncy">`}</code> or{" "}
          <code>{`<Button data-orbit-motion="bouncy">`}</code>, to make only that one bouncy.
        </p>
      </DocSection>

      <DocSection
        id="variables"
        title="Your own timing"
        description="Every animation reads its curve and duration from a variable, with the default shown here as the fallback. Set any of them in your global CSS, after the Glass Orbit styles."
      >
        <CodeBlock>{`/* globals.css */
:root {
  --orbit-ease-tabs: cubic-bezier(0.34, 1.56, 0.64, 1);
  --orbit-duration-tabs: 450ms;
}`}</CodeBlock>
        <div className="text-sm text-[var(--orbit-muted-foreground)] space-y-3">
          {variables.map((v) => (
            <div key={v.name}>
              <h3 className="font-medium text-[var(--orbit-foreground)] mb-1">
                <code>{v.name}</code>
              </h3>
              <p>
                {v.what}. Default <code>{v.value}</code>.
              </p>
            </div>
          ))}
        </div>
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          A curve that overshoots (its second number above 1) makes a sheet rise past the bottom
          edge for a moment. Set <code>--orbit-sheet-overscroll</code> to about <code>2rem</code>{" "}
          with it so no gap shows under the sheet. The bouncy preset does this for you.
        </p>
      </DocSection>

      <DocSection
        id="reduced-motion"
        title="Reduced motion"
        description="When a phone or computer asks for reduced motion, the bouncy preset is skipped, sheets and menus appear without sliding, and the tabs indicator jumps instead of sliding. Variables you set yourself still apply, so wrap them in @media (prefers-reduced-motion: no-preference) if they bounce."
      >
        <CodeBlock>{`@media (prefers-reduced-motion: no-preference) {
  :root { --orbit-ease-press: cubic-bezier(0.34, 1.56, 0.64, 1); }
}`}</CodeBlock>
      </DocSection>

      <DocSection
        id="upgrading"
        title="Already using Glass Orbit?"
        description="Components added before motion options existed keep their old timing. Add them again with the CLI (--overwrite replaces your copies, so save any edits of your own first), and replace the glass-orbit motion block in your global CSS with the new one (the CLI does not overwrite it), to use the preset and the variables."
      >
        <CodeBlock>{`npx glass-orbit add dialog dropdown-menu tabs button card --overwrite`}</CodeBlock>
      </DocSection>
    </DocPage>
  );
}
