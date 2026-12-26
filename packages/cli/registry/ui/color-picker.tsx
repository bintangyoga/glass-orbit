"use client";

import * as React from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { cva, type VariantProps } from "class-variance-authority";
import { ChevronsUpDown, Pipette } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  type PopoverContentProps,
} from "./popover";

/**
 * glass-orbit ColorPicker
 *
 * A colour picker in glass: a saturation/brightness area, a hue slider, a hex
 * field (or R, G, B), the browser's eyedropper where it has one, and preset
 * swatches. A bottom sheet on phones, a glass panel by the trigger from the md
 * breakpoint (768px) up.
 *
 * <ColorPicker value={brand} onValueChange={setBrand}>
 *   <ColorPickerTrigger />
 *   <ColorPickerContent title="Brand colour" swatches={["#3087ed", "#e11d48", "#16a34a"]} />
 * </ColorPicker>
 *
 * ColorPickerContent with no children shows every part. Pick your own:
 *
 * <ColorPickerContent title="Brand colour">
 *   <ColorPickerArea />
 *   <ColorPickerHue />
 *   <div className="flex gap-2">
 *     <ColorPickerEyeDropper />
 *     <ColorPickerInput formats={["hex"]} />
 *   </div>
 *   <ColorPickerSwatches colors={presets} />
 * </ColorPickerContent>
 *
 * `inline` drops the popover, so the parts sit straight in your page.
 * onValueChange fires while dragging (for live previews); onValueCommit fires
 * once the pointer or key is let go, a swatch is picked or the field is left.
 * Values are 6-digit hex strings, e.g. "#3087ed".
 *
 * Everything works from the keyboard: arrows move the area thumb (saturation
 * left and right, brightness up and down) and the hue thumb; Shift moves 10x.
 *
 * Name your swatches for screen readers with { color, label }, and change every built-in
 * word with `labels` on ColorPicker:
 *
 * <ColorPicker labels={{ hue: "Rona", swatches: "Pilihan" }}>
 *   <ColorPickerTrigger />
 *   <ColorPickerContent title="Warna merek" swatches={[{ color: "#3087ed", label: "Biru" }]} />
 * </ColorPicker>
 *
 * Inside a Field it takes the label, hint, error, invalid and disabled state.
 *
 * Built on the glass-orbit Popover (Base UI Popover).
 *
 * @see https://orbit.bintangyoga.dev/docs/components/color-picker
 */

// ── Colour maths ──
export type Rgb = { r: number; g: number; b: number };
/** h 0-360, s and v 0-1 */
export type Hsv = { h: number; s: number; v: number };

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));

/** "#abc", "abc", "#aabbcc" or "aabbcc" to "#aabbcc"; null if it is not a hex colour. */
function normalizeHex(input: string): string | null {
  const raw = input.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{3}$/.test(raw)) return "#" + raw.split("").map((c) => c + c).join("");
  if (/^[0-9a-f]{6}$/.test(raw)) return "#" + raw;
  return null;
}

function hexToRgb(hex: string): Rgb {
  const n = normalizeHex(hex) ?? "#000000";
  return { r: parseInt(n.slice(1, 3), 16), g: parseInt(n.slice(3, 5), 16), b: parseInt(n.slice(5, 7), 16) };
}

function rgbToHex({ r, g, b }: Rgb) {
  return "#" + [r, g, b].map((c) => Math.round(clamp(c, 0, 255)).toString(16).padStart(2, "0")).join("");
}

function rgbToHsv({ r, g, b }: Rgb): Hsv {
  const [rr, gg, bb] = [r / 255, g / 255, b / 255];
  const max = Math.max(rr, gg, bb);
  const d = max - Math.min(rr, gg, bb);
  let h = 0;
  if (d) {
    if (max === rr) h = ((gg - bb) / d) % 6;
    else if (max === gg) h = (bb - rr) / d + 2;
    else h = (rr - gg) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max ? d / max : 0, v: max };
}

function hsvToRgb({ h, s, v }: Hsv): Rgb {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return { r: f(5) * 255, g: f(3) * 255, b: f(1) * 255 };
}

const hsvToHex = (hsv: Hsv) => rgbToHex(hsvToRgb(hsv));
const hexToHsv = (hex: string) => rgbToHsv(hexToRgb(hex));

// ── Labels ──
export interface ColorPickerLabels {
  /** ColorPickerSwatchTrigger, followed by the colour, and a panel with no title. */
  trigger: string;
  area: string;
  areaRole: string;
  areaValue: (saturation: number, brightness: number) => string;
  hue: string;
  hueValue: (degrees: number) => string;
  hex: string;
  red: string;
  green: string;
  blue: string;
  switchFormat: (format: "HEX" | "RGB") => string;
  eyeDropper: string;
  swatches: string;
}

const DEFAULT_LABELS: ColorPickerLabels = {
  trigger: "Pick a colour",
  area: "Saturation and brightness",
  areaRole: "2D slider",
  areaValue: (saturation, brightness) => `Saturation ${saturation}%, brightness ${brightness}%`,
  hue: "Hue",
  hueValue: (degrees) => `${degrees} degrees`,
  hex: "Hex colour",
  red: "Red",
  green: "Green",
  blue: "Blue",
  switchFormat: (format) => `Show ${format}`,
  eyeDropper: "Pick a colour from the screen",
  swatches: "Presets",
};

