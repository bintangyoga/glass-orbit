import * as React from "react";
import { Check, Copy, Download, Layers, Pause, Play, Search, X } from "lucide-react";
import {
  Illustration,
  downloadIllustration,
  illustrationAccents,
  illustrationScenes,
  illustrationToSvg,
  illustrations,
  searchIllustrations,
  type IllustrationInfo,
  type IllustrationName,
  type IllustrationVariant,
} from "@registry/illustration";
import { Button } from "@registry/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@registry/dialog";
import { ColorPicker, ColorPickerContent, ColorPickerSwatchTrigger } from "@registry/color-picker";
import { Input } from "@registry/input";
import { Tabs, TabsList, TabsTrigger } from "@registry/tabs";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection } from "@/components/doc-page";
import { cn } from "@/lib/utils";

const muted = "text-sm text-[var(--orbit-muted-foreground)]";
const card =
  "rounded-[calc(var(--orbit-radius)+0.25rem)] border border-[var(--orbit-border)] bg-[color-mix(in_srgb,var(--orbit-card)_70%,transparent)]";

const PRESETS = Object.keys(illustrationAccents) as (keyof typeof illustrationAccents)[];
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

/** The gallery's motion settings, passed to every card and scene tile. */
type MotionMode = "still" | "hover" | "always";
type MotionProps = { animate: boolean | "hover"; paused: boolean; speed: number };
const SPEEDS = [0.5, 1, 2] as const;
const motionProps = (mode: MotionMode, paused: boolean, speed: number): MotionProps => ({
  animate: mode === "still" ? false : mode === "hover" ? "hover" : true,
  paused,
  speed,
});

/** The dot shown on an accent chip. */
function AccentDot({ colors }: { colors?: readonly string[] }) {
  const background = !colors
    ? "linear-gradient(135deg, var(--orbit-primary), var(--orbit-gradient-highlight, var(--orbit-primary)))"
    : colors.length > 1
      ? `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`
      : colors[0];
  return <span aria-hidden className="size-3.5 shrink-0 rounded-full ring-1 ring-black/10" style={{ background }} />;
}

const chip = cn(
  "inline-flex h-11 shrink-0 cursor-[var(--orbit-cursor,pointer)] items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-colors md:h-9",
  "border-[var(--orbit-border)] text-[var(--orbit-foreground)] hover:bg-[var(--orbit-muted)]",
  "aria-pressed:border-[var(--orbit-primary)] aria-pressed:bg-[color-mix(in_srgb,var(--orbit-primary)_12%,transparent)]",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
);

/** The keywords of an illustration that a search matched, for "Matches: …". */
function matchedKeywords(item: IllustrationInfo, query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return item.keywords.filter((k) => words.some((w) => k.toLowerCase().includes(w))).slice(0, 4);
}

type CopyState = "idle" | "copied" | "failed";

/** Copy state that falls back to idle after a moment. */
function useCopy() {
  const [state, setState] = React.useState<CopyState>("idle");
  React.useEffect(() => {
    if (state === "idle") return;
    const t = setTimeout(() => setState("idle"), state === "copied" ? 1500 : 3000);
    return () => clearTimeout(t);
  }, [state]);
  const copy = React.useCallback(async (svg: SVGSVGElement | null) => {
    if (!svg) return;
    try {
      await navigator.clipboard.writeText(illustrationToSvg(svg));
      setState("copied");
    } catch {
      setState("failed");
    }
  }, []);
  return [state, copy] as const;
}

/** The labels of every scene of an illustration: "Main" first, then its extra scenes. */
function sceneLabels(name: IllustrationName) {
  return ["Main", ...(illustrationScenes[name] ?? [])];
}

/** The soft, primary-tinted look of the buttons that open the scenes viewer. */
const scenesButton = cn(
  "border border-[color-mix(in_srgb,var(--orbit-primary)_55%,transparent)] text-[var(--orbit-primary)]",
  "bg-[color-mix(in_srgb,var(--orbit-primary)_12%,transparent)] hover:bg-[color-mix(in_srgb,var(--orbit-primary)_20%,transparent)]",
  "hover:text-[var(--orbit-primary)]",
);

