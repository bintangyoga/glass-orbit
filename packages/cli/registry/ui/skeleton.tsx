"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Skeleton
 *
 * A placeholder in the shape of content that is still loading. Size and shape it
 * with classes, like any div:
 *
 * <div aria-busy="true" className="flex items-center gap-3">
 *   <span className="sr-only">Loading codes…</span>
 *   <Skeleton className="size-10 rounded-full" />
 *   <SkeletonText lines={2} className="flex-1" />
 * </div>
 *
 * A soft shine sweeps across it (animation="shimmer", the default); "pulse" fades
 * it in and out instead and "none" keeps it still. With reduced motion it is still.
 * Skeletons are hidden from screen readers (aria-hidden), so mark the area that is
 * loading with aria-busy and say what is loading in text people can hear.
 * glass={false} gives it a solid fill. The animation comes from the `skeleton`
 * styles (added by `glass-orbit add skeleton`).
 *
 * @see https://orbit.bintangyoga.dev/docs/components/skeleton
 */

const skeletonVariants = cva(
  "orbit-skeleton relative block shrink-0 overflow-hidden rounded-[var(--orbit-radius)] isolate",
  {
    variants: {
      glass: {
        true: [
          "bg-[color-mix(in_srgb,var(--orbit-foreground)_8%,transparent)]",
          // Solid when glass is turned off on a parent (data-orbit-glass="off")
          "[[data-orbit-glass=off]_&]:bg-[color-mix(in_srgb,var(--orbit-foreground)_8%,var(--orbit-background))]",
        ].join(" "),
        false: "bg-[color-mix(in_srgb,var(--orbit-foreground)_8%,var(--orbit-background))]",
      },
    },
    defaultVariants: { glass: true },
  }
);

type Animation = "shimmer" | "pulse" | "none";

export interface SkeletonProps
  extends React.ComponentPropsWithoutRef<"div">,
    VariantProps<typeof skeletonVariants> {
  /** Default: "shimmer" */
  animation?: Animation;
}

const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, glass, animation = "shimmer", ...props }, ref) => (
    <div
      ref={ref}
      aria-hidden
      data-slot="skeleton"
      data-animation={animation}
      data-orbit-glass={glass === false ? "off" : undefined}
      className={cn(skeletonVariants({ glass }), className)}
      {...props}
    />
  )
);
Skeleton.displayName = "Skeleton";

export interface SkeletonTextProps extends React.ComponentPropsWithoutRef<"div"> {
  /** Number of lines. Default: 3 */
  lines?: number;
  /** Width of the last line, so it reads like the end of a paragraph. Default: "60%" */
  lastLineWidth?: string;
  /** Classes for each line (height, radius). Lines are 12px tall by default. */
  lineClassName?: string;
  animation?: Animation;
  glass?: boolean;
}

/** Lines of placeholder text. The last one is shorter when there is more than one. */
const SkeletonText = React.forwardRef<HTMLDivElement, SkeletonTextProps>(
  ({ className, lines = 3, lastLineWidth = "60%", lineClassName, animation, glass, ...props }, ref) => (
    <div ref={ref} aria-hidden data-slot="skeleton-text" className={cn("flex flex-col gap-2.5", className)} {...props}>
      {Array.from({ length: Math.max(1, lines) }, (_, i) => (
        <Skeleton
          key={i}
          animation={animation}
          glass={glass}
          className={cn("h-3 w-full rounded-md", lineClassName)}
          style={i === lines - 1 && lines > 1 ? { width: lastLineWidth } : undefined}
        />
      ))}
    </div>
  )
);
SkeletonText.displayName = "SkeletonText";

export { Skeleton, SkeletonText, skeletonVariants };