// ── Context ──
/** What the surrounding Field gives its control. Empty outside a Field, apart from the id. */
type TriggerFieldProps = Pick<
  React.HTMLAttributes<HTMLButtonElement>,
  "id" | "aria-labelledby" | "aria-describedby" | "aria-invalid"
>;

interface ColorPickerContextValue {
  hsv: Hsv;
  hex: string;
  /** Change the colour; `commit` also fires onValueCommit. */
  setHsv: (next: Hsv, commit?: boolean) => void;
  setHex: (hex: string, commit?: boolean) => void;
  commit: () => void;
  /** Off through ColorPicker, the Field or the trigger. */
  disabled: boolean;
  inline: boolean;
  labels: ColorPickerLabels;
  field: TriggerFieldProps;
  setTriggerId: (id: string | undefined) => void;
  setTriggerDisabled: (disabled: boolean) => void;
}

const ColorPickerContext = React.createContext<ColorPickerContextValue | null>(null);

function useColorPicker() {
  const ctx = React.useContext(ColorPickerContext);
  if (!ctx) throw new Error("ColorPicker parts must be inside <ColorPicker>.");
  return ctx;
}

/**
 * aria-labelledby for a trigger that shows a value: its label and then the value,
 * because a label on its own hides the button's text from screen readers.
 */
function useLabelWithValue(triggerId: string | undefined, valueId: string, label?: string, labelledBy?: string) {
  // A plain <label htmlFor>, outside a Field.
  const [nativeLabelId, setNativeLabelId] = React.useState<string>();
  React.useEffect(() => {
    const trigger = triggerId ? (document.getElementById(triggerId) as HTMLButtonElement | null) : null;
    const native = trigger?.labels?.[0];
    if (native && !native.id) native.id = `${triggerId}-label`;
    setNativeLabelId(native?.id);
  }, [triggerId]);
  const name = labelledBy ?? (label ? triggerId : nativeLabelId);
  return name ? `${name} ${valueId}` : undefined;
}

/** Tells ColorPicker the trigger's own id and disabled state. */
function useRegisterTrigger(id: string | undefined, disabled: boolean) {
  const { setTriggerId, setTriggerDisabled } = useColorPicker();
  React.useEffect(() => {
    setTriggerId(id);
    return () => setTriggerId(undefined);
  }, [id, setTriggerId]);
  React.useEffect(() => {
    setTriggerDisabled(disabled);
    return () => setTriggerDisabled(false);
  }, [disabled, setTriggerDisabled]);
}

