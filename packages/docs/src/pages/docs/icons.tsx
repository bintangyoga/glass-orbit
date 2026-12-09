import * as React from "react";
import "iconimotion/styles.css";
import { IconiMotionProvider } from "iconimotion/core";
import { CheckIcon, CopyIcon, PlusIcon, SettingsIcon, TrashIcon } from "iconimotion/actions";
import { BellIcon, MessageCircleIcon, SendIcon } from "iconimotion/communication";
import { BarChartIcon } from "iconimotion/dashboard";
import { WalletIcon } from "iconimotion/finance";
import { HeartIcon, StarIcon } from "iconimotion/general";
import { ArrowRightIcon, HomeIcon } from "iconimotion/navigation";
import { LoaderIcon } from "iconimotion/status";
import {
  BottomNavigation,
  BottomNavigationBadge,
  BottomNavigationIcon,
  BottomNavigationItem,
  BottomNavigationLabel,
} from "@registry/bottom-navigation";
import { Badge } from "@registry/badge";
import { Button } from "@registry/button";
import { ColorPicker, ColorPickerContent, ColorPickerSwatchTrigger } from "@registry/color-picker";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection } from "@/components/doc-page";

/** The iconimotion release these docs were written and checked against. */
const ICONIMOTION_VERSION = "2.1.0";

const link = "underline underline-offset-4";

const ICON_BRIDGE = `/* Let iconimotion follow your glass-orbit theme */
:root,
[data-orbit-motion] {
  --im-secondary: var(--orbit-brand);           /* duotone tint */
  --im-easing: var(--orbit-ease-press, cubic-bezier(0.4, 0, 0.2, 1));
}`;

function CopyButton() {
  const [copied, setCopied] = React.useState(false);
  React.useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <Button variant="outline" onClick={() => setCopied(true)}>
      {copied ? <CheckIcon trigger="mount" /> : <CopyIcon />}
      {copied ? "Copied" : "Copy code"}
    </Button>
  );
}

function LikeButton() {
  const [liked, setLiked] = React.useState(false);
  return (
    <Button
      size="icon"
      variant="ghost"
      aria-label="Like"
      aria-pressed={liked}
      onClick={() => setLiked((v) => !v)}
    >
      <HeartIcon active={liked} fill={liked ? "currentColor" : "none"} />
    </Button>
  );
}

const NAV = [
  { id: "home", label: "Home", icon: HomeIcon },
  { id: "inbox", label: "Inbox", icon: MessageCircleIcon, badge: 3 },
  { id: "reports", label: "Reports", icon: BarChartIcon },
  { id: "settings", label: "Settings", icon: SettingsIcon },
];

function NavDemo() {
  const [active, setActive] = React.useState("inbox");
  return (
    <div
      className="relative w-full max-w-[360px] overflow-hidden rounded-[2rem] border border-[var(--orbit-border)] bg-[var(--orbit-background)] pt-24 [clip-path:inset(0_round_2rem)]"
      style={{ "--orbit-safe-bottom": "20px" } as React.CSSProperties}
    >
      <BottomNavigation aria-label="Main" position="static" desktop="visible">
        {NAV.map((item) => (
          <BottomNavigationItem
            key={item.id}
            active={item.id === active}
            onClick={() => setActive(item.id)}
            aria-label={item.badge ? `${item.label}, ${item.badge} new` : undefined}
          >
            <BottomNavigationIcon>
              <item.icon active={item.id === active} />
              {item.badge ? <BottomNavigationBadge>{item.badge}</BottomNavigationBadge> : null}
            </BottomNavigationIcon>
            <BottomNavigationLabel>{item.label}</BottomNavigationLabel>
          </BottomNavigationItem>
        ))}
      </BottomNavigation>
    </div>
  );
}

function ColorDemo() {
  const [color, setColor] = React.useState("#7c3aed");
  return (
    <div className="flex flex-wrap items-center gap-4">
      <ColorPicker value={color} onValueChange={setColor}>
        <ColorPickerSwatchTrigger aria-label="Icon colour" />
        <ColorPickerContent title="Icon colour" swatches={["#0090fe", "#7c3aed", "#e11d48", "#16a34a", "#f97316"]} />
      </ColorPicker>
      <div className="flex items-center gap-3">
        <WalletIcon size={32} color={color} />
        <WalletIcon size={32} variant="duotone" color={color} secondaryColor={color} />
        <WalletIcon size={32} variant="filled" color={color} />
      </div>
    </div>
  );
}

