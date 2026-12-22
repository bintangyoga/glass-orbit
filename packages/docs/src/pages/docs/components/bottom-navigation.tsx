import { useState } from "react";
import { Bell, ChartColumn, House, Settings, Ticket } from "lucide-react";
import {
  BottomNavigation,
  BottomNavigationBadge,
  BottomNavigationIcon,
  BottomNavigationItem,
  BottomNavigationLabel,
} from "@registry/bottom-navigation";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const ITEMS = [
  { id: "home", label: "Home", icon: House },
  { id: "codes", label: "Codes", icon: Ticket, badge: 3 },
  { id: "reports", label: "Reports", icon: ChartColumn },
  { id: "settings", label: "Settings", icon: Settings, dot: true },
];

/** A small phone screen, so the bar can be seen where it lives: at the bottom edge. */
function PhoneFrame({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div
      className="relative flex h-[380px] w-full max-w-[360px] flex-col overflow-hidden rounded-[2rem] border border-[var(--orbit-border)] bg-[var(--orbit-background)] [clip-path:inset(0_round_2rem)]"
      // clip-path, not only overflow-hidden: Chrome lets backdrop-blur leak past rounded corners
      // Pretend the phone has a home indicator, so the safe area padding shows
      style={{ "--orbit-safe-bottom": "20px" } as React.CSSProperties}
    >
      <div className="flex-1 space-y-3 overflow-hidden p-5">
        <p className="text-lg font-semibold">{label}</p>
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-14 rounded-[var(--orbit-radius)] bg-[color-mix(in_srgb,var(--orbit-foreground)_5%,transparent)]" />
        ))}
      </div>
      {children}
      <span className="pointer-events-none absolute bottom-2 left-1/2 h-1 w-28 -translate-x-1/2 rounded-full bg-[var(--orbit-foreground)] opacity-80" />
    </div>
  );
}

function Demo({ variant }: { variant?: "bar" | "floating" }) {
  const [active, setActive] = useState("codes");
  const current = ITEMS.find((item) => item.id === active)!;
  return (
    <PhoneFrame label={current.label}>
      <BottomNavigation aria-label="Main" variant={variant} position="static" desktop="visible">
        {ITEMS.map((item) => (
          <BottomNavigationItem
            key={item.id}
            active={item.id === active}
            onClick={() => setActive(item.id)}
            aria-label={item.badge ? `${item.label}, ${item.badge} new` : undefined}
          >
            <BottomNavigationIcon>
              <item.icon />
              {item.badge ? <BottomNavigationBadge>{item.badge}</BottomNavigationBadge> : null}
              {item.dot ? <BottomNavigationBadge /> : null}
            </BottomNavigationIcon>
            <BottomNavigationLabel>{item.label}</BottomNavigationLabel>
          </BottomNavigationItem>
        ))}
      </BottomNavigation>
    </PhoneFrame>
  );
}