export interface ColorPickerProps {
  /** Hex colour, e.g. "#3087ed". */
  value?: string;
  defaultValue?: string;
  /** Fires on every change, also while dragging. */
  onValueChange?: (hex: string) => void;
  /** Fires when a change is finished (pointer or key let go, swatch picked, field left). */
  onValueCommit?: (hex: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** No popover: render the parts straight in the page. */
  inline?: boolean;
  /** Turns every part off. A disabled Field does the same. */
  disabled?: boolean;
  /** Adds a hidden input with the hex value, for forms that post. Not sent while disabled. */
  name?: string;
  /** Your words for the built-in labels, e.g. { hue: "Rona" }. The rest stay in English. */
  labels?: Partial<ColorPickerLabels>;
  children?: React.ReactNode;
}

function ColorPicker({
  value: valueProp,
  defaultValue = "#3087ed",
  onValueChange,
  onValueCommit,
  open,
  defaultOpen,
  onOpenChange,
  inline = false,
  disabled: disabledProp = false,
  name,
  labels: labelsProp,
  children,
}: ColorPickerProps) {
  const [hsv, setHsvState] = React.useState<Hsv>(() => hexToHsv(valueProp ?? defaultValue));
  const hsvRef = React.useRef(hsv);
  const [triggerId, setTriggerId] = React.useState<string>();
  const [triggerDisabled, setTriggerDisabled] = React.useState(false);
  const hex = hsvToHex(hsv);

  // Follow a controlled value. HSV is kept as the state so the hue survives
  // greys and black (where it cannot be read back from the hex).
  React.useEffect(() => {
    if (valueProp === undefined) return;
    const next = normalizeHex(valueProp);
    if (!next || next === hsvToHex(hsvRef.current)) return;
    const parsed = hexToHsv(next);
    const kept = parsed.s === 0 || parsed.v === 0 ? { ...parsed, h: hsvRef.current.h } : parsed;
    hsvRef.current = kept;
    setHsvState(kept);
  }, [valueProp]);

  const commit = React.useCallback(() => onValueCommit?.(hsvToHex(hsvRef.current)), [onValueCommit]);

  const setHsv = (next: Hsv, doCommit = false) => {
    const clean = { h: clamp(next.h, 0, 360), s: clamp(next.s), v: clamp(next.v) };
    const before = hsvToHex(hsvRef.current);
    hsvRef.current = clean;
    setHsvState(clean);
    const after = hsvToHex(clean);
    if (after !== before) onValueChange?.(after);
    if (doCommit) onValueCommit?.(after);
  };

  const setHex = (input: string, doCommit = false) => {
    const next = normalizeHex(input);
    if (!next) return;
    const parsed = hexToHsv(next);
    setHsv(parsed.s === 0 || parsed.v === 0 ? { ...parsed, h: hsvRef.current.h } : parsed, doCommit);
  };

  const labels = { ...DEFAULT_LABELS, ...labelsProp };

  // Field.Control makes this the Field's control, so the label, hint, invalid and disabled
  // state reach the parts through the context.
  return (
    <FieldPrimitive.Control
      id={triggerId}
      name={name}
      value={hex}
      disabled={disabledProp || triggerDisabled}
      render={(control, { disabled }) => (
        <ColorPickerContext.Provider
          value={{
            hsv,
            hex,
            setHsv: (next, doCommit) => !disabled && setHsv(next, doCommit),
            setHex: (next, doCommit) => !disabled && setHex(next, doCommit),
            commit,
            disabled,
            inline,
            labels,
            field: control,
            setTriggerId,
            setTriggerDisabled,
          }}
        >
          {inline ? (
            children
          ) : (
            <Popover open={open} defaultOpen={defaultOpen} onOpenChange={(next) => onOpenChange?.(next)}>
              {children}
            </Popover>
          )}
          {name && <input ref={control.ref} type="hidden" name={name} value={hex} disabled={disabled} />}
        </ColorPickerContext.Provider>
      )}
    />
  );
}

// ── Triggers ──
const triggerVariants = cva(
  [
    "flex w-full min-w-0 items-center gap-2.5 rounded-[var(--orbit-control-radius,var(--orbit-radius))] border border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_36%,var(--orbit-input))))] [.dark_&]:border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_18%,var(--orbit-input))))] text-left",
    "text-[var(--orbit-foreground)] outline-none transition-[border-color,box-shadow] duration-150",
    "focus-visible:border-[var(--orbit-ring)] [.dark_&]:focus-visible:border-[var(--orbit-ring)] focus-visible:ring-[3px] focus-visible:ring-[color-mix(in_srgb,var(--orbit-ring)_30%,transparent)]",
    "data-[popup-open]:border-[var(--orbit-ring)] [.dark_&]:data-[popup-open]:border-[var(--orbit-ring)]",
    "aria-[invalid=true]:border-[var(--orbit-destructive)] [.dark_&]:aria-[invalid=true]:border-[var(--orbit-destructive)] aria-[invalid=true]:ring-[color-mix(in_srgb,var(--orbit-destructive)_25%,transparent)]",
    // Grey and muted, not faded
    "disabled:cursor-not-allowed disabled:bg-[var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background)))] disabled:border-[var(--orbit-field-disabled-border,var(--orbit-border))] disabled:text-[var(--orbit-muted-foreground)]",
    "[.dark_&]:disabled:bg-[var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_2.5%,var(--orbit-background)))] [.dark_&]:disabled:border-[var(--orbit-field-disabled-border,var(--orbit-border))]",
    // Hover mixes some of the text colour into the border. Focus, error and disabled have borders of their own
    "[@media(hover:hover)]:hover:[--orbit-field-lift:var(--orbit-field-hover,20%)]",
  ].join(" "),
  {
    variants: {
      variant: {
        glass: "bg-[var(--orbit-field,color-mix(in_srgb,var(--orbit-foreground)_1%,var(--orbit-background)))] [.dark_&]:bg-[var(--orbit-field,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background)))] backdrop-blur-md",
        solid: "bg-[var(--orbit-background)]",
      },
      // Same heights as Input, Select and DatePicker.
      // Corner shape. Without it, --orbit-shape (on <html> or a parent) decides: rounded by default.
      shape: {
        rounded: "[--orbit-control-radius:var(--orbit-radius)] [--orbit-control-inset:0rem]",
        pill: "[--orbit-control-radius:9999px] [--orbit-control-inset:0.375rem]",
      },
      size: {
        sm: "h-9 px-[calc(0.625rem+var(--orbit-control-inset,0rem))] text-base md:h-8 md:px-[calc(0.5rem+var(--orbit-control-inset,0rem))] md:text-[13px]",
        default: "h-11 px-[calc(0.75rem+var(--orbit-control-inset,0rem))] text-[17px] md:h-10 md:text-[15px]",
        lg: "h-14 px-[calc(1rem+var(--orbit-control-inset,0rem))] text-xl md:h-12 md:text-[17px]",
      },
    },
    defaultVariants: { variant: "glass", size: "default" },
  }
);

/** A round chip of the colour, with a hairline so white and black still show. */
function ColorDot({ color, className }: { color: string; className?: string }) {
  return (
    <span
      aria-hidden
      data-slot="color-picker-dot"
      className={cn(
        "inline-block size-5 shrink-0 rounded-full shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--orbit-foreground)_16%,transparent)]",
        className
      )}
      style={{ background: color }}
    />
  );
}

export interface ColorPickerTriggerProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children">,
    VariantProps<typeof triggerVariants> {
  /** Replace the text, e.g. (hex) => hex.toUpperCase(). */
  children?: (hex: string) => React.ReactNode;
}

/** A field-like button: a dot of the colour and its hex. */
const ColorPickerTrigger = React.forwardRef<HTMLButtonElement, ColorPickerTriggerProps>(
  (
    {
      className,
      variant,
      size,
      shape,
      children,
      id: idProp,
      disabled = false,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref
  ) => {
    const { hex, disabled: pickerDisabled, field } = useColorPicker();
    useRegisterTrigger(idProp, disabled);
    const id = idProp ?? field.id;
    const valueId = `${id}-value`;
    const labelledBy = useLabelWithValue(id, valueId, ariaLabel, ariaLabelledBy ?? (ariaLabel ? undefined : field["aria-labelledby"]));
    return (
      <PopoverTrigger
        ref={ref}
        id={id}
        data-slot="color-picker-trigger"
        disabled={disabled || pickerDisabled}
        aria-label={ariaLabel}
        aria-labelledby={labelledBy}
        aria-describedby={[ariaDescribedBy, field["aria-describedby"]].filter(Boolean).join(" ") || undefined}
        aria-invalid={ariaInvalid ?? field["aria-invalid"]}
        className={cn(triggerVariants({ variant, size, shape }), className)}
        {...props}
      >
        <ColorDot color={hex} />
        <span id={valueId} className="min-w-0 flex-1 truncate font-mono tabular-nums">
          {children ? children(hex) : hex.toUpperCase()}
        </span>
      </PopoverTrigger>
    );
  }
);
ColorPickerTrigger.displayName = "ColorPickerTrigger";

export interface ColorPickerSwatchTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Show a rainbow instead of the colour (e.g. while a preset is picked). */
  rainbow?: boolean;
}

/**
 * A round swatch button showing the colour. Size it with className (default 44px, 36px from md).
 * Screen readers hear its aria-label and then the colour. In a Field, give it an id.
 */
const ColorPickerSwatchTrigger = React.forwardRef<HTMLButtonElement, ColorPickerSwatchTriggerProps>(
  (
    {
      className,
      rainbow = false,
      style,
      id,
      disabled = false,
      "aria-label": ariaLabel,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref
  ) => {
    const { hex, disabled: pickerDisabled, labels, field } = useColorPicker();
    useRegisterTrigger(id, disabled);
    const name = ariaLabel ?? labels.trigger;
    return (
      <PopoverTrigger
        ref={ref}
        data-slot="color-picker-swatch-trigger"
        data-rainbow={rainbow ? "" : undefined}
        id={id}
        // With the rainbow the colour in use is a preset, so its hex would mislead.
        aria-label={rainbow ? name : `${name}, ${hex.toUpperCase()}`}
        aria-describedby={[ariaDescribedBy, field["aria-describedby"]].filter(Boolean).join(" ") || undefined}
        aria-invalid={ariaInvalid ?? field["aria-invalid"]}
        disabled={disabled || pickerDisabled}
        className={cn(
          "relative inline-flex size-11 shrink-0 cursor-[var(--orbit-cursor,pointer)] rounded-full border-0 p-0 outline-none md:size-9",
          "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--orbit-foreground)_18%,transparent),inset_0_1px_0_0_color-mix(in_srgb,#fff_45%,transparent)]",
          "transition-transform duration-150 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50",
          "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--orbit-background)]",
          "aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-[var(--orbit-destructive)] aria-[invalid=true]:ring-offset-2 aria-[invalid=true]:ring-offset-[var(--orbit-background)]",
          "data-[popup-open]:ring-2 data-[popup-open]:ring-[var(--orbit-ring)] data-[popup-open]:ring-offset-2 data-[popup-open]:ring-offset-[var(--orbit-background)]",
          className
        )}
        style={{
          background: rainbow
            ? "conic-gradient(#f43f5e, #f59e0b, #84cc16, #06b6d4, #6366f1, #d946ef, #f43f5e)"
            : hex,
          ...style,
        }}
        {...props}
      />
    );
  }
);
ColorPickerSwatchTrigger.displayName = "ColorPickerSwatchTrigger";

// ── Content ──
export interface ColorPickerContentProps extends Omit<PopoverContentProps, "title"> {
  /**
   * Heading of the sheet on phones. Hidden on the desktop panel, but still its name for
   * screen readers. Without it `labels.trigger` names the panel.
   */
  title?: React.ReactNode;
  /** Preset colours, shown under the controls when ColorPickerContent has no children. */
  swatches?: ColorPickerPreset[];
}

/** The parts every picker has, in order. Used when ColorPickerContent has no children. */
function DefaultParts({ swatches }: { swatches?: ColorPickerPreset[] }) {
  return (
    <>
      <ColorPickerArea />
      <ColorPickerHue />
      <div className="flex items-center gap-2">
        <ColorPickerEyeDropper />
        <ColorPickerInput />
      </div>
      {swatches && swatches.length > 0 && <ColorPickerSwatches colors={swatches} />}
    </>
  );
}

const ColorPickerContent = React.forwardRef<HTMLDivElement, ColorPickerContentProps>(
  ({ className, title, swatches, children, align = "start", layout, ...props }, ref) => {
    const { labels } = useColorPicker();
    const resolved = layout ?? "responsive";
    return (
      <PopoverContent
        ref={ref}
        align={align}
        layout={layout}
        data-slot="color-picker-content"
        aria-label={title == null ? labels.trigger : undefined}
        className={cn("gap-3.5 md:w-72", className)}
        {...props}
      >
        {title != null && (
          <PopoverHeader
            data-slot="color-picker-title"
            className={cn(resolved === "responsive" && "md:hidden", resolved === "popover" && "hidden")}
          >
            <PopoverTitle render={<div />} className="text-lg leading-7 md:text-lg">
              {title}
            </PopoverTitle>
          </PopoverHeader>
        )}
        {children ?? <DefaultParts swatches={swatches} />}
      </PopoverContent>
    );
  }
);
ColorPickerContent.displayName = "ColorPickerContent";

// ── Area and hue ──
const THUMB = [
  "pointer-events-none absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white md:size-5 md:border-2",
  "shadow-[0_0_0_1px_rgb(0_0_0/0.18),0_2px_6px_rgb(0_0_0/0.3)] transition-[width,height] duration-150",
].join(" ");

const FOCUSABLE_THUMB =
  "pointer-events-auto outline-none focus-visible:ring-[3px] focus-visible:ring-[color-mix(in_srgb,var(--orbit-ring)_55%,transparent)] focus-visible:ring-offset-0";

/** Tracks a pointer from pointerdown to pointerup on `el`, mapped to 0-1 on each axis. */
function usePointerDrag(onMove: (x: number, y: number) => void, onEnd: () => void, onStart?: () => void) {
  const elRef = React.useRef<HTMLDivElement>(null);
  const handlers = {
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const el = elRef.current;
      if (!el) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      onStart?.();
      const r = el.getBoundingClientRect();
      onMove(clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height));
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      const el = elRef.current;
      if (!el || !el.hasPointerCapture(e.pointerId)) return;
      const r = el.getBoundingClientRect();
      onMove(clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height));
    },
    onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => {
      const el = elRef.current;
      if (!el || !el.hasPointerCapture(e.pointerId)) return;
      el.releasePointerCapture(e.pointerId);
      onEnd();
    },
    onPointerCancel: (e: React.PointerEvent<HTMLDivElement>) => {
      elRef.current?.releasePointerCapture(e.pointerId);
      onEnd();
    },
  };
  return [elRef, handlers] as const;
}