export default function IconsPage() {
  return (
    // The docs prerender every page, so the stylesheet is imported above and not injected at runtime.
    <IconiMotionProvider injectStyles={false}>
      <DocPage
        title="Icons"
        description="Glass Orbit has no icon set of its own. For animated icons, use iconimotion: icons that draw in and move a little on hover, with pure CSS. They take the colour of the text around them, so they fit every glass-orbit component in light and dark mode."
      >
        <DocSection title="About iconimotion">
          <p className="text-sm text-[var(--orbit-muted-foreground)]">
            iconimotion is a separate library by the same author, installed from npm next to glass-orbit. The
            glass-orbit CLI does not copy or install it. These docs were checked with iconimotion{" "}
            <strong>{ICONIMOTION_VERSION}</strong>, released under the <strong>MIT license</strong>. See every icon on{" "}
            <a href="https://iconimotion.bintangyoga.dev" className={link}>
              iconimotion.bintangyoga.dev
            </a>{" "}
            and the source on{" "}
            <a href="https://github.com/bintangyoga/iconimotion" className={link}>
              GitHub
            </a>
            .
          </p>
        </DocSection>

        <DocSection title="Installation">
          <CodeBlock>{`npm install iconimotion`}</CodeBlock>
          <p className="mt-3 text-sm text-[var(--orbit-muted-foreground)]">
            It needs React 18 or newer, which glass-orbit already needs. Import icons from their category, such as{" "}
            <code>iconimotion/actions</code>, so a dev server loads only that group.
          </p>
        </DocSection>

        <DocSection title="In a button">
          <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
            Put the icon inside the button, as with any icon. The button sizes it (16px) and colours it, and the icon
            moves when you hover or focus the button. Nothing to wire up.
          </p>
          <ComponentPreview
            code={`import { PlusIcon, TrashIcon } from "iconimotion/actions"
import { ArrowRightIcon } from "iconimotion/navigation"
import { Button } from "@/components/glass-orbit/button"

<Button>
  Continue <ArrowRightIcon />
</Button>
<Button variant="secondary">
  <PlusIcon /> New code
</Button>
<Button size="icon" variant="destructive" aria-label="Delete">
  <TrashIcon />
</Button>`}
          >
            <div className="flex flex-wrap items-center gap-3">
              <Button>
                Continue <ArrowRightIcon />
              </Button>
              <Button variant="secondary">
                <PlusIcon /> New code
              </Button>
              <Button size="icon" variant="destructive" aria-label="Delete">
                <TrashIcon />
              </Button>
            </div>
          </ComponentPreview>
        </DocSection>

        <DocSection title="States">
          <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
            <code>active</code> plays the icon's motion while it is true, for states such as liked or copied.{" "}
            <code>trigger="mount"</code> draws an icon in when it appears, and <code>trigger="loop"</code> keeps a
            loader spinning.
          </p>
          <ComponentPreview
            code={`<Button variant="outline" onClick={() => setCopied(true)}>
  {copied ? <CheckIcon trigger="mount" /> : <CopyIcon />}
  {copied ? "Copied" : "Copy code"}
</Button>

<Button size="icon" variant="ghost" aria-label="Like" aria-pressed={liked}>
  <HeartIcon active={liked} fill={liked ? "currentColor" : "none"} />
</Button>

<Button disabled>
  <LoaderIcon trigger="loop" /> Saving
</Button>`}
          >
            <div className="flex flex-wrap items-center gap-3">
              <CopyButton />
              <LikeButton />
              <Button disabled>
                <LoaderIcon trigger="loop" /> Saving
              </Button>
            </div>
          </ComponentPreview>
        </DocSection>

        <DocSection title="Badges and bottom navigation">
          <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
            Badge sizes icons to 12px, and Bottom Navigation to 22px. Pass <code>active</code> to the current tab's
            icon so it moves when people switch tabs.
          </p>
          <ComponentPreview
            code={`<Badge variant="glass"><StarIcon /> Featured</Badge>

<BottomNavigationItem active={tab === "inbox"} onClick={() => setTab("inbox")}>
  <BottomNavigationIcon>
    <MessageCircleIcon active={tab === "inbox"} />
    <BottomNavigationBadge>3</BottomNavigationBadge>
  </BottomNavigationIcon>
  <BottomNavigationLabel>Inbox</BottomNavigationLabel>
</BottomNavigationItem>`}
          >
            <div className="flex w-full flex-col items-center gap-6">
              <div className="flex flex-wrap gap-2">
                <Badge variant="glass">
                  <StarIcon /> Featured
                </Badge>
                <Badge>
                  <BellIcon /> 3 new
                </Badge>
                <Badge variant="outline">
                  <SendIcon /> Sent
                </Badge>
              </div>
              <NavDemo />
            </div>
          </ComponentPreview>
        </DocSection>

        <DocSection title="Match your theme" id="theme">
          <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
            Icons use <code>currentColor</code>, so they already follow the text colour in light and dark mode, and
            they have no surface of their own, so glass on or off makes no difference. Add these lines to your global
            CSS so the duotone tint uses your brand colour and the motion uses the same curve as glass-orbit buttons.
            With <code>data-orbit-motion="bouncy"</code>, the icons get a little bounce too.
          </p>
          <CodeBlock>{ICON_BRIDGE}</CodeBlock>
        </DocSection>

        <DocSection title="Variants">
          <ComponentPreview
            code={`<WalletIcon size={32} />
<WalletIcon size={32} variant="duotone" />
<WalletIcon size={32} variant="filled" />`}
          >
            <div className="flex items-center gap-6 text-[var(--orbit-foreground)]">
              <WalletIcon size={32} />
              <WalletIcon size={32} variant="duotone" />
              <WalletIcon size={32} variant="filled" />
            </div>
          </ComponentPreview>
        </DocSection>

        <DocSection title="With the color picker">
          <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
            <code>color</code> takes any CSS colour, so the value from the{" "}
            <a href="/docs/components/color-picker" className={link}>
              Color Picker
            </a>{" "}
            goes straight in. You can also set <code>--im-color</code> on a wrapper.
          </p>
          <ComponentPreview
            code={`const [color, setColor] = useState("#7c3aed")

<ColorPicker value={color} onValueChange={setColor}>
  <ColorPickerSwatchTrigger aria-label="Icon colour" />
  <ColorPickerContent title="Icon colour" />
</ColorPicker>
<WalletIcon size={32} variant="duotone" color={color} secondaryColor={color} />`}
          >
            <ColorDemo />
          </ComponentPreview>
        </DocSection>

        <DocSection title="Defaults for the whole app">
          <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
            <code>IconiMotionProvider</code> sets defaults for every icon inside it, and a prop on one icon still wins.
            With server rendering or prerendering, import the stylesheet once and turn injection off, so the first paint
            is already styled.
          </p>
          <CodeBlock>{`import "iconimotion/styles.css"
import { IconiMotionProvider } from "iconimotion/core"

<IconiMotionProvider variant="duotone" strokeWidth={1.5} injectStyles={false}>
  <App />
</IconiMotionProvider>`}</CodeBlock>
        </DocSection>

        <DocSection title="Accessibility">
          <p className="text-sm text-[var(--orbit-muted-foreground)]">
            Icons are hidden from screen readers unless you pass <code>title</code>, so give icon-only buttons an{" "}
            <code>aria-label</code>. When the device asks for reduced motion, icons only fade, with no movement.
          </p>
        </DocSection>

        <ApiReference
          props={[
            { name: "size", type: "number | string", description: "default 24; buttons, badges and the bottom bar set their own" },
            { name: "color", type: "string", description: "stroke colour; default currentColor" },
            { name: "variant", type: '"outline" | "duotone" | "filled"', description: "default outline" },
            { name: "secondaryColor", type: "string", description: "duotone tint; default the icon colour, or --im-secondary" },
            { name: "trigger", type: '"hover" | "focus" | "mount" | "inView" | "loop" | "none"', description: "or an array; default hover and focus" },
            { name: "active", type: "boolean", description: "plays the motion while true" },
            { name: "strokeWidth", type: "number", description: "default 1.75" },
            { name: "title", type: "string", description: "accessible name; without it the icon is decorative" },
          ]}
        />
      </DocPage>
    </IconiMotionProvider>
  );
}
