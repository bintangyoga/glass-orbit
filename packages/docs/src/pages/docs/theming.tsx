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
            <code>--orbit-overlay</code> for the backdrop behind sheets (half as strong behind a side drawer, or set{" "}
            <code>--orbit-drawer-overlay</code>),{" "}
            <code>--orbit-surface-opacity</code> for how solid sheets and menus are (0 to 1), or{" "}
            <code>--orbit-shadow</code> for shadow color. Cards have no drop shadow; set{" "}
            <code>--orbit-card-shadow</code> to its strength, for example <code>25%</code>, to turn one on. Components use no fixed colors of their own.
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

        <DocSection id="fields" title="Fields">
          <p className="text-sm text-[var(--orbit-muted-foreground)] mb-4">
            Every text field, picker and select, from Input and Date Picker to Number Field and Tag Input, shares one
            look: near white with a clear border in light mode, a little lighter than the page in dark mode.
            A grey field with muted text is disabled; the same grey with normal text is read-only. The border gets a
            little darker on hover (lighter in dark mode), unless the field is disabled, read-only, in error or has the
            focus. Six optional variables change it for every field at once. The theme does not set them; left unset,
            fields mix their colors from the theme.
          </p>
          <div className="text-sm text-[var(--orbit-muted-foreground)] space-y-2">
            <p><code>--orbit-field</code>: the fill. Default 1% of the foreground on the background, 7% in dark mode. <code>variant="solid"</code> does not use it and stays the page color</p>
            <p><code>--orbit-field-border</code>: the border. Default 36% of the foreground on <code>--orbit-input</code>, 18% in dark mode. Focus and errors keep their own colors</p>
            <p><code>--orbit-field-disabled</code>: the fill of a disabled field. Default 7% of the foreground on the background, 2.5% in dark mode</p>
            <p><code>--orbit-field-disabled-border</code>: its border. Default <code>--orbit-border</code></p>
            <p><code>--orbit-field-readonly</code>: the fill of a read-only field. Default the same as a disabled one</p>
            <p><code>--orbit-field-hover</code>: how much of the foreground the border takes on hover. Default <code>20%</code>; <code>0%</code> turns it off</p>
          </div>
          <p className="text-sm text-[var(--orbit-muted-foreground)] mt-4 mb-2">
            A value in <code>:root</code> holds in dark mode too, so set it in <code>.dark</code> as well when the two
            differ. To get the earlier grey fill and softer border back in light mode, add this after the theme block:
          </p>
          <CodeBlock title="globals.css">{`:root,
.dark {
  --orbit-field: color-mix(in srgb, var(--orbit-foreground) 7%, var(--orbit-background));
  --orbit-field-border: color-mix(in srgb, var(--orbit-foreground) 18%, var(--orbit-input));
}`}</CodeBlock>
          <p className="text-sm text-[var(--orbit-muted-foreground)] mt-4">
            In light mode a ready and a disabled field then have the same fill again. For one field, set the variable
            on it: <code>{`<Input className="[--orbit-field:transparent]" />`}</code> works in both modes, while a{" "}
            <code>bg-*</code> or <code>border-*</code> color class does not reach dark mode.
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
  "radius": "0.5rem"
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

        <DocSection title="Shape">
          <div className="text-sm text-[var(--orbit-muted-foreground)] space-y-2">
            <p>
              Set <code>data-orbit-shape="pill"</code> on <code>&lt;html&gt;</code> (or any parent) and buttons, fields,
              tabs, pagination, list rows, checkboxes and badges turn fully round. Without it they follow{" "}
              <code>--orbit-radius</code>. Cards, dialogs, popovers, toasts and tables keep their corners.
            </p>
            <p>
              A component's own <code>shape</code> prop wins: <code>&lt;Button shape="rounded" /&gt;</code> stays
              rounded inside a pill app. The Orbit panel has a Shape control to try it.
            </p>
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