/** "6 scenes" on the corner of a card's picture (layers icon and "6" on phones and on the small mini spot cards). */
function ScenesBadge({ count, compact }: { count: number; compact?: boolean }) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute right-2 top-2 inline-flex h-6 items-center gap-1 rounded-full border px-2 text-[11px] font-medium tabular-nums",
        "border-[var(--orbit-border)] bg-[color-mix(in_srgb,var(--orbit-card)_85%,transparent)] text-[var(--orbit-muted-foreground)]",
      )}
    >
      <Layers aria-hidden className="size-3.5" />
      {count}
      <span className={compact ? "sr-only" : "max-md:sr-only"}> scenes</span>
    </span>
  );
}

function IllustrationCard({
  item,
  variant,
  accent,
  accent2,
  query,
  motion,
  onOpenScenes,
}: {
  item: IllustrationInfo;
  variant: IllustrationVariant;
  accent?: string;
  accent2?: string;
  query: string;
  motion?: MotionProps;
  onOpenScenes?: () => void;
}) {
  const ref = React.useRef<SVGSVGElement>(null);
  const [copyState, copy] = useCopy();
  const copied = copyState === "copied";
  const matches = matchedKeywords(item, query);
  const mini = variant === "mini-spot";
  const more = illustrationScenes[item.name]?.length ?? 0;
  const moreLabel = `See ${more} more ${more === 1 ? "scene" : "scenes"}`;
  const scenesIconButton = more > 0 && (
    <Button
      size="icon"
      variant="ghost"
      className={cn("size-11", scenesButton, !mini && "md:hidden", mini && "md:size-9")}
      aria-label={`${moreLabel} of ${item.label}`}
      onClick={onOpenScenes}
    >
      <Layers />
    </Button>
  );

  return (
    <li data-illustration-trigger className={cn(card, "flex flex-col gap-3 p-3", mini && "items-center text-center")}>
      <div
        className={cn(
          "relative flex w-full items-center justify-center rounded-[var(--orbit-radius)] bg-[color-mix(in_srgb,var(--orbit-muted)_45%,transparent)]",
          mini ? "aspect-square p-3" : "aspect-[4/3] p-2",
        )}
      >
        <Illustration
          ref={ref}
          name={item.name}
          variant={variant}
          accent={accent}
          accent2={accent2}
          {...motion}
          className={mini ? "size-16" : "h-auto w-full"}
        />
        {more > 0 && <ScenesBadge count={more + 1} compact={mini} />}
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-sm font-semibold text-[var(--orbit-foreground)]">{item.label}</p>
        {!mini && <p className="text-xs text-[var(--orbit-muted-foreground)]">{item.use}</p>}
        {matches.length > 0 && (
          <p className="text-xs text-[var(--orbit-muted-foreground)]">
            Matches: <span className="text-[var(--orbit-foreground)]">{matches.join(", ")}</span>
          </p>
        )}
      </div>
      {mini ? (
        <div className="flex flex-wrap justify-center gap-1">
          <Button
            size="icon"
            variant="ghost"
            className="size-11 md:size-9"
            aria-label={copied ? `Copied ${item.label}` : `Copy ${item.label} SVG`}
            onClick={() => copy(ref.current)}
          >
            {copied ? <Check /> : <Copy />}
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="size-11 md:size-9"
            aria-label={`Download ${item.label}`}
            onClick={() => ref.current && downloadIllustration(ref.current)}
          >
            <Download />
          </Button>
          {scenesIconButton}
        </div>
      ) : (
        <div className="flex gap-1">
          {/* Icon buttons on phones (as in the design), text buttons from 768px */}
          <Button
            size="sm"
            variant="ghost"
            className="h-11 w-11 px-0 md:h-8 md:w-auto md:px-3"
            aria-label={copied ? `Copied ${item.label}` : `Copy ${item.label} SVG`}
            onClick={() => copy(ref.current)}
          >
            {copied ? <Check /> : <Copy />}
            <span aria-hidden className="max-md:hidden">
              {copied ? "Copied" : copyState === "failed" ? "Couldn't copy" : "Copy SVG"}
            </span>
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-11 w-11 px-0 md:h-8 md:w-auto md:px-3"
            aria-label={`Download ${item.label}`}
            onClick={() => ref.current && downloadIllustration(ref.current)}
          >
            <Download />
            <span aria-hidden className="max-md:hidden">
              Download
            </span>
          </Button>
          {/* Phones: a third icon button; desktop: the full-width button below */}
          {scenesIconButton}
        </div>
      )}
      {!mini && more > 0 && (
        <Button size="sm" variant="ghost" className={cn("w-full max-md:hidden", scenesButton)} onClick={onOpenScenes}>
          <Layers />
          {moreLabel}
        </Button>
      )}
      <span aria-live="polite" className="sr-only">
        {copied ? `${item.label} SVG copied` : copyState === "failed" ? "Couldn't copy. Try Download instead." : ""}
      </span>
    </li>
  );
}

