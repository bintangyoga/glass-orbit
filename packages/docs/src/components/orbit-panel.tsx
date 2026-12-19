import { type CSSProperties, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, SlidersHorizontal } from "lucide-react";
import { Button } from "@registry/button";
import { ColorPicker, ColorPickerContent, ColorPickerSwatchTrigger } from "@registry/color-picker";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@registry/popover";
import { Switch } from "@registry/switch";
import { Tabs, TabsList, TabsTrigger } from "@registry/tabs";
import {
  CONTROL_LABELS,
  DEFAULT_RADIUS,
  RADII,
  moveControl,
  setOrbit,
  togglePinned,
  useOrbit,
  type ControlId,
  type MotionPreset,
  type OrbitSettings,
} from "@/lib/orbit-settings";
import { cn } from "@/lib/utils";

const SWATCHES = ["#0090fe", "#e11d48", "#16a34a", "#f97316", "#7c3aed"];

/** A round colour button. 44px on phones, 32px from md up. */
function Swatch({ color, selected, onPick }: { color: string; selected: boolean; onPick: () => void }) {
  return (
    <button
      type="button"
      aria-label={`Brand ${color}`}
      aria-pressed={selected}
      onClick={onPick}
      className="brand-swatch size-11 shrink-0 cursor-[var(--orbit-cursor,pointer)] rounded-full border-2 border-[var(--orbit-border)] aria-pressed:border-[var(--orbit-foreground)] md:size-8"
      style={{ background: color, "--swatch": color } as CSSProperties}
    />
  );
}

