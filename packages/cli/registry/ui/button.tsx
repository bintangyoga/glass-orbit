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
 * Default, secondary and destructive are 3D (the depth styles): the colour runs lighter
 * at the top and deeper at the bottom, with a border a shade darker, a light line inside
 * the top edge, a shade inside the bottom and a coloured lift. The shadows are in em, so
 * sm, default and lg keep the same proportions. data-orbit-depth="flat" turns it off.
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
    "disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
    // Border (shape comes from the `shape` variant below)
    "border border-[var(--orbit-border)]",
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
          // 3D fill, border and shadows (depth styles); the classes below are the flat look
          "orbit-volume [--orbit-volume-base:var(--orbit-primary)] [--orbit-volume-shade:0]",
          // Glass gradient overlay — creates the signature shine line
          "before:absolute before:inset-0 before:rounded-[inherit]",
          "before:bg-gradient-to-b before:from-transparent before:via-[color-mix(in_srgb,var(--orbit-gradient-highlight)_12%,transparent)] before:to-transparent",
          "before:pointer-events-none",
          // Shine lines along the top edge and, softer, the bottom edge (they replace the old
          // mid-button band, which read as a stray block). The layer has the button's radius,
          // so on pill and round buttons the lines stop where the edge starts to curve
          // instead of sticking out past it.
          "after:absolute after:inset-0 after:rounded-[inherit]",
          "after:bg-[linear-gradient(to_right,transparent,color-mix(in_srgb,var(--orbit-highlight)_60%,transparent),transparent),linear-gradient(to_right,transparent,color-mix(in_srgb,var(--orbit-highlight)_calc(60%*var(--orbit-button-sheen-bottom,0.7)),transparent),transparent)]",
          "after:bg-[length:76%_1px] after:bg-[position:50%_0,50%_100%] after:bg-no-repeat",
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

        // ── Secondary: subtle glass ──
        secondary: [
          "text-[var(--orbit-secondary-foreground)]",
          "bg-[var(--orbit-secondary)]",
          "orbit-volume [--orbit-volume-base:var(--orbit-secondary)] hover:brightness-[1.04]",
          "before:absolute before:inset-0 before:rounded-[inherit]",
          "before:bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--orbit-highlight)_4%,transparent),transparent_50%,color-mix(in_srgb,var(--orbit-highlight)_calc(4%*var(--orbit-button-sheen-bottom,0.7)),transparent))]",
          "before:pointer-events-none",
          "hover:bg-[color-mix(in_srgb,var(--orbit-secondary)_80%,transparent)]",
          "focus-visible:ring-[var(--orbit-ring)]",
        ].join(" "),

        // ── Outline: bordered glass ──
        outline: [
          "text-[var(--orbit-foreground)]",
          "bg-transparent",
          "border-[var(--orbit-border)]",
          "before:absolute before:inset-0 before:rounded-[inherit]",
          "before:bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--orbit-highlight)_3%,transparent),transparent_50%,color-mix(in_srgb,var(--orbit-highlight)_calc(3%*var(--orbit-button-sheen-bottom,0.7)),transparent))]",
          "before:pointer-events-none",
          "hover:bg-[color-mix(in_srgb,var(--orbit-accent)_10%,transparent)]",
          "hover:text-[var(--orbit-accent)]",
          "hover:border-[color-mix(in_srgb,var(--orbit-accent)_40%,transparent)]",
          "focus-visible:ring-[var(--orbit-ring)]",
        ].join(" "),

        // ── Ghost: invisible until hover ──
        ghost: [
          "text-[var(--orbit-foreground)]",
          "bg-transparent",
          "hover:bg-[color-mix(in_srgb,var(--orbit-accent)_10%,transparent)]",
          "hover:text-[var(--orbit-accent-foreground)]",
          "focus-visible:ring-[var(--orbit-ring)]",
        ].join(" "),

        // ── Destructive: red glass gradient ──
        destructive: [
          "text-[var(--orbit-destructive-foreground)]",
          "bg-[var(--orbit-destructive)]",
          "orbit-volume [--orbit-volume-base:var(--orbit-destructive)] hover:brightness-105",
          "before:absolute before:inset-0 before:rounded-[inherit]",
          "before:bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--orbit-highlight)_10%,transparent),transparent_50%,color-mix(in_srgb,var(--orbit-highlight)_calc(10%*var(--orbit-button-sheen-bottom,0.7)),transparent))]",
          "before:pointer-events-none",
          "hover:bg-[color-mix(in_srgb,var(--orbit-destructive)_90%,transparent)]",
          "focus-visible:ring-[var(--orbit-destructive)]",
        ].join(" "),

        // ── Glass: frosted glass effect ──
        glass: [
          "text-[var(--orbit-foreground)]",
          "bg-[color-mix(in_srgb,var(--orbit-background)_40%,transparent)]",
          "backdrop-blur-md",
          "border-[color-mix(in_srgb,var(--orbit-border)_50%,transparent)] orbit-rim-edge [--orbit-rim-strength:24%]",
          "before:absolute before:inset-0 before:rounded-[inherit]",
          "before:bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-btn-sheen)*100%),transparent),transparent_50%,color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-btn-sheen-b)*100%),transparent))]",
          "before:pointer-events-none",
          // Shine lines along the top edge and, softer, the bottom edge
          "after:absolute after:inset-0 after:rounded-[inherit]",
          "after:bg-[linear-gradient(to_right,transparent,color-mix(in_srgb,var(--orbit-highlight)_40%,transparent),transparent),linear-gradient(to_right,transparent,color-mix(in_srgb,var(--orbit-highlight)_calc(40%*var(--orbit-button-sheen-bottom,0.7)),transparent),transparent)]",
          "after:bg-[length:76%_1px] after:bg-[position:50%_0,50%_100%] after:bg-no-repeat",
          "after:pointer-events-none",
          "hover:bg-[color-mix(in_srgb,var(--orbit-background)_60%,transparent)]",
          "hover:border-[color-mix(in_srgb,var(--orbit-accent)_30%,transparent)]",
          "focus-visible:ring-[var(--orbit-ring)]",
        ].join(" "),
      },

      // Mobile first: 44px touch targets on small screens, compact from md (768px) up
      size: {
        sm: "h-9 px-3 text-xs md:h-8",
        default: "h-11 px-5 py-2 text-sm md:h-10 md:px-4",
        lg: "h-12 px-6 text-base",
        icon: "h-11 w-11 md:h-10 md:w-10",
      },

      // Corner shape. Change the default below to switch every button at once.
      shape: {
        rounded: "rounded-[var(--orbit-radius)]",
        pill: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      shape: "rounded",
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
}

/**
 * Renders a <button>. Pass `render` (Base UI's composition prop) to render your own
 * element with the button's styles instead, e.g. a link: render={<a href="/x" />}.
 */
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, shape, asChild = false, render, children, ...props }, ref) => {
    const slotted = asChild && React.isValidElement(children);
    return useRender({
      defaultTagName: "button",
      render: slotted ? children : render,
      ref,
      props: {
        "data-slot": "button",
        "data-variant": variant ?? "default",
        "data-size": size ?? "default",
        className: cn(buttonVariants({ variant, size, shape, className })),
        ...(slotted ? {} : { children }),
        ...props,
      },
    });
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