/** One scene in the viewer, with its own Copy SVG and Download. */
function SceneTile({
  name,
  scene,
  label,
  variant,
  accent,
  motion,
}: {
  name: IllustrationName;
  scene: number;
  label: string;
  variant: IllustrationVariant;
  accent?: string;
  motion?: MotionProps;
}) {
  const ref = React.useRef<SVGSVGElement>(null);
  const [copyState, copy] = useCopy();
  const copied = copyState === "copied";
  const mini = variant === "mini-spot";
  const main = scene === 0;
  const tileButton = "h-11 flex-1 px-0 md:h-8 md:px-2";

  return (
    <li
      data-illustration-trigger
      className={cn(
        card,
        "flex flex-col gap-2 p-2.5",
        main && "border-[var(--orbit-primary)] ring-1 ring-[var(--orbit-primary)]",
      )}
    >
      <div className="flex aspect-[4/3] w-full items-center justify-center rounded-[var(--orbit-radius)] bg-[color-mix(in_srgb,var(--orbit-muted)_45%,transparent)] p-1.5">
        <Illustration
          ref={ref}
          name={name}
          scene={scene}
          variant={variant}
          accent={accent}
          {...motion}
          className={mini ? "size-24 md:size-28" : "h-auto max-h-full w-full"}
        />
      </div>
      <div className="flex min-w-0 items-baseline justify-between gap-2 px-0.5">
        <p className="min-w-0 truncate text-sm font-semibold text-[var(--orbit-foreground)]">{label}</p>
        {main && <span className="shrink-0 text-xs text-[var(--orbit-muted-foreground)]">Default</span>}
      </div>
      <div className="flex gap-1.5">
        <Button
          size="sm"
          variant="outline"
          className={tileButton}
          aria-label={copied ? `Copied ${label}` : `Copy ${label} SVG`}
          onClick={() => copy(ref.current)}
        >
          {copied ? <Check /> : <Copy />}
          <span aria-hidden className="max-md:hidden">
            {copied ? "Copied" : copyState === "failed" ? "Couldn't copy" : "Copy SVG"}
          </span>
        </Button>
        <Button
          size="sm"
          variant="outline"
          className={tileButton}
          aria-label={`Download ${label}`}
          onClick={() => ref.current && downloadIllustration(ref.current)}
        >
          <Download />
          <span aria-hidden className="max-md:hidden">
            Download
          </span>
        </Button>
      </div>
      <span aria-live="polite" className="sr-only">
        {copied ? `${label} SVG copied` : copyState === "failed" ? "Couldn't copy. Try Download instead." : ""}
      </span>
    </li>
  );
}

/** Every scene of one illustration: a modal on desktop, a bottom sheet on phones. */
function ScenesViewer({
  item,
  open,
  onOpenChange,
  variant: pageVariant,
  accent,
  accentLabel,
  motion,
}: {
  item: IllustrationInfo | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  variant: IllustrationVariant;
  accent?: string;
  accentLabel: string;
  motion?: MotionProps;
}) {
  // Starts at the page's variant each time it opens; switching here leaves the page as it is.
  const [variant, setVariant] = React.useState(pageVariant);
  React.useEffect(() => {
    if (open) setVariant(pageVariant);
  }, [open, pageVariant]);

  const labels = item ? sceneLabels(item.name) : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg" className="md:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{item?.label}</DialogTitle>
          <DialogDescription>
            {labels.length} scenes of the same subject. Copy or download any of them.
          </DialogDescription>
        </DialogHeader>
        <div className="flex shrink-0 items-center justify-between gap-3">
          <Tabs value={variant} onValueChange={(v) => setVariant(v as IllustrationVariant)}>
            <TabsList aria-label="Variant" className="w-full md:w-fit">
              <TabsTrigger value="illustration" className="h-11 flex-1 md:h-auto">
                Illustration
              </TabsTrigger>
              <TabsTrigger value="mini-spot" className="h-11 flex-1 md:h-auto">
                Mini spot
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <p className="shrink-0 text-xs text-[var(--orbit-muted-foreground)] max-md:hidden">Accent: {accentLabel}</p>
        </div>
        <DialogBody>
          {item && (
            <ul aria-label={`${item.label} scenes`} className="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-3">
              {labels.map((label, scene) => (
                <SceneTile
                  key={`${item.name}-${scene}`}
                  name={item.name}
                  scene={scene}
                  label={label}
                  variant={variant}
                  accent={accent}
                  motion={motion}
                />
              ))}
            </ul>
          )}
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}

