"use client";

import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Badge
 *
 * A small label for status, counts and tags. Use `render` to render it as a link:
 * <Badge render={<a href="/changelog" />}>New</Badge>
 *
 * <Badge variant="glass">New</Badge>
 * <Badge variant="success" dot>Active</Badge>
 *
 * Status colors: success, warning, info, danger and neutral are soft tints. They
 * use --orbit-success (#169a4f), --orbit-warning (#b76e00) and --orbit-info (your
 * primary) when you set them, and the fallbacks in brackets otherwise.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/badge
 */

const badgeVariants = cva(
  [
    "relative inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap",
    "rounded-[var(--orbit-badge-radius,9999px)] border px-2.5 py-0.5 text-xs font-medium",
    "transition-colors [&>svg]:pointer-events-none [&>svg]:size-3",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
  ].join(" "),
  {
    variants: {
      // "pill" is the default. "rounded" gives the corners --orbit-radius (a little smaller).
      shape: {
        pill: "[--orbit-badge-radius:9999px]",
        rounded: "[--orbit-badge-radius:calc(var(--orbit-radius)*0.75)]",
      },
      variant: {
        default: [
          "border-transparent bg-[var(--orbit-primary)] text-[var(--orbit-primary-foreground)]",
          "shadow-[inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_25%,transparent)]",
        ].join(" "),
        secondary:
          "border-transparent bg-[var(--orbit-secondary)] text-[var(--orbit-secondary-foreground)]",
        outline: "border-[var(--orbit-border)] text-[var(--orbit-foreground)]",
        destructive:
          "border-transparent bg-[var(--orbit-destructive)] text-[var(--orbit-destructive-foreground)]",
        glass: [
          "border-[var(--orbit-border)] text-[var(--orbit-foreground)]",
          "bg-[color-mix(in_srgb,var(--orbit-card)_55%,transparent)] backdrop-blur-md",
          "shadow-[inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
        ].join(" "),
        // Soft status colors. Written out in full so Tailwind can find the classes.
        // --orbit-badge-ink is how much of the hue the text keeps: less in light mode, so
        // it reads at 4.5:1 or more on its tint with the default theme.
        success: [
          "border-transparent",
          "bg-[color-mix(in_srgb,var(--orbit-success,#169a4f)_12%,transparent)]",
          "[--orbit-badge-ink:72%] [.dark_&]:[--orbit-badge-ink:88%]",
          "text-[color-mix(in_srgb,var(--orbit-success,#169a4f)_var(--orbit-badge-ink),var(--orbit-foreground))]",
        ].join(" "),
        warning: [
          "border-transparent",
          "bg-[color-mix(in_srgb,var(--orbit-warning,#b76e00)_13%,transparent)]",
          "[--orbit-badge-ink:76%] [.dark_&]:[--orbit-badge-ink:88%]",
          "text-[color-mix(in_srgb,var(--orbit-warning,#b76e00)_var(--orbit-badge-ink),var(--orbit-foreground))]",
        ].join(" "),
        info: [
          "border-transparent",
          "bg-[color-mix(in_srgb,var(--orbit-info,var(--orbit-primary))_12%,transparent)]",
          "[--orbit-badge-ink:68%] [.dark_&]:[--orbit-badge-ink:88%]",
          "text-[color-mix(in_srgb,var(--orbit-info,var(--orbit-primary))_var(--orbit-badge-ink),var(--orbit-foreground))]",
        ].join(" "),
        danger: [
          "border-transparent",
          "bg-[color-mix(in_srgb,var(--orbit-destructive)_11%,transparent)]",
          "[--orbit-badge-ink:75%] [.dark_&]:[--orbit-badge-ink:88%]",
          "text-[color-mix(in_srgb,var(--orbit-destructive)_var(--orbit-badge-ink),var(--orbit-foreground))]",
        ].join(" "),
        neutral: [
          "border-transparent",
          "bg-[color-mix(in_srgb,var(--orbit-muted-foreground)_12%,transparent)]",
          "[--orbit-badge-ink:85%] [.dark_&]:[--orbit-badge-ink:100%]",
          "text-[color-mix(in_srgb,var(--orbit-muted-foreground)_var(--orbit-badge-ink),var(--orbit-foreground))]",
        ].join(" "),
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends Omit<useRender.ComponentProps<"span">, "ref">,
    VariantProps<typeof badgeVariants> {
  /** Older way to render as your own element (still works). New code uses `render`. */
  asChild?: boolean;
  /** A small dot in the text color before the label, for statuses. */
  dot?: boolean;
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, shape, asChild = false, dot = false, render, children, ...props }, ref) => {
    const slotted = asChild && React.isValidElement(children);
    const content = dot ? (
      <>
        <span aria-hidden data-slot="badge-dot" className="size-1.5 shrink-0 rounded-full bg-current" />
        {children}
      </>
    ) : (
      children
    );
    return useRender({
      defaultTagName: "span",
      render: slotted ? children : render,
      ref,
      props: {
        "data-slot": "badge",
        "data-variant": variant ?? "default",
        className: cn(badgeVariants({ variant, shape }), className),
        ...(slotted ? {} : { children: content }),
        ...props,
      },
    });
  }
);
Badge.displayName = "Badge";

export { Badge, badgeVariants };
