import { BrandPicker } from "@/components/brand-picker";
import { CodeBlock, DocPage, DocSection } from "@/components/doc-page";

export default function ThemingPage() {
  return (
    <DocPage
      title="Theming"
      description="Glass Orbit uses CSS variables for full color customization. Rebrand with one variable, or create your own theme with a JSON file."
    >
        <DocSection id="brand" title="Use your brand color">
          <p className="text-sm text-[var(--orbit-muted-foreground)] mb-4">
            Set one variable after the Glass Orbit theme in your global CSS. Primary, focus ring,
            accent and the glass gradient are all derived from it, in light and dark mode.
            Try it on this page:
          </p>
          <BrandPicker />
          <CodeBlock className="mt-4" title="globals.css">{`/* globals.css, after the glass-orbit theme block */
:root {
  --orbit-brand: #e11d48;
}`}</CodeBlock>
          <p className="text-sm text-[var(--orbit-muted-foreground)] mt-4 mb-2">
            Or put it in a theme file and apply it. The file can be this small:
          </p>
          <CodeBlock>{`// brand.json
{ "brand": "#e11d48" }

npx glass-orbit theme apply brand.json`}</CodeBlock>
          <p className="text-sm text-[var(--orbit-muted-foreground)] mt-4">
            Any single color can still be set on its own, for example{" "}
            <code>--orbit-primary-foreground</code> for text on the brand color,{" "}
            <code>--orbit-overlay</code> for the backdrop behind sheets,{" "}
            <code>--orbit-surface-opacity</code> for how solid sheets and menus are (0 to 1), or{" "}
            <code>--orbit-shadow</code> for shadow color. Components use no fixed colors of their own.
          </p>
          <p className="text-sm text-[var(--orbit-muted-foreground)] mt-4">
            Dialogs and sheets have their own edge, so they stand out from the page in dark mode:{" "}
            <code>--orbit-dialog-border</code> for the border and{" "}
            <code>--orbit-dialog-highlight-opacity</code> for the light line along the top (0 to 1).
            The dark theme sets them to <code>#3a3a66</code> and <code>0.18</code>. Left unset, as in
            light mode, they use <code>--orbit-border</code> and{" "}
            <code>--orbit-highlight-opacity</code>.
          </p>
          <p className="text-sm text-[var(--orbit-muted-foreground)] mt-4">
            Illustrations have four dark mode colors of their own:{" "}
            <code>--orbit-illustration-surface</code>, <code>--orbit-illustration-muted</code>,{" "}
            <code>--orbit-illustration-line</code> and <code>--orbit-illustration-ink</code>. The dark
            theme sets them to <code>#1e1e34</code>, <code>#32325a</code>, <code>#565688</code> and{" "}
            <code>#a8a8d0</code>, so panels and outlines stand out from the page. Left unset, as in
            light mode, they are mixed from <code>--orbit-background</code> and{" "}
            <code>--orbit-foreground</code> as before.
          </p>
          <p className="text-sm text-[var(--orbit-muted-foreground)] mt-4">
            Every control that can be pressed (buttons, tabs, switches, checkboxes, menu items,
            select and date triggers, calendar days) shows the pointer cursor on hover, and no
            pointer when disabled. For the operating system&apos;s arrow everywhere instead, set{" "}
            <code>--orbit-cursor: default</code> in <code>:root</code>. One control can still take a{" "}
            <code>cursor-*</code> class of its own.
          </p>
          <p className="text-sm text-[var(--orbit-muted-foreground)] mt-4">
            Animations are customizable the same way. See{" "}
            <a href="/docs/motion" className="text-[var(--orbit-foreground)] underline underline-offset-4">
              Motion
            </a>{" "}
            for the bouncy preset and the timing variables.
          </p>
        </DocSection>

        <DocSection id="volume" title="Volume and sheen">
          <p className="text-sm text-[var(--orbit-muted-foreground)] mb-4">
            Surfaces and controls have depth. Cards, menus, popovers, toasts and the floating bottom
            nav get a rim that is light along the top and fades into the border, a soft glow inside,
            and glass gets a sheen from the top left. Filled buttons and active controls (checkbox,
            radio, switch, segmented tabs, calendar day, current page) look raised, and scrolling
            lists fade where they are cut off. Every value is derived from{" "}
            <code>--orbit-highlight-opacity</code> and <code>--orbit-inner-shadow</code>, so your
            theme needs nothing new: light stays subtle, dark is deeper.
          </p>
          <CodeBlock title="globals.css">{`:root {
  --orbit-rim-strength: 48%;   /* how much the tint colours the rim */
  --orbit-sheen: 0.65;         /* sheen opacity on glass */
  --orbit-sheen-angle: 155deg;
  --orbit-volume-glow: 45%;    /* coloured shadow under raised buttons */
  --orbit-fade-size: 1rem;     /* length of the fade on cut-off content */
}`}</CodeBlock>
          <p className="text-sm text-[var(--orbit-muted-foreground)] mt-4">
            Button and control shadows are sized in <code>em</code>, so small and large buttons have
            the same proportions. To turn it all off, for the whole app or one part of it, set{" "}
            <code>data-orbit-depth="flat"</code> on <code>&lt;html&gt;</code> or any wrapper. It
            also steps back by itself for <code>prefers-reduced-transparency</code> (no sheen) and{" "}
            <code>prefers-contrast: more</code> (solid rim). Focus rings stay visible on every raised
            control. The styles come with each component, from the <code>depth</code> registry item.
          </p>
        </DocSection>

        <DocSection id="custom-themes" title="Custom Themes">
          <p className="text-sm text-[var(--orbit-muted-foreground)] mb-4">
            Create a JSON file with your theme definition:
          </p>
          <CodeBlock title="my-theme.json">{`{
  "name": "my-theme",
  "colors": {
    "background": "#0a0a0f",
    "foreground": "#fafafa",
    "primary": "#3087ed",
    "primary-foreground": "#ffffff",
    "border": "#1e1e3a",
    "ring": "#3087ed"
  },
  "gradient": {
    "gradient": "#3087ed",
    "gradient-highlight": "#3dc3fb",
    "gradient-shadow": "#015ecb",
    "gradient-opacity": 0.6,
    "glow-intensity": 0.3
  },
  "depth": {
    "highlight": "#ffffff",
    "highlight-opacity": 0.08,
    "inner-shadow": 0.3,
    "inner-gradient-direction": "to-bottom"
  },
  "radius": "0.75rem"
}`}</CodeBlock>
          <p className="text-sm text-[var(--orbit-muted-foreground)] mt-4 mb-2">
            Or answer a few prompts and let the CLI write the file, then apply it to your global CSS:
          </p>
          <CodeBlock>{`npx glass-orbit theme generate
npx glass-orbit theme apply glass-orbit-theme-my-theme.json`}</CodeBlock>
        </DocSection>

        <DocSection title="Gradient Settings">
          <div className="text-sm text-[var(--orbit-muted-foreground)] space-y-2">
            <p><strong className="text-[var(--orbit-foreground)]">gradient</strong> — main gradient color used for the glass shine line</p>
            <p><strong className="text-[var(--orbit-foreground)]">gradient-highlight</strong> — lighter version for reflections</p>
            <p><strong className="text-[var(--orbit-foreground)]">gradient-shadow</strong> — darker version for depth and glow</p>
            <p><strong className="text-[var(--orbit-foreground)]">gradient-opacity</strong> — visibility of the shine line (0-1)</p>
            <p><strong className="text-[var(--orbit-foreground)]">glow-intensity</strong> — how far the primary button lifts off the page (0-1). 0 gives a flat button with only a 1px contact shadow</p>
          </div>
        </DocSection>

        <DocSection title="Included Presets">
          <div className="grid grid-cols-2 gap-3">
            {[
              { name: "Glass Orbit Dark", color: "#3087ed", desc: "Cyan-blue on dark" },
              { name: "Glass Orbit Light", color: "#0090fe", desc: "Blue on white" },
              { name: "Ocean Night", color: "#06b6d4", desc: "Teal on deep blue" },
              { name: "Sunset Ember", color: "#f97316", desc: "Orange on warm dark" },
              { name: "Emerald Dream", color: "#10b981", desc: "Emerald on dark green" },
            ].map((t) => (
              <div
                key={t.name}
                className="rounded-[var(--orbit-radius)] border border-[var(--orbit-border)] bg-[var(--orbit-card)] p-4"
              >
                <div className="flex items-center gap-2 mb-1">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ background: t.color }}
                  />
                  <span className="text-sm font-medium text-[var(--orbit-foreground)]">
                    {t.name}
                  </span>
                </div>
                <span className="text-xs text-[var(--orbit-muted-foreground)]">
                  {t.desc}
                </span>
              </div>
            ))}
          </div>
        </DocSection>
    </DocPage>
  );
}