function Gallery() {
  const [query, setQuery] = React.useState("");
  const [variant, setVariant] = React.useState<IllustrationVariant>("illustration");
  const [preset, setPreset] = React.useState<string>("theme");
  const [custom, setCustom] = React.useState("#7c3aed");
  const [mode, setMode] = React.useState<MotionMode>("always");
  const [paused, setPaused] = React.useState(false);
  const [speed, setSpeed] = React.useState<number>(1);
  const motion = motionProps(mode, paused, speed);
  const nextSpeed = SPEEDS[(SPEEDS.indexOf(speed as (typeof SPEEDS)[number]) + 1) % SPEEDS.length];

  const [viewing, setViewing] = React.useState<IllustrationInfo | null>(null);
  const [viewerOpen, setViewerOpen] = React.useState(false);

  const accent = preset === "theme" ? undefined : preset === "custom" ? custom : preset;
  const accentLabel = preset === "theme" ? "Theme" : preset === "custom" ? `Custom (${custom})` : capital(preset);
  const results = React.useMemo(() => searchIllustrations(query), [query]);
  const q = query.trim();
  const noun = variant === "mini-spot" ? "mini spot" : "illustration";

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative md:max-w-[560px] md:flex-1">
          <Search
            aria-hidden
            className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-[var(--orbit-muted-foreground)]"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search: empty, error, cart, calendar…"
            aria-label="Search illustrations"
            className="h-11 pl-10"
          />
        </div>
        <Tabs value={variant} onValueChange={(v) => setVariant(v as IllustrationVariant)}>
          <TabsList aria-label="Variant" className="w-full md:w-fit">
            <TabsTrigger value="illustration" className="h-11 flex-1 md:h-auto">
              Illustration
            </TabsTrigger>
            <TabsTrigger value="mini-spot" className="h-11 flex-1 md:h-auto">
              Mini spot
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="space-y-2">
        <p id="accent-label" className="text-sm font-medium text-[var(--orbit-foreground)]">
          Accent
        </p>
        <div className="relative">
          <div
            role="group"
            aria-labelledby="accent-label"
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden"
          >
            <button type="button" className={chip} aria-pressed={preset === "theme"} onClick={() => setPreset("theme")}>
              <AccentDot /> Theme
            </button>
            {PRESETS.map((name) => (
              <button
                key={name}
                type="button"
                className={chip}
                aria-pressed={preset === name}
                onClick={() => setPreset(name)}
              >
                <AccentDot colors={illustrationAccents[name]} /> {capital(name)}
              </button>
            ))}
            <span
              className={cn(
                chip,
                "gap-2 pl-1.5",
                preset === "custom" &&
                  "border-[var(--orbit-primary)] bg-[color-mix(in_srgb,var(--orbit-primary)_12%,transparent)]",
              )}
            >
              <ColorPicker
                value={custom}
                onValueChange={(hex) => {
                  setCustom(hex);
                  setPreset("custom");
                }}
              >
                <ColorPickerSwatchTrigger
                  rainbow={preset !== "custom"}
                  aria-label="Custom accent colour"
                  className="size-8 md:size-6"
                />
                <ColorPickerContent title="Accent" />
              </ColorPicker>
              <button
                type="button"
                className="h-full cursor-[var(--orbit-cursor,pointer)] focus-visible:outline-none"
                aria-pressed={preset === "custom"}
                onClick={() => setPreset("custom")}
              >
                Custom
              </button>
            </span>
          </div>
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 -right-4 w-10 bg-gradient-to-l from-[var(--orbit-background)] to-transparent md:hidden"
          />
        </div>
      </div>

      <div className="space-y-2">
        <p id="motion-label" className="text-sm font-medium text-[var(--orbit-foreground)]">
          Motion
        </p>
        <div role="group" aria-labelledby="motion-label" className="flex flex-wrap items-center gap-2 md:gap-3">
          <Tabs value={mode} onValueChange={(v) => setMode(v as MotionMode)} className="max-md:flex-1">
            <TabsList aria-label="When illustrations move" className="w-full md:w-fit">
              <TabsTrigger value="still" className="h-11 flex-1 md:h-auto">
                Still
              </TabsTrigger>
              <TabsTrigger value="hover" className="h-11 flex-1 md:h-auto">
                On hover
              </TabsTrigger>
              <TabsTrigger value="always" className="h-11 flex-1 md:h-auto">
                Always
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <Button
            variant="outline"
            className="size-11 rounded-full px-0 md:h-9 md:w-auto md:px-4"
            disabled={mode === "still"}
            aria-pressed={paused}
            aria-label={paused ? "Play" : "Pause"}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? <Play /> : <Pause />}
            <span aria-hidden className="max-md:hidden">
              {paused ? "Play" : "Pause"}
            </span>
          </Button>
          {/* Phones: one button that steps through the speeds; from 768px: all three */}
          <Button
            variant="outline"
            className="h-11 min-w-[62px] rounded-full tabular-nums md:hidden"
            disabled={mode === "still"}
            aria-label={`Speed ${speed}×, change to ${nextSpeed}×`}
            onClick={() => setSpeed(nextSpeed)}
          >
            {speed}×
          </Button>
          <div className="flex items-center gap-2 max-md:hidden">
            <span id="speed-label" className={muted}>
              Speed
            </span>
            <Tabs value={String(speed)} onValueChange={(v) => setSpeed(Number(v))}>
              <TabsList aria-labelledby="speed-label">
                {SPEEDS.map((s) => (
                  <TabsTrigger key={s} value={String(s)} disabled={mode === "still"} className="tabular-nums">
                    {s}×
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        </div>
      </div>

      <p aria-live="polite" className={muted}>
        {q
          ? `${results.length} ${results.length === 1 ? "result" : "results"} for “${q}”`
          : `${illustrations.length} ${noun}s`}
      </p>

      {results.length > 0 ? (
        <ul
          className={cn(
            "grid gap-3",
            variant === "mini-spot" ? "grid-cols-3 md:grid-cols-4 lg:grid-cols-6" : "grid-cols-2 md:grid-cols-3",
          )}
        >
          {results.map((item) => (
            <IllustrationCard
              key={item.name}
              item={item}
              variant={variant}
              accent={accent}
              query={q}
              motion={motion}
              onOpenScenes={() => {
                setViewing(item);
                setViewerOpen(true);
              }}
            />
          ))}
        </ul>
      ) : (
        <div className={cn(card, "flex flex-col items-center gap-3 px-6 py-10 text-center")}>
          <Illustration name="no-results" accent={accent} className="h-auto w-full max-w-[200px]" />
          <p className="font-semibold text-[var(--orbit-foreground)]">No illustration matches “{q}”</p>
          <p className={muted}>Try a simpler word like empty, error, cart, calendar or user.</p>
          <Button variant="outline" onClick={() => setQuery("")}>
            <X /> Clear search
          </Button>
        </div>
      )}

      <ScenesViewer
        item={viewing}
        open={viewerOpen}
        onOpenChange={setViewerOpen}
        variant={variant}
        accent={accent}
        accentLabel={accentLabel}
        motion={motion}
      />
    </div>
  );
}

/** An empty state as it would sit in an app. */
function EmptyStateDemo() {
  return (
    <div className={cn(card, "flex w-full max-w-sm flex-col items-center gap-3 px-6 py-8 text-center")}>
      <Illustration name="empty-cart" className="h-auto w-full max-w-[180px]" />
      <p className="font-semibold text-[var(--orbit-foreground)]">Your cart is empty</p>
      <p className={muted}>Items you add show up here.</p>
      <Button>Browse products</Button>
    </div>
  );
}

function MiniDemo() {
  const rows: { name: IllustrationName; title: string; text: string }[] = [
    { name: "no-messages", title: "No messages yet", text: "Start a chat and it shows up here." },
    { name: "no-tasks", title: "Nothing to do", text: "New tasks land in this list." },
  ];
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {rows.map((row) => (
        <div key={row.name} className={cn(card, "flex items-center gap-3 p-3")}>
          <Illustration name={row.name} variant="mini-spot" className="size-12 shrink-0" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--orbit-foreground)]">{row.title}</p>
            <p className="text-xs text-[var(--orbit-muted-foreground)]">{row.text}</p>
          </div>
        </div>
      ))}
      <div className={cn(card, "flex items-center gap-2.5 self-center rounded-full py-2 pl-2 pr-4")}>
        <Illustration name="email-sent" variant="mini-spot" accent="green" className="size-8 shrink-0" />
        <span className="text-sm font-medium text-[var(--orbit-foreground)]">Invite sent</span>
      </div>
    </div>
  );
}