export default function BottomNavigationPage() {
  return (
    <DocPage
      usage={{ use: ["The main places of an app on phones", "Three to five destinations"], avoid: ["Desktop navigation: use the sidebar", "Actions: use Button"] }}
      accessibility={["It is a nav landmark; the current item has aria-current.", "Items are at least 44px and respect the home indicator.", "Icons come with text labels."]}
      title="Bottom Navigation"
      description="The tab bar at the bottom of a phone screen, for the 3 to 5 places people go most. It pads itself for the home indicator and hides on desktop, where a sidebar takes over."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<BottomNavigation aria-label="Main">
  <BottomNavigationItem active render={<a href="/" />}>
    <BottomNavigationIcon><House /></BottomNavigationIcon>
    <BottomNavigationLabel>Home</BottomNavigationLabel>
  </BottomNavigationItem>
  <BottomNavigationItem render={<a href="/codes" />} aria-label="Codes, 3 new">
    <BottomNavigationIcon>
      <Ticket />
      <BottomNavigationBadge>3</BottomNavigationBadge>
    </BottomNavigationIcon>
    <BottomNavigationLabel>Codes</BottomNavigationLabel>
  </BottomNavigationItem>
  <BottomNavigationItem render={<a href="/reports" />}>
    <BottomNavigationIcon><ChartColumn /></BottomNavigationIcon>
    <BottomNavigationLabel>Reports</BottomNavigationLabel>
  </BottomNavigationItem>
  <BottomNavigationItem render={<a href="/settings" />}>
    <BottomNavigationIcon>
      <Settings />
      <BottomNavigationBadge />
    </BottomNavigationIcon>
    <BottomNavigationLabel>Settings</BottomNavigationLabel>
  </BottomNavigationItem>
</BottomNavigation>
<BottomNavigationSpacer />`}
        >
          <Demo />
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          The previews sit inside a pretend phone with <code>position="static"</code> and{" "}
          <code>desktop="visible"</code>. In an app, leave both out: the bar is fixed to the bottom of the screen and hidden
          from 768px up.
        </p>
      </DocSection>

      <DocSection title="Floating">
        <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
          A glass pill 12px from the edges, above the home indicator.
        </p>
        <ComponentPreview code={`<BottomNavigation aria-label="Main" variant="floating">…</BottomNavigation>
<BottomNavigationSpacer variant="floating" />`}
        >
          <Demo variant="floating" />
        </ComponentPreview>
      </DocSection>

      <DocSection title="Links and the active page">
        <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
          Items are buttons unless you pass <code>render</code>. Pass your router's link and mark the current page with{" "}
          <code>active</code>: it gets the pill behind the icon and <code>aria-current="page"</code>. The pill grows with
          the press motion, so <code>data-orbit-motion="bouncy"</code> gives it a small overshoot.
        </p>
        <CodeBlock>{`import { Link, useLocation } from "react-router-dom";

const { pathname } = useLocation();

<BottomNavigationItem active={pathname === "/codes"} render={<Link to="/codes" />}>
  <BottomNavigationIcon><Ticket /></BottomNavigationIcon>
  <BottomNavigationLabel>Codes</BottomNavigationLabel>
</BottomNavigationItem>`}</CodeBlock>
      </DocSection>

      <DocSection title="Safe area">
        <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
          The bar adds the bottom safe area (the home indicator) under its items and the side safe areas in landscape. It
          reads <code>--orbit-safe-bottom</code>, <code>--orbit-safe-left</code> and <code>--orbit-safe-right</code> from
          the <a href="/docs/web-view" className="underline underline-offset-4">web view helpers</a>, and falls back to{" "}
          <code>env(safe-area-inset-*)</code> without them. Either way the page needs{" "}
          <code>viewport-fit=cover</code> in its viewport meta tag.
        </p>
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          Put <code>&lt;BottomNavigationSpacer /&gt;</code> at the end of the page, with the same <code>variant</code> and{" "}
          <code>desktop</code> as the bar, so the last content can scroll out from under it.
        </p>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          While it is fixed and showing, the bar keeps its height, safe area included, in{" "}
          <code>--orbit-bottom-navigation-height</code> on <code>&lt;html&gt;</code>.{" "}
          <a href="/docs/components/toast" className="underline underline-offset-4">Toast</a> reads it to sit above the
          bar, and your own fixed elements can too.
        </p>
      </DocSection>

      <DocSection title="Glass off">
        <ComponentPreview code={`<BottomNavigation aria-label="Main" glass={false}>…</BottomNavigation>`}>
          <PhoneFrame label="Codes">
            <BottomNavigation aria-label="Main (solid)" glass={false} position="static" desktop="visible">
              <BottomNavigationItem>
                <BottomNavigationIcon>
                  <House />
                </BottomNavigationIcon>
                <BottomNavigationLabel>Home</BottomNavigationLabel>
              </BottomNavigationItem>
              <BottomNavigationItem active>
                <BottomNavigationIcon>
                  <Ticket />
                </BottomNavigationIcon>
                <BottomNavigationLabel>Codes</BottomNavigationLabel>
              </BottomNavigationItem>
              <BottomNavigationItem>
                <BottomNavigationIcon>
                  <Bell />
                  <BottomNavigationBadge>12</BottomNavigationBadge>
                </BottomNavigationIcon>
                <BottomNavigationLabel>Alerts</BottomNavigationLabel>
              </BottomNavigationItem>
            </BottomNavigation>
          </PhoneFrame>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="bottom-navigation" />

      <DocSection title="Usage">
        <CodeBlock>{`import {
  BottomNavigation,
  BottomNavigationItem,
  BottomNavigationIcon,
  BottomNavigationLabel,
  BottomNavigationBadge,
  BottomNavigationSpacer,
} from "@/components/glass-orbit/bottom-navigation"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "variant", type: '"bar" | "floating"', description: "on the bottom edge (default), or a glass pill above it" },
          { name: "position", type: '"fixed" | "sticky" | "static"', description: "default fixed to the bottom of the screen" },
          { name: "desktop", type: '"hidden" | "visible"', description: "default hidden from 768px up" },
          { name: "glass", type: "boolean", description: "default true; false gives a solid bar" },
          { name: "listClassName", type: "string", description: "classes for the row of items (the pill when floating)" },
          { name: "BottomNavigationItem active", type: "boolean", description: 'the current page; sets aria-current="page"' },
          { name: "BottomNavigationItem render", type: "ReactElement", description: "a link or your router's Link instead of a button" },
          { name: "BottomNavigationBadge", type: "children?: number | string, max?: number", description: "a count (99+ above max), or a dot with no children" },
          { name: "BottomNavigationSpacer", type: "variant, desktop", description: "space as tall as the bar, for the end of the page" },
        ]}
      />
    </DocPage>
  );
}