const NUDGE_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"]);

export interface ColorPickerAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Screen reader name of the thumb. Default: `labels.area` on ColorPicker. */
  label?: string;
}

/** Saturation left to right, brightness bottom to top. */
const ColorPickerArea = React.forwardRef<HTMLDivElement, ColorPickerAreaProps>(
  ({ className, label, style, ...props }, ref) => {
    const { hsv, hex, setHsv, commit, disabled, labels } = useColorPicker();
    const thumbRef = React.useRef<HTMLDivElement>(null);
    const [elRef, handlers] = usePointerDrag(
      (x, y) => setHsv({ h: hsv.h, s: x, v: 1 - y }),
      commit,
      () => thumbRef.current?.focus({ preventScroll: true })
    );

    const onKeyDown = (e: React.KeyboardEvent) => {
      if (!NUDGE_KEYS.has(e.key)) return;
      e.preventDefault();
      const step = e.shiftKey ? 0.1 : 0.01;
      let { s, v } = hsv;
      if (e.key === "ArrowLeft") s -= step;
      if (e.key === "ArrowRight") s += step;
      if (e.key === "ArrowUp") v += step;
      if (e.key === "ArrowDown") v -= step;
      if (e.key === "PageUp") v += 0.1;
      if (e.key === "PageDown") v -= 0.1;
      if (e.key === "Home") s = 0;
      if (e.key === "End") s = 1;
      setHsv({ h: hsv.h, s, v });
    };

    return (
      <div
        ref={(node) => {
          (elRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        data-slot="color-picker-area"
        data-disabled={disabled ? "" : undefined}
        className={cn(
          "relative h-48 w-full shrink-0 cursor-crosshair touch-none select-none rounded-[var(--orbit-radius)] md:h-40",
          "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--orbit-foreground)_12%,transparent)] data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
          className
        )}
        style={{
          background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h} 100% 50%))`,
          ...style,
        }}
        {...handlers}
        {...props}
      >
        <div
          ref={thumbRef}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={label ?? labels.area}
          aria-roledescription={labels.areaRole}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(hsv.s * 100)}
          aria-valuetext={labels.areaValue(Math.round(hsv.s * 100), Math.round(hsv.v * 100))}
          aria-disabled={disabled || undefined}
          data-slot="color-picker-area-thumb"
          className={cn(THUMB, FOCUSABLE_THUMB)}
          style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: hex }}
          onKeyDown={onKeyDown}
          onKeyUp={(e) => NUDGE_KEYS.has(e.key) && commit()}
        />
      </div>
    );
  }
);
ColorPickerArea.displayName = "ColorPickerArea";

export interface ColorPickerHueProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Screen reader name of the thumb. Default: `labels.hue` on ColorPicker. */
  label?: string;
}

/** The hue slider. */
const ColorPickerHue = React.forwardRef<HTMLDivElement, ColorPickerHueProps>(
  ({ className, label, ...props }, ref) => {
    const { hsv, setHsv, commit, disabled, labels } = useColorPicker();
    const thumbRef = React.useRef<HTMLDivElement>(null);
    const [elRef, handlers] = usePointerDrag(
      (x) => setHsv({ ...hsv, h: x * 360 }),
      commit,
      () => thumbRef.current?.focus({ preventScroll: true })
    );

    const onKeyDown = (e: React.KeyboardEvent) => {
      if (!NUDGE_KEYS.has(e.key)) return;
      e.preventDefault();
      const step = e.shiftKey || e.key === "PageUp" || e.key === "PageDown" ? 10 : 1;
      let h = hsv.h;
      if (e.key === "ArrowLeft" || e.key === "ArrowDown" || e.key === "PageDown") h -= step;
      if (e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "PageUp") h += step;
      if (e.key === "Home") h = 0;
      if (e.key === "End") h = 360;
      setHsv({ ...hsv, h });
    };

    return (
      // The padding keeps the thumb inside the panel at both ends; the track is the inner bar.
      <div
        ref={ref}
        data-slot="color-picker-hue"
        data-disabled={disabled ? "" : undefined}
        className={cn("px-3.5 py-1.5 md:px-2.5 data-[disabled]:pointer-events-none data-[disabled]:opacity-50", className)}
        {...props}
      >
        <div
          ref={elRef}
          className="relative h-4 cursor-[var(--orbit-cursor,pointer)] touch-none select-none rounded-full shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--orbit-foreground)_12%,transparent)] md:h-3"
          style={{
            background: "linear-gradient(to right, #f00, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00)",
          }}
          {...handlers}
        >
          <div
            ref={thumbRef}
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label={label ?? labels.hue}
            aria-orientation="horizontal"
            aria-valuemin={0}
            aria-valuemax={360}
            aria-valuenow={Math.round(hsv.h)}
            aria-valuetext={labels.hueValue(Math.round(hsv.h))}
            aria-disabled={disabled || undefined}
            data-slot="color-picker-hue-thumb"
            className={cn(THUMB, FOCUSABLE_THUMB, "top-1/2")}
            style={{ left: `${(hsv.h / 360) * 100}%`, background: `hsl(${hsv.h} 100% 50%)` }}
            onKeyDown={onKeyDown}
            onKeyUp={(e) => NUDGE_KEYS.has(e.key) && commit()}
          />
        </div>
      </div>
    );
  }
);
ColorPickerHue.displayName = "ColorPickerHue";

// ── Fields ──
const BOX = [
  "flex h-11 min-w-0 items-center gap-2 rounded-[var(--orbit-control-radius,var(--orbit-radius))] border border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_36%,var(--orbit-input))))] [.dark_&]:border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_18%,var(--orbit-input))))] px-3 md:h-9 md:px-2.5",
  "bg-[var(--orbit-field,color-mix(in_srgb,var(--orbit-foreground)_1%,var(--orbit-background)))] [.dark_&]:bg-[var(--orbit-field,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background)))] backdrop-blur-md transition-[border-color,box-shadow] duration-150",
  "focus-within:border-[var(--orbit-ring)] [.dark_&]:focus-within:border-[var(--orbit-ring)] focus-within:ring-[3px] focus-within:ring-[color-mix(in_srgb,var(--orbit-ring)_30%,transparent)]",
  "has-[:disabled]:bg-[var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background)))] has-[:disabled]:border-[var(--orbit-field-disabled-border,var(--orbit-border))]",
  "[.dark_&]:has-[:disabled]:bg-[var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_2.5%,var(--orbit-background)))] [.dark_&]:has-[:disabled]:border-[var(--orbit-field-disabled-border,var(--orbit-border))]",
  "[@media(hover:hover)]:hover:[--orbit-field-lift:var(--orbit-field-hover,20%)]",
].join(" ");

// 16px on phones so iOS Safari does not zoom in on focus.
const FIELD =
  "w-full min-w-0 bg-transparent font-mono text-base tabular-nums text-[var(--orbit-foreground)] outline-none md:text-sm disabled:cursor-not-allowed disabled:text-[var(--orbit-muted-foreground)] disabled:opacity-100";

type Format = "hex" | "rgb";

export interface ColorPickerInputProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Which formats to offer. With more than one, a button switches between them. Default ["hex", "rgb"] */
  formats?: Format[];
  /** Screen reader labels. Default: the ones from `labels` on ColorPicker. */
  labels?: { hex?: string; red?: string; green?: string; blue?: string; switchFormat?: string };
}

/** A hex field, or R, G and B fields, with a button to switch between them. */
const ColorPickerInput = React.forwardRef<HTMLDivElement, ColorPickerInputProps>(
  ({ className, formats = ["hex", "rgb"], labels: labelsProp, ...props }, ref) => {
    const { hex, setHex, commit, disabled, labels } = useColorPicker();
    const [format, setFormat] = React.useState<Format>(formats[0] ?? "hex");
    const next = formats[(formats.indexOf(format) + 1) % formats.length];

    return (
      <div ref={ref} data-slot="color-picker-input" className={cn("flex min-w-0 flex-1 items-center gap-2", className)} {...props}>
        {format === "hex" ? (
          <HexField hex={hex} setHex={setHex} commit={commit} disabled={disabled} label={labelsProp?.hex ?? labels.hex} />
        ) : (
          <RgbFields hex={hex} setHex={setHex} commit={commit} disabled={disabled} labels={{ ...labels, ...labelsProp }} />
        )}
        {formats.length > 1 && (
          <button
            type="button"
            data-slot="color-picker-format"
            disabled={disabled}
            aria-label={labelsProp?.switchFormat ?? labels.switchFormat(next === "hex" ? "HEX" : "RGB")}
            onClick={() => setFormat(next)}
            className={cn(
              "cursor-[var(--orbit-cursor,pointer)] inline-flex h-11 shrink-0 items-center gap-0.5 rounded-[var(--orbit-radius)] px-2 text-xs font-semibold tracking-wide md:h-9 md:px-1.5",
              "text-[var(--orbit-muted-foreground)] outline-none hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)] hover:text-[var(--orbit-foreground)]",
              "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)] disabled:cursor-not-allowed disabled:opacity-50"
            )}
          >
            {format.toUpperCase()}
            <ChevronsUpDown className="size-3.5" aria-hidden />
          </button>
        )}
      </div>
    );
  }
);
ColorPickerInput.displayName = "ColorPickerInput";

interface FieldProps {
  hex: string;
  setHex: (hex: string, commit?: boolean) => void;
  commit: () => void;
  disabled: boolean;
}

function HexField({ hex, setHex, commit, disabled, label }: FieldProps & { label: string }) {
  const [draft, setDraft] = React.useState(hex.slice(1));
  const focused = React.useRef(false);
  // Show outside changes (dragging, swatches), but not while the person is typing.
  React.useEffect(() => {
    if (!focused.current) setDraft(hex.slice(1));
  }, [hex]);

  return (
    <label className={cn(BOX, "flex-1")}>
      <ColorDot color={hex} className="size-4" />
      <span aria-hidden className="font-mono text-base text-[var(--orbit-muted-foreground)] md:text-sm">
        #
      </span>
      <input
        data-slot="color-picker-hex"
        aria-label={label}
        disabled={disabled}
        value={draft}
        maxLength={7}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="off"
        className={cn(FIELD, "uppercase")}
        onFocus={(e) => {
          focused.current = true;
          e.currentTarget.select();
        }}
        onChange={(e) => {
          const text = e.target.value.replace(/^#/, "");
          setDraft(text);
          if (text.length === 3 || text.length === 6) setHex(text);
        }}
        onBlur={() => {
          focused.current = false;
          const valid = normalizeHex(draft);
          if (valid) {
            setHex(valid, true);
            setDraft(valid.slice(1));
          } else {
            setDraft(hex.slice(1));
            commit();
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            const valid = normalizeHex(draft);
            if (valid) setHex(valid, true);
          }
        }}
      />
    </label>
  );
}

function RgbFields({
  hex,
  setHex,
  commit,
  disabled,
  labels,
}: FieldProps & { labels: Pick<ColorPickerLabels, "red" | "green" | "blue"> }) {
  const rgb = hexToRgb(hex);
  const channels = [
    { key: "r" as const, short: "R", label: labels.red },
    { key: "g" as const, short: "G", label: labels.green },
    { key: "b" as const, short: "B", label: labels.blue },
  ];
  const set = (key: keyof Rgb, n: number, doCommit = false) =>
    setHex(rgbToHex({ ...rgb, [key]: clamp(Math.round(n), 0, 255) }), doCommit);

  return (
    <div className="grid min-w-0 flex-1 grid-cols-3 gap-1.5">
      {channels.map((c) => (
        <label key={c.key} className={cn(BOX, "gap-0.5 px-1 md:gap-1 md:px-2")}>
          <span aria-hidden className="text-xs font-semibold text-[var(--orbit-muted-foreground)]">
            {c.short}
          </span>
          <input
            data-slot={`color-picker-${c.key}`}
            aria-label={c.label}
            disabled={disabled}
            inputMode="numeric"
            autoComplete="off"
            value={rgb[c.key]}
            className={FIELD}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, "").slice(0, 3);
              set(c.key, digits === "" ? 0 : Number(digits));
            }}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();
                set(c.key, rgb[c.key] + (e.key === "ArrowUp" ? 1 : -1) * (e.shiftKey ? 10 : 1), true);
              }
              if (e.key === "Enter") commit();
            }}
          />
        </label>
      ))}
    </div>
  );
}

// The EyeDropper API (Chromium browsers only at the time of writing).
type EyeDropperCtor = new () => { open: (options?: { signal?: AbortSignal }) => Promise<{ sRGBHex: string }> };

export interface ColorPickerEyeDropperProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Screen reader label. Default: `labels.eyeDropper` on ColorPicker. */
  label?: string;
}

/** Picks a colour from anywhere on screen. Renders nothing where the browser has no eyedropper. */
const ColorPickerEyeDropper = React.forwardRef<HTMLButtonElement, ColorPickerEyeDropperProps>(
  ({ className, label: labelProp, onClick, ...props }, ref) => {
    const { setHex, disabled, labels } = useColorPicker();
    const label = labelProp ?? labels.eyeDropper;
    // Checked after mount, so the server render and the first paint match.
    const [supported, setSupported] = React.useState(false);
    React.useEffect(() => setSupported(typeof window !== "undefined" && "EyeDropper" in window), []);
    if (!supported) return null;

    return (
      <button
        ref={ref}
        type="button"
        data-slot="color-picker-eyedropper"
        aria-label={label}
        title={label}
        disabled={disabled}
        onClick={async (e) => {
          onClick?.(e);
          if (e.defaultPrevented) return;
          try {
            const Ctor = (window as unknown as { EyeDropper: EyeDropperCtor }).EyeDropper;
            const result = await new Ctor().open();
            setHex(result.sRGBHex, true);
          } catch {
            // Closed with Escape: nothing to do.
          }
        }}
        className={cn(
          "inline-flex size-11 shrink-0 items-center justify-center rounded-[var(--orbit-control-radius,var(--orbit-radius))] border border-[color:var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_36%,var(--orbit-input)))] [.dark_&]:border-[color:var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_18%,var(--orbit-input)))] md:size-9 cursor-[var(--orbit-cursor,pointer)]",
          "bg-[var(--orbit-field,color-mix(in_srgb,var(--orbit-foreground)_1%,var(--orbit-background)))] [.dark_&]:bg-[var(--orbit-field,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background)))] text-[var(--orbit-foreground)] outline-none backdrop-blur-md",
          "hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)] [.dark_&]:hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)] active:scale-95 disabled:active:scale-100",
          "disabled:cursor-not-allowed disabled:bg-[var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background)))] disabled:border-[var(--orbit-field-disabled-border,var(--orbit-border))] disabled:text-[var(--orbit-muted-foreground)]",
          "[.dark_&]:disabled:bg-[var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_2.5%,var(--orbit-background)))] [.dark_&]:disabled:border-[var(--orbit-field-disabled-border,var(--orbit-border))]",
          "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
          className
        )}
        {...props}
      >
        <Pipette className="size-[18px] md:size-4" aria-hidden />
      </button>
    );
  }
);
ColorPickerEyeDropper.displayName = "ColorPickerEyeDropper";

// ── Swatches ──
/** A hex colour, or one with a name for screen readers, e.g. { color: "#3087ed", label: "Ocean" }. */
export type ColorPickerPreset = string | { color: string; label: string };

export interface ColorPickerSwatchesProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Hex colours, with or without a name. Or pass ColorPickerSwatch children. */
  colors?: ColorPickerPreset[];
  /** Group label for screen readers. Default: `labels.swatches` on ColorPicker. */
  label?: string;
}

/** A row of preset colours. */
const ColorPickerSwatches = React.forwardRef<HTMLDivElement, ColorPickerSwatchesProps>(
  ({ className, colors, label, children, ...props }, ref) => {
    const { labels } = useColorPicker();
    return (
      <div
        ref={ref}
        role="group"
        aria-label={label ?? labels.swatches}
        data-slot="color-picker-swatches"
        className={cn("flex flex-wrap gap-2 md:gap-1.5", className)}
        {...props}
      >
        {children ??
          colors?.map((preset) => {
            const { color, label: name } = typeof preset === "string" ? { color: preset, label: undefined } : preset;
            return <ColorPickerSwatch key={color} color={color} label={name} />;
          })}
      </div>
    );
  }
);
ColorPickerSwatches.displayName = "ColorPickerSwatches";

export interface ColorPickerSwatchProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  color: string;
  /** Name for screen readers, e.g. "Ocean". Default: the hex. */
  label?: string;
}

const ColorPickerSwatch = React.forwardRef<HTMLButtonElement, ColorPickerSwatchProps>(
  ({ className, color, label, onClick, style, ...props }, ref) => {
    const { hex, setHex, disabled } = useColorPicker();
    const value = normalizeHex(color);
    const active = value === hex;
    return (
      <button
        ref={ref}
        type="button"
        data-slot="color-picker-swatch"
        data-active={active ? "" : undefined}
        aria-pressed={active}
        aria-label={label ?? (value ?? color).toUpperCase()}
        disabled={disabled}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented && value) setHex(value, true);
        }}
        className={cn(
          "relative size-9 shrink-0 rounded-full outline-none transition-[box-shadow,transform] duration-150 md:size-7 cursor-[var(--orbit-cursor,pointer)]",
          // Drawn at 36px on phones, 44px to tap: the areas meet in the middle of the gap.
          "after:absolute after:-inset-1 after:content-[''] md:after:hidden",
          "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--orbit-foreground)_14%,transparent)] active:scale-90 disabled:cursor-not-allowed",
          "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--orbit-popover)]",
          "data-[active]:shadow-[0_0_0_2px_var(--orbit-popover),0_0_0_4px_var(--orbit-foreground)] motion-reduce:transition-none",
          className
        )}
        style={{ background: color, ...style }}
        {...props}
      />
    );
  }
);
ColorPickerSwatch.displayName = "ColorPickerSwatch";

export {
  ColorPicker,
  ColorPickerTrigger,
  ColorPickerSwatchTrigger,
  ColorPickerContent,
  ColorPickerArea,
  ColorPickerHue,
  ColorPickerInput,
  ColorPickerEyeDropper,
  ColorPickerSwatches,
  ColorPickerSwatch,
  useColorPicker,
  normalizeHex,
  hexToRgb,
  rgbToHex,
  rgbToHsv,
  hsvToRgb,
};