function SizesDemo() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-6">
      {[96, 64, 48, 32].map((size) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <Illustration name="no-results" variant="mini-spot" style={{ width: size, height: size }} />
          <span className="text-xs tabular-nums text-[var(--orbit-muted-foreground)]">{size}px</span>
        </div>
      ))}
    </div>
  );
}

const SCENE_COUNT = Object.keys(illustrationScenes).length;
const SCENE_NAMES = illustrations.filter((i) => illustrationScenes[i.name]?.length).map((i) => i.label);

/** Three ways to start the motion, side by side. */
function AnimationDemo() {
  const cell = "flex flex-col items-center gap-2 text-center";
  return (
    <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-3">
      <div className={cell}>
        <Illustration name="success" animate className="h-auto w-full max-w-[200px]" />
        <p className={muted}>animate</p>
      </div>
      <div data-illustration-trigger className={cell}>
        <Illustration name="no-results" animate="hover" className="h-auto w-full max-w-[200px]" />
        <p className={muted}>animate="hover" (hover or focus here)</p>
      </div>
      <div className={cell}>
        <Illustration name="email-sent" animate="in-view" loop={false} className="h-auto w-full max-w-[200px]" />
        <p className={muted}>animate="in-view", loop={"{false}"}</p>
      </div>
    </div>
  );
}

