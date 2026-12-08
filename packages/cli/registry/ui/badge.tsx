import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Badge
 *
 * A small label for status, counts and tags. Use `asChild` to render it as a link.
 *
 * <Badge variant="glass">New</Badge>
 * <Badge variant="success" dot>Active</Badge>
 *
 * Status colors: success, warning, info and danger are soft tinted glass. They use
 * --orbit-success (#16a34a), --orbit-warning (#d97706) and --orbit-info (your primary)
 * when you set them, and the fallbacks in brackets otherwise.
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
        // Soft status colors. Written out in full so Tailwind can find the classes.
        success: [
          "border-[color-mix(in_srgb,var(--orbit-success,#16a34a)_28%,transparent)]",
          "bg-[color-mix(in_srgb,var(--orbit-success,#16a34a)_13%,transparent)] backdrop-blur-md",
          "text-[color-mix(in_srgb,var(--orbit-success,#16a34a)_82%,var(--orbit-foreground))]",
        ].join(" "),
        warning: [
          "border-[color-mix(in_srgb,var(--orbit-warning,#d97706)_28%,transparent)]",
          "bg-[color-mix(in_srgb,var(--orbit-warning,#d97706)_13%,transparent)] backdrop-blur-md",
          "text-[color-mix(in_srgb,var(--orbit-warning,#d97706)_82%,var(--orbit-foreground))]",
        ].join(" "),
        info: [
          "border-[color-mix(in_srgb,var(--orbit-info,var(--orbit-primary))_28%,transparent)]",
          "bg-[color-mix(in_srgb,var(--orbit-info,var(--orbit-primary))_13%,transparent)] backdrop-blur-md",
          "text-[color-mix(in_srgb,var(--orbit-info,var(--orbit-primary))_82%,var(--orbit-foreground))]",
        ].join(" "),
        danger: [
          "border-[color-mix(in_srgb,var(--orbit-destructive)_28%,transparent)]",
          "bg-[color-mix(in_srgb,var(--orbit-destructive)_13%,transparent)] backdrop-blur-md",
          "text-[color-mix(in_srgb,var(--orbit-destructive)_82%,var(--orbit-foreground))]",
        ].join(" "),
        neutral: [
          "border-[color-mix(in_srgb,var(--orbit-muted-foreground)_28%,transparent)]",
          "bg-[color-mix(in_srgb,var(--orbit-muted-foreground)_13%,transparent)] backdrop-blur-md",
          "text-[color-mix(in_srgb,var(--orbit-muted-foreground)_82%,var(--orbit-foreground))]",
        ].join(" "),
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  asChild?: boolean;
  /** A small dot in the text color before the label, for statuses */
  dot?: boolean;
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, asChild = false, dot = false, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "span";
    return (
      <Comp ref={ref} className={cn(badgeVariants({ variant }), className)} {...props}>
        {dot && !asChild && <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-current" />}
        {children}
      </Comp>
    );
  }
);
Badge.displayName = "Badge";

export { Badge, badgeVariants };
