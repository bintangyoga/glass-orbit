"use client";

import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Button
 * 
 * A beautiful button with glass gradient effect and inner depth.
 * Fully themeable via CSS variables defined in your glass-orbit theme.
 *
 * @see https://orbit.bintangyoga.dev
 */

const buttonVariants = cva(
  // ── Base styles: glass gradient + depth ──
  [
    "relative inline-flex items-center justify-center gap-2",
    "whitespace-nowrap font-medium transition-all",
    // Pointer on hover, like the other glass-orbit controls. Set --orbit-cursor: default
    // in your CSS for the arrow everywhere, or pass a cursor-* class to one button.
    "cursor-[var(--orbit-cursor,pointer)]",
    // Timing from --orbit-ease-press / --orbit-duration-press (see the motion styles)
    "duration-[var(--orbit-duration-press,200ms)] ease-[var(--orbit-ease-press,cubic-bezier(0.4,0,0.2,1))]",
    // The offset gap takes the page colour (Tailwind's default is white, which showed as a
    // white band around the ring in dark mode)
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--orbit-background)]",
    // Press feedback on every variant (it was on the default variant only)
    "active:scale-[0.98] motion-reduce:active:scale-100",
    "disabled:pointer-events-none disabled:opacity-50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
    // Loading: keeps its colour and width (not the faded disabled look), ignores presses
    "data-[loading]:cursor-progress data-[loading]:active:scale-100",
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
    // Border (shape comes from the `shape` variant below)
    "border border-[var(--orbit-border)]",
    // Corner radius: the shared control radius (set by `shape` or --orbit-shape), else --orbit-radius.
    // The shine lines stop short of the curve.
    "rounded-[var(--orbit-control-radius,var(--orbit-radius))]",
    "[--orbit-btn-shine-inset:max(12%,min(var(--orbit-control-radius,var(--orbit-radius)),1.25rem))]",
    // Sheen strengths. Top: --orbit-button-highlight-opacity when set, otherwise the theme's
    // --orbit-highlight-opacity capped at 0.18 (the light theme's 0.7, meant for the thin
    // edge lines on cards and sheets, washed the top of every button out to white).
    // Bottom: --orbit-button-sheen-bottom times the top (default 0.7, 0 = top only).
    "[--orbit-btn-sheen:var(--orbit-button-highlight-opacity,min(var(--orbit-highlight-opacity),0.18))]",
    "[--orbit-btn-sheen-b:calc(var(--orbit-btn-sheen)*var(--orbit-button-sheen-bottom,0.7))]",
    // Inner depth gradient: bright at the top, clear through the middle, a softer
    // reflection along the bottom. Sized to the border box and not repeated: by default
    // it starts inside the border and tiles, so the 1px border row on top showed the
    // gradient's dark end as a stray line.
    "bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-btn-sheen)*100%),transparent),transparent_50%,color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-btn-sheen-b)*100%),transparent))]",
    "bg-origin-border bg-no-repeat",
  ].join(" "),
  {
    variants: {
      variant: {
        // ── Default: glass gradient with inner glow ──
        default: [
          "text-[var(--orbit-primary-foreground)]",
          "bg-[var(--orbit-primary)]",
          // Glass gradient overlay — creates the signature shine line
          "before:absolute before:inset-0 before:rounded-[inherit]",
          "before:bg-gradient-to-b before:from-transparent before:via-[color-mix(in_srgb,var(--orbit-gradient-highlight)_12%,transparent)] before:to-transparent",
          "before:pointer-events-none",
          // Shine lines along the top edge and, softer, the bottom edge (they replace the old
          // mid-button band, which read as a stray block)
          "after:absolute after:inset-x-[var(--orbit-btn-shine-inset,12%)] after:inset-y-0",
          "after:bg-[linear-gradient(to_right,transparent,color-mix(in_srgb,var(--orbit-highlight)_60%,transparent),transparent),linear-gradient(to_right,transparent,color-mix(in_srgb,var(--orbit-highlight)_calc(60%*var(--orbit-button-sheen-bottom,0.7)),transparent),transparent)]",
          "after:bg-[length:100%_1px] after:bg-[position:top,bottom] after:bg-no-repeat",
          "after:pointer-events-none",
          // Depth: a 1px contact shadow plus a small tinted lift right under the button.
          // Kept short and faint so it reads as a lift, not a glow (the earlier versions
          // spread a halo on every side). --orbit-glow-intensity scales the lift; set it
          // to 0 for a flat button that keeps only the contact shadow.
          "shadow-[0_1px_2px_color-mix(in_srgb,var(--orbit-gradient-shadow)_18%,transparent),0_calc(var(--orbit-glow-intensity)*8px)_calc(var(--orbit-glow-intensity)*20px)_calc(var(--orbit-glow-intensity)*-6px)_color-mix(in_srgb,var(--orbit-gradient-shadow)_22%,transparent)]",
          // Hover: lifts a touch more
          "hover:shadow-[0_1px_2px_color-mix(in_srgb,var(--orbit-gradient-shadow)_20%,transparent),0_calc(var(--orbit-glow-intensity)*12px)_calc(var(--orbit-glow-intensity)*28px)_calc(var(--orbit-glow-intensity)*-8px)_color-mix(in_srgb,var(--orbit-gradient-shadow)_28%,transparent)]",
          "hover:brightness-110",
          // Active: press effect
          "active:brightness-95",
          // Focus ring
          "focus-visible:ring-[var(--orbit-ring)]",
          // A tinted border of its own. (A transparent border plus an inset ring drew
          // two edges, which showed as a double line along the top.)
          "border-[color-mix(in_srgb,var(--orbit-gradient-shadow)_30%,transparent)]",
        ].join(" "),

        // ── Secondary: filled, with a border in its own colour (so it reads as a fill, not an outline) ──
        secondary: [
          "text-[var(--orbit-secondary-foreground)]",
          "bg-[var(--orbit-secondary)]",
          "border-[var(--orbit-secondary)]",
          // Nearly flat: only a faint sheen, so it reads as a fill and not a raised button
          "[--orbit-btn-sheen:0.025]",
          "hover:bg-[color-mix(in_srgb,var(--orbit-secondary)_80%,transparent)]",
          "focus-visible:ring-[var(--orbit-ring)]",
        ].join(" "),

        // ── Outline: no fill, a clear border; the background blends into the page ──
        outline: [
          "text-[var(--orbit-foreground)]",
          // Flat: no gradient at all (!bg-none beats the sheen every button gets), softer border
          "bg-transparent !bg-none",
          "border-[color-mix(in_srgb,var(--orbit-foreground)_11%,transparent)]",
          // Hover takes the Secondary fill; the border stays
          "hover:bg-[var(--orbit-secondary)]",
          "focus-visible:ring-[var(--orbit-ring)]",
        ].join(" "),

        // ── Ghost: no fill and no border; hover takes the Secondary fill ──
        ghost: [
          "text-[var(--orbit-foreground)]",
          "bg-transparent !bg-none",
          "border-transparent",
          "hover:bg-[var(--orbit-secondary)]",
          "focus-visible:ring-[var(--orbit-ring)]",
        ].join(" "),

        // ── Link: text only, underlined on hover; mixed with the text colour for 4.5:1 ──
        link: [
          "text-[color-mix(in_srgb,var(--orbit-primary)_75%,var(--orbit-foreground))]",
          "bg-transparent !bg-none",
          "border-transparent",
          "underline-offset-4 hover:underline",
          "focus-visible:ring-[var(--orbit-ring)]",
        ].join(" "),

        // ── Destructive: red glass gradient ──
        destructive: [
          "text-[var(--orbit-destructive-foreground)]",
          "bg-[var(--orbit-destructive)]",
          "before:absolute before:inset-0 before:rounded-[inherit]",
          "before:bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--orbit-highlight)_10%,transparent),transparent_50%,color-mix(in_srgb,var(--orbit-highlight)_calc(10%*var(--orbit-button-sheen-bottom,0.7)),transparent))]",
          "before:pointer-events-none",
          // Same shine lines and lift as Default
          "after:absolute after:inset-x-[var(--orbit-btn-shine-inset,12%)] after:inset-y-0",
          "after:bg-[linear-gradient(to_right,transparent,color-mix(in_srgb,var(--orbit-highlight)_60%,transparent),transparent),linear-gradient(to_right,transparent,color-mix(in_srgb,var(--orbit-highlight)_calc(60%*var(--orbit-button-sheen-bottom,0.7)),transparent),transparent)]",
          "after:bg-[length:100%_1px] after:bg-[position:top,bottom] after:bg-no-repeat",
          "after:pointer-events-none",
          "border-[color-mix(in_srgb,var(--orbit-destructive)_70%,black)]",
          "shadow-[0_1px_2px_color-mix(in_srgb,var(--orbit-destructive)_30%,transparent),0_calc(var(--orbit-glow-intensity)*8px)_calc(var(--orbit-glow-intensity)*20px)_calc(var(--orbit-glow-intensity)*-6px)_color-mix(in_srgb,var(--orbit-destructive)_30%,transparent)]",
          "hover:bg-[color-mix(in_srgb,var(--orbit-destructive)_90%,transparent)]",
          "focus-visible:ring-[var(--orbit-destructive)]",
        ].join(" "),

        // ── Glass: frosted glass effect ──
        glass: [
          "text-[var(--orbit-foreground)]",
          "bg-[color-mix(in_srgb,var(--orbit-background)_40%,transparent)]",
          "backdrop-blur-md",
          "border-[color-mix(in_srgb,var(--orbit-border)_50%,transparent)]",
          "before:absolute before:inset-0 before:rounded-[inherit]",
          "before:bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-btn-sheen)*55%),transparent),transparent_50%,color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-btn-sheen-b)*55%),transparent))]",
          "before:pointer-events-none",
          // Calmer than Default: fainter sheen and shine lines, so Glass reads as flat frosted glass, not a raised button
          // Shine lines along the top edge and, softer, the bottom edge
          "after:absolute after:inset-x-[var(--orbit-btn-shine-inset,12%)] after:inset-y-0",
          "after:bg-[linear-gradient(to_right,transparent,color-mix(in_srgb,var(--orbit-highlight)_22%,transparent),transparent),linear-gradient(to_right,transparent,color-mix(in_srgb,var(--orbit-highlight)_calc(22%*var(--orbit-button-sheen-bottom,0.7)),transparent),transparent)]",
          "after:bg-[length:100%_1px] after:bg-[position:top,bottom] after:bg-no-repeat",
          "after:pointer-events-none",
          "hover:bg-[color-mix(in_srgb,var(--orbit-background)_60%,transparent)]",
          "hover:border-[color-mix(in_srgb,var(--orbit-accent)_30%,transparent)]",
          "focus-visible:ring-[var(--orbit-ring)]",
        ].join(" "),
      },

      // Mobile first: 44px touch targets on small screens, compact from md (768px) up.
      // sm draws 36px on phones; Button adds the rest of its touch target (TOUCH_AREA).
      size: {
        sm: "h-9 px-3 text-xs md:h-8",
        default: "h-11 px-5 py-2 text-sm md:h-10 md:px-4",
        lg: "h-12 px-6 text-base",
        icon: "h-11 w-11 md:h-10 md:w-10",
      },

      // Corner shape. Change the default below to switch every button at once.
      shape: {
        // The shine lines (Default, Glass) run along the straight part of the top and bottom
        // edge only, so they never poke out past a curved corner.
        // Without `shape`, --orbit-shape (on <html> or a parent) decides, rounded by default.
        rounded: "[--orbit-control-radius:var(--orbit-radius)]",
        pill: "[--orbit-control-radius:9999px]",
      },
    },
    compoundVariants: [
      // Same heights as every button, but only 4px at the sides
      { variant: "link", size: ["sm", "default", "lg"], className: "px-1 md:px-1" },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends Omit<useRender.ComponentProps<"button">, "ref">,
    VariantProps<typeof buttonVariants> {
  /**
   * Older way to render as your own element: <Button asChild><a href="/x">Docs</a></Button>.
   * Still works; new code uses `render`: <Button render={<a href="/x" />}>Docs</Button>.
   */
  asChild?: boolean;
  /**
   * Shows a spinner before the label and ignores clicks. The button keeps its colour and
   * focus, and gets aria-busy / aria-disabled. On an icon button the spinner replaces the icon.
   */
  loading?: boolean;
  /** Label shown while `loading`, e.g. "Saving…". Defaults to the normal children. */
  loadingText?: React.ReactNode;
}

/** 16px ring: a faint full circle plus a bright quarter arc, turning once per ~0.8s.
 * With reduced motion it pulses slowly instead of turning. */
function ButtonSpinner() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      data-slot="button-spinner"
      className="animate-spin [animation-duration:var(--orbit-duration-spin,0.8s)] motion-reduce:animate-pulse"
    >
      <circle cx="8" cy="8" r="7" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
      <path d="M8 1a7 7 0 0 1 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Taps 4px above and below the 36px `sm` button count too: a 44px target on phones, nothing drawn. */
const TOUCH_AREA = <span aria-hidden="true" data-slot="button-touch-area" className="absolute inset-x-0 -inset-y-[5px] md:hidden" />;

const ignoreClick = (event: React.MouseEvent) => event.preventDefault();

/**
 * Renders a <button>. Pass `render` (Base UI's composition prop) to render your own
 * element with the button's styles instead, e.g. a link: render={<a href="/x" />}.
 * `disabled` works there too: a link loses its href, so it can't be followed.
 */
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, shape, asChild = false, loading = false, loadingText, disabled, render, children, onClick, ...props }, ref) => {
    const slotted = asChild && React.isValidElement(children);
    const target = slotted ? (children as React.ReactElement) : render;
    const element = React.isValidElement<React.AnchorHTMLAttributes<HTMLElement>>(target) ? target : undefined;
    // Your element's own children win over the button's, as with any Base UI `render`
    const ownLabel = element?.props.children;
    const label = slotted ? ownLabel : (ownLabel ?? children);

    const body = loading ? (
      <>
        <ButtonSpinner />
        {size === "icon" ? null : (loadingText ?? label)}
      </>
    ) : (
      label
    );
    const content =
      size === "sm" && body != null ? (
        <>
          {body}
          {TOUCH_AREA}
        </>
      ) : (
        body
      );

    // Only a real <button> or <input> obeys the disabled attribute
    const isLink = element?.type === "a";
    const softDisabled = disabled && target != null && element?.type !== "button" && element?.type !== "input";
    const inert = loading || softDisabled;

    return useRender({
      defaultTagName: "button",
      render: element
        ? React.cloneElement(element, {
            ...(ownLabel != null ? { children: content } : {}),
            ...(inert ? { onClick: ignoreClick } : {}),
            ...(softDisabled && isLink ? { href: undefined, role: "link" } : {}),
          })
        : render,
      ref,
      props: {
        "data-slot": "button",
        "data-variant": variant ?? "default",
        "data-size": size ?? "default",
        className: cn(buttonVariants({ variant, size, shape, className })),
        ...(slotted ? {} : { children: content }),
        ...props,
        onClick: inert ? ignoreClick : onClick,
        ...(disabled && !isLink ? { disabled } : {}),
        ...(softDisabled ? { "data-disabled": "", "aria-disabled": true, tabIndex: -1 } : {}),
        ...(loading ? { "data-loading": "", "aria-busy": true, "aria-disabled": true } : {}),
      },
    });
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
