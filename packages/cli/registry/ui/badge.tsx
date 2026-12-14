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
 * Outline, glass and the status colors get a rim in their own color (brighter along the
 * top), from the depth styles.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/badge
 */

const badgeVariants = cva(
  [
    "relative inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap",
    "rounded-full border px-2.5 py-0.5 text-xs font-medium",
    "transition-colors [&>svg]:pointer-events-none [&>svg]:size-3",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
  ].join(" "),
  {
    variants: {
      variant: {
        default: [
          "border-transparent bg-[var(--orbit-primary)] text-[var(--orbit-primary-foreground)]",
          "shadow-[inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_25%,transparent)]",
        ].join(" "),
        secondary:
          "border-transparent bg-[var(--orbit-secondary)] text-[var(--orbit-secondary-foreground)]",
        outline: "border-[var(--orbit-border)] text-[var(--orbit-foreground)] orbit-rim-edge [--orbit-rim-tint:var(--orbit-border)]",
        destructive:
          "border-transparent bg-[var(--orbit-destructive)] text-[var(--orbit-destructive-foreground)]",
        glass: [
          "border-[var(--orbit-border)] text-[var(--orbit-foreground)]",
          "bg-[color-mix(in_srgb,var(--orbit-card)_55%,transparent)] backdrop-blur-md",
          "orbit-rim-edge",
          "shadow-[inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
        ].join(" "),
        // Soft status colors. Written out in full so Tailwind can find the classes.
        success: [
          "border-transparent orbit-rim-edge [--orbit-rim-tint:var(--orbit-success,#169a4f)]",
          "bg-[color-mix(in_srgb,var(--orbit-success,#169a4f)_12%,transparent)]",
          "text-[color-mix(in_srgb,var(--orbit-success,#169a4f)_88%,var(--orbit-foreground))]",
        ].join(" "),
        warning: [
          "border-transparent orbit-rim-edge [--orbit-rim-tint:var(--orbit-warning,#b76e00)]",
          "bg-[color-mix(in_srgb,var(--orbit-warning,#b76e00)_13%,transparent)]",
          "text-[color-mix(in_srgb,var(--orbit-warning,#b76e00)_88%,var(--orbit-foreground))]",
        ].join(" "),
        info: [
          "border-transparent orbit-rim-edge [--orbit-rim-tint:var(--orbit-info,var(--orbit-primary))]",
          "bg-[color-mix(in_srgb,var(--orbit-info,var(--orbit-primary))_12%,transparent)]",
          "text-[color-mix(in_srgb,var(--orbit-info,var(--orbit-primary))_88%,var(--orbit-foreground))]",
        ].join(" "),
        danger: [
          "border-transparent orbit-rim-edge [--orbit-rim-tint:var(--orbit-destructive)]",
          "bg-[color-mix(in_srgb,var(--orbit-destructive)_11%,transparent)]",
          "text-[color-mix(in_srgb,var(--orbit-destructive)_88%,var(--orbit-foreground))]",
        ].join(" "),
        neutral: [
          "border-transparent orbit-rim-edge [--orbit-rim-tint:var(--orbit-muted-foreground)]",
          "bg-[color-mix(in_srgb,var(--orbit-muted-foreground)_12%,transparent)]",
          "text-[var(--orbit-muted-foreground)]",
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
  ({ className, variant, asChild = false, dot = false, render, children, ...props }, ref) => {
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
        className: cn(badgeVariants({ variant }), className),
        ...(slotted ? {} : { children: content }),
        ...props,
      },
    });
  }
);
Badge.displayName = "Badge";

export { Badge, badgeVariants };