const MOTION_CSS = `/* Slow every illustration down, or speed it up */
:root { --orbit-illustration-speed: 0.8; }

/* Turn motion off for a part of the page, or the whole app */
<body data-orbit-motion="off">`;

const MOVE_CODE = `import { Move } from "@/components/glass-orbit/illustration-parts"

// In your own drawing: wrap a part to give it one of the built-in motions
<Move motion="spin" part="gear">
  <circle cx="120" cy="90" r="18" />
</Move>
// spin, swing, wiggle, bob, pulse, blink, pop, draw, sweep, rise, twinkle`;

const RECOLOUR = `/* Every illustration follows these, so one line recolours them all */
:root {
  --orbit-illustration-accent: #0090fe;    /* default: --orbit-primary */
  --orbit-illustration-accent-2: #7c3aed;  /* default: --orbit-gradient-highlight */
}`;

export default function IllustrationsPage() {
  return (
    <DocPage
      title="Illustrations"
      description="32 illustrations for empty states, dialogs, onboarding and status moments, each with a mini spot for small places and more scenes of the same subject. Each one can move, and you control when and how fast. Search, pick an accent, then copy the SVG or download it."
    >
      <DocSection title="Gallery">
        <p className={cn(muted, "mb-4")}>
          Search by any word, such as <em>pay</em>, <em>mail</em> or <em>offline</em>. Every illustration follows your
          theme until you pick an accent. Copy SVG and Download give you a plain file with the colours filled in, ready
          for Figma or any app. A card with a scenes badge has more scenes of the same subject: open them with See more
          scenes to copy or download any one. Motion sets when the illustrations move, and Pause and Speed try the
          controls that the <code>paused</code> and <code>speed</code> props give you.
        </p>
        <Gallery />
      </DocSection>

      <DocSection title="Mini spots">
        <p className={cn(muted, "mb-4")}>
          Each illustration has a mini spot: a square version with only the main object, so it still reads at 32 to
          96px in list rows, toasts and small cards. Use the full illustration from about 120px up.
        </p>
        <ComponentPreview
          code={`<Illustration name="no-results" variant="mini-spot" className="size-24" />
<Illustration name="no-results" variant="mini-spot" className="size-16" />
<Illustration name="no-results" variant="mini-spot" className="size-12" />
<Illustration name="no-results" variant="mini-spot" className="size-8" />`}
        >
          <SizesDemo />
        </ComponentPreview>
      </DocSection>

      <DocSection title="Scenes">
        <p className={cn(muted, "mb-4")}>
          An illustration can have 5 more scenes: the same subject in another moment, such as a folder with files, a
          stack of folders or a locked folder. Each scene has a mini spot too, and follows the same accent and theme.
          Pick one with <code>scene</code>: 0 is the main scene, 1 to 5 are the others.{" "}
          {SCENE_COUNT < illustrations.length &&
            `${SCENE_NAMES.join(", ").replace(/, ([^,]*)$/, " and $1")} have their scenes so far; the others follow.`}
        </p>
        <CodeBlock>{`<Illustration name="folder" scene={2} />
<Illustration name="folder" scene={2} variant="mini-spot" className="size-12" />`}</CodeBlock>
        <p className={cn(muted, "mt-3")}>
          <code>illustrationScenes</code> lists the labels of each illustration's extra scenes, as shown under Search
          keywords below.
        </p>
      </DocSection>

      <DocSection title="In context">
        <p className={cn(muted, "mb-4")}>
          An illustration on top of an empty state, and mini spots in list rows and a toast. Keep the text short, and
          give people one clear next step.
        </p>
        <div className="space-y-4">
          <ComponentPreview
            code={`<div className="flex flex-col items-center gap-3 text-center">
  <Illustration name="empty-cart" className="w-full max-w-[180px]" />
  <p className="font-semibold">Your cart is empty</p>
  <p className="text-sm text-muted-foreground">Items you add show up here.</p>
  <Button>Browse products</Button>
</div>`}
          >
            <EmptyStateDemo />
          </ComponentPreview>
          <ComponentPreview
            code={`<div className="flex items-center gap-3">
  <Illustration name="no-messages" variant="mini-spot" className="size-12" />
  <div>
    <p className="text-sm font-semibold">No messages yet</p>
    <p className="text-xs text-muted-foreground">Start a chat and it shows up here.</p>
  </div>
</div>

<Illustration name="email-sent" variant="mini-spot" accent="green" className="size-8" />`}
          >
            <MiniDemo />
          </ComponentPreview>
        </div>
      </DocSection>

      <DocSection title="Installation">
        <CodeBlock>{`npx glass-orbit add illustration`}</CodeBlock>
        <p className={cn(muted, "mt-3")}>
          This copies three files: <code>illustration.tsx</code> with the main drawings,{" "}
          <code>illustration-scenes.tsx</code> with the extra scenes, and <code>illustration-parts.tsx</code> with the
          pieces both share. It needs no other package.
        </p>
      </DocSection>

      <DocSection title="Usage">
        <CodeBlock>{`import { Illustration } from "@/components/glass-orbit/illustration"

<Illustration name="no-results" className="w-48" />
<Illustration name="empty-cart" variant="mini-spot" className="size-12" />
<Illustration name="success" accent="green" title="Payment received" />`}</CodeBlock>
        <p className={cn(muted, "mt-3")}>
          Size it with <code>className</code> or <code>width</code>. Without <code>title</code> the illustration is
          hidden from screen readers, which is right when the text next to it already says the same thing.
        </p>
      </DocSection>

      <DocSection title="Recolour">
        <p className={cn(muted, "mb-4")}>
          The illustrations use your theme's primary colour and gradient by default, and pick their surfaces and lines
          from the theme too, so they work in light and dark mode. Pass <code>accent</code> with a preset name (blue,
          green, red, orange, grey, ocean, sunset, emerald or aurora) or any CSS colour. <code>accent2</code> sets the
          second colour of the gradient. To change all of them at once, set these variables in your global CSS.
        </p>
        <CodeBlock>{RECOLOUR}</CodeBlock>
      </DocSection>

      <DocSection title="Animation">
        <p className={cn(muted, "mb-4")}>
          Add <code>animate</code> and the illustration moves: the main object floats and its details move on their
          own, like a gear that turns or a check that draws itself. It loops by default. <code>animate="hover"</code>{" "}
          plays while the pointer is over it or it has focus, and <code>animate="in-view"</code> plays once it is on
          screen. Without <code>animate</code> nothing moves and no extra CSS is added.
        </p>
        <ComponentPreview
          code={`<Illustration name="success" animate />
<Illustration name="no-results" animate="hover" />
<Illustration name="email-sent" animate="in-view" loop={false} />`}
        >
          <AnimationDemo />
        </ComponentPreview>
        <p className={cn(muted, "my-4")}>
          <code>loop={"{false}"}</code> plays the entrance once and stops in the rest pose. <code>paused</code> holds
          the current frame, and <code>speed</code> scales every motion (2 is twice as fast). For hover on a whole card,
          put <code>data-illustration-trigger</code> on the card, as this page's gallery does; otherwise the parent
          element is used. Motion stops for people who ask for reduced motion, and you can switch it off or change its
          speed everywhere with CSS.
        </p>
        <CodeBlock>{MOTION_CSS}</CodeBlock>
        <p className={cn(muted, "my-4")}>
          The SVG carries <code>data-state</code> (idle, playing or paused) for your own styles, and each moving part
          has <code>data-part</code> and <code>data-motion</code>, so you can restyle or retime one part. A downloaded
          SVG of an animated illustration keeps its motion and always plays.
        </p>
        <CodeBlock>{MOVE_CODE}</CodeBlock>
      </DocSection>

      <DocSection title="Search keywords">
        <p className={cn(muted, "mb-4")}>
          Every illustration has 10 or more keywords, so people find it by what they mean, not by its exact name.{" "}
          <code>searchIllustrations</code> is the same search this page uses: each word has to match the name, label,
          use or a keyword, and whole words rank first. <code>illustrationScenes</code> gives the labels of each
          illustration's extra scenes, scene 1 first, for your own pickers.
        </p>
        <CodeBlock>{`import { illustrations, illustrationScenes, searchIllustrations } from "@/components/glass-orbit/illustration"

searchIllustrations("pay")
// → success, no-payments, error, …

illustrations.find((i) => i.name === "inbox-zero")?.keywords
// → ["inbox", "email", "mail", "tray", "inbox zero", …]

illustrationScenes.folder
// → ["With files", "Stack of folders", "Searching a folder", "New folder", "Locked folder"]`}</CodeBlock>
      </DocSection>

      <DocSection title="Copy and download">
        <p className={cn(muted, "mb-4")}>
          <code>illustrationToSvg</code> turns a rendered illustration into a standalone SVG string, with the theme
          colours filled in as real values, and <code>downloadIllustration</code> saves it as a file. Both run in the
          browser. A scene's file is named after it, such as <code>folder-scene-2.svg</code>.
        </p>
        <CodeBlock>{`const ref = useRef<SVGSVGElement>(null)

<Illustration ref={ref} name="upload" accent="ocean" />
<Button onClick={() => navigator.clipboard.writeText(illustrationToSvg(ref.current!))}>Copy SVG</Button>
<Button onClick={() => downloadIllustration(ref.current!)}>Download</Button>`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "name", type: "IllustrationName", description: "which drawing; see the gallery for all 32" },
          { name: "variant", type: '"illustration" | "mini-spot"', description: "default illustration (240 × 180); mini-spot is square, for 32 to 96px" },
          { name: "scene", type: "number", description: "default 0. 0 is the main scene; 1 to 5 show the same subject in another moment" },
          { name: "accent", type: "string", description: "a preset name or any CSS colour; default the theme's primary" },
          { name: "accent2", type: "string", description: "the gradient's second colour; default the preset's, or a tint of accent" },
          { name: "title", type: "string", description: "accessible name; without it the illustration is decorative" },
          { name: "animate", type: 'boolean | "hover" | "in-view"', description: "default false. true plays now; hover plays on hover or focus; in-view plays once on screen" },
          { name: "loop", type: "boolean", description: "default true. false plays the entrance once and rests" },
          { name: "paused", type: "boolean", description: "default false. holds the current frame" },
          { name: "speed", type: "number", description: "default 1. 2 is twice as fast, 0.5 half as fast" },
        ]}
      />
    </DocPage>
  );
}