/** One control, as it shows in the panel and (compact) in the toolbar. */
function Control({ id, settings, compact }: { id: ControlId; settings: OrbitSettings; compact?: boolean }) {
  const label = CONTROL_LABELS[id];
  switch (id) {
    case "motion":
      return (
        <Tabs size="sm" value={settings.motion} onValueChange={(value) => setOrbit({ motion: value as MotionPreset })}>
          <TabsList aria-label="Motion" className="w-fit">
            <TabsTrigger value="default">Default</TabsTrigger>
            <TabsTrigger value="bouncy">Bouncy</TabsTrigger>
          </TabsList>
        </Tabs>
      );
    case "brand": {
      const brand = settings.brand ?? SWATCHES[0];
      const custom = settings.brand !== null && !SWATCHES.includes(settings.brand);
      const shown = compact ? SWATCHES.slice(0, 4) : SWATCHES;
      return (
        <div className="flex items-center gap-1.5">
          {shown.map((color) => (
            <Swatch
              key={color}
              color={color}
              selected={brand === color}
              onPick={() => setOrbit({ brand: color === SWATCHES[0] ? null : color })}
            />
          ))}
          <ColorPicker value={brand} onValueChange={(hex) => setOrbit({ brand: hex === SWATCHES[0] ? null : hex })}>
            <ColorPickerSwatchTrigger
              aria-label="Pick any brand colour"
              rainbow={!custom}
              data-custom={custom ? "" : undefined}
              className="brand-swatch border-2 border-[var(--orbit-border)] data-[custom]:border-[var(--orbit-foreground)] md:size-8"
              style={{ "--swatch": brand } as CSSProperties}
            />
            <ColorPickerContent title="Brand colour" swatches={SWATCHES} />
          </ColorPicker>
        </div>
      );
    }
    case "radius":
      return (
        <Tabs size="sm" value={String(settings.radius)} onValueChange={(value) => setOrbit({ radius: Number(value) })}>
          <TabsList aria-label="Radius in pixels" className="w-fit">
            {RADII.map((radius) => (
              <TabsTrigger key={radius} value={String(radius)} className="px-2.5">
                {radius}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      );
    case "shape":
      return (
        <Tabs size="sm" value={settings.shape} onValueChange={(value) => setOrbit({ shape: value === "pill" ? "pill" : "rounded" })}>
          <TabsList aria-label="Shape" className="w-fit">
            <TabsTrigger value="rounded" className="px-2.5">
              Rounded
            </TabsTrigger>
            <TabsTrigger value="pill" className="px-2.5">
              Pill
            </TabsTrigger>
          </TabsList>
        </Tabs>
      );
    case "glass":
      return <Switch aria-label={label} checked={settings.glass} onCheckedChange={(glass) => setOrbit({ glass })} />;
    case "dark":
      return <Switch aria-label={label} checked={settings.dark} onCheckedChange={(dark) => setOrbit({ dark })} />;
    case "phone":
      return <Switch aria-label={label} checked={settings.phone} onCheckedChange={(phone) => setOrbit({ phone })} />;
  }
}

const HINTS: Record<ControlId, string> = {
  motion: "How sheets, menus and tabs move",
  brand: "Sets --orbit-brand",
  radius: `Corner size in px (theme default ${DEFAULT_RADIUS})`,
  shape: "Sets data-orbit-shape: a shape prop on a component still wins",
  glass: "Only on components that support it so far",
  dark: "Light or dark theme",
  phone: "Preview cards open on the Phone tab",
};

function PanelRows({ settings }: { settings: OrbitSettings }) {
  return (
    <ul className="space-y-1">
      {settings.order.map((id) => (
        <li
          key={id}
          // Brand has six swatches: on its own line so the hint is not squeezed on phones
          className={cn("flex min-h-11 gap-3 py-1", id === "brand" ? "flex-col md:flex-row md:items-center md:justify-between" : "items-center justify-between")}
        >
          <div className="min-w-0">
            <p className="text-sm font-medium">{CONTROL_LABELS[id]}</p>
            <p className="truncate text-xs text-[var(--orbit-muted-foreground)]">{HINTS[id]}</p>
          </div>
          <Control id={id} settings={settings} />
        </li>
      ))}
    </ul>
  );
}

function CustomizeRows({ settings }: { settings: OrbitSettings }) {
  const arrow =
    "inline-flex size-11 cursor-[var(--orbit-cursor,pointer)] items-center justify-center rounded-[var(--orbit-radius)] text-[var(--orbit-muted-foreground)] hover:bg-[var(--orbit-secondary)] hover:text-[var(--orbit-foreground)] disabled:pointer-events-none disabled:opacity-40 md:size-8 [&_svg]:size-4";
  return (
    <ul className="space-y-2">
      {settings.order.map((id, index) => (
        <li
          key={id}
          className="flex min-h-11 items-center gap-1 rounded-[var(--orbit-radius)] border border-[var(--orbit-border)] bg-[var(--orbit-background)] pl-3 pr-1"
        >
          <span className="min-w-0 flex-1 truncate text-sm font-medium">{CONTROL_LABELS[id]}</span>
          <button
            type="button"
            className={arrow}
            aria-label={`Move ${CONTROL_LABELS[id]} up`}
            disabled={index === 0}
            onClick={() => moveControl(id, -1)}
          >
            <ArrowUp aria-hidden />
          </button>
          <button
            type="button"
            className={arrow}
            aria-label={`Move ${CONTROL_LABELS[id]} down`}
            disabled={index === settings.order.length - 1}
            onClick={() => moveControl(id, 1)}
          >
            <ArrowDown aria-hidden />
          </button>
          <Switch
            aria-label={`Show ${CONTROL_LABELS[id]} in the toolbar`}
            checked={settings.pinned.includes(id)}
            onCheckedChange={() => togglePinned(id)}
            className="mx-2"
          />
        </li>
      ))}
    </ul>
  );
}

/**
 * The Orbit panel: one button in the bottom right corner of every docs page. It opens a sheet on
 * phones and a popover from 768px up, with motion, brand colour, radius, glass, dark mode and the
 * phone preview for every preview on the page. "Customize" pins the controls you use to a toolbar
 * that stays on screen, in the order you set.
 */
export function OrbitPanel() {
  const settings = useOrbit();
  const [editing, setEditing] = useState(false);
  // The saved toolbar differs from the server render, so it shows after hydration.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const pinned = settings.order.filter((id) => settings.pinned.includes(id));

  return (
    <>
      {mounted && pinned.length > 0 && (
        <div
          role="toolbar"
          aria-label="Orbit toolbar"
          className={cn(
            "fixed z-40 flex items-center gap-3 overflow-x-auto rounded-2xl border border-[var(--orbit-border)] p-2",
            "bg-[color-mix(in_srgb,var(--orbit-card)_92%,transparent)] backdrop-blur-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            "shadow-[0_10px_28px_-8px_color-mix(in_srgb,var(--orbit-shadow,#000)_35%,transparent)]",
            // Phones: from the left edge to the button. md and up: centred at the bottom.
            "bottom-[calc(1rem+var(--orbit-safe-bottom,0px))] left-4 right-[5.25rem]",
            "md:left-1/2 md:right-auto md:max-w-[calc(100vw-12rem)] md:-translate-x-1/2",
          )}
        >
          {pinned.map((id) => (
            <div key={id} className="shrink-0">
              <Control id={id} settings={settings} compact />
            </div>
          ))}
        </div>
      )}

      <Popover onOpenChange={(open) => !open && setEditing(false)}>
        <PopoverTrigger
          render={
            <Button
              shape="pill"
              size="icon"
              aria-label="Orbit panel: motion, colour and more"
              className="fixed bottom-[calc(1rem+var(--orbit-safe-bottom,0px))] right-4 z-40 size-12 md:size-12"
            />
          }
        >
          <SlidersHorizontal aria-hidden />
        </PopoverTrigger>
        <PopoverContent side="top" align="end" className="md:w-[22rem]">
          <div className="mb-3 flex items-center justify-between gap-3 pr-10 md:pr-0">
            <PopoverTitle>{editing ? "Customize toolbar" : "Orbit"}</PopoverTitle>
            <Button size="sm" variant={editing ? "default" : "ghost"} onClick={() => setEditing(!editing)}>
              {editing ? "Done" : "Customize"}
            </Button>
          </div>
          {editing && (
            <p className="mb-3 text-xs text-[var(--orbit-muted-foreground)]">
              Pin the controls you use most. They show in a bar that stays on every page.
            </p>
          )}
          {editing ? <CustomizeRows settings={settings} /> : <PanelRows settings={settings} />}
        </PopoverContent>
      </Popover>
    </>
  );
}
