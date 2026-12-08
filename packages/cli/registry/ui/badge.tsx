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
 *
 * @see https://orbitdesign.vercel.app/docs/components/badge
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
        outline: "border-[var(--orbit-border)] text-[var(--orbit-foreground)]",
        destructive:
          "border-transparent bg-[var(--orbit-destructive)] text-[var(--orbit-destructive-foreground)]",
        glass: [
          "border-[var(--orbit-border)] text-[var(--orbit-foreground)]",
          "bg-[color-mix(in_srgb,var(--orbit-card)_55%,transparent)] backdrop-blur-md",
          "shadow-[inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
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
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, asChild = false, render, children, ...props }, ref) => {
    const slotted = asChild && React.isValidElement(children);
    return useRender({
      defaultTagName: "span",
      render: slotted ? children : render,
      ref,
      props: {
        "data-slot": "badge",
        "data-variant": variant ?? "default",
        className: cn(badgeVariants({ variant }), className),
        ...(slotted ? {} : { children }),
        ...props,
      },
    });
  }
);
Badge.displayName = "Badge";

export { Badge, badgeVariants };
