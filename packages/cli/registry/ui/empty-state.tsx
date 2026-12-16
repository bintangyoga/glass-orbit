"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Illustration, type IllustrationProps, type IllustrationName } from "./illustration";

/**
 * glass-orbit EmptyState
 *
 * What a list, a table or a page shows when there is nothing in it yet, or when a
 * search finds nothing. It uses the glass-orbit illustrations:
 *
 * <EmptyState
 *   illustration="empty-cart"
 *   title="Belum ada pesanan"
 *   description="Pesanan baru muncul di sini begitu ada yang beli."
 *   actions={<Button>Tambah produk</Button>}
 * />
 *
 * Pass `illustration` with any illustration name ("empty", "no-results",
 * "empty-cart", "no-images", "no-data", "upload", "no-payments", ...) and
 * `illustrationProps` for its accent, scene or animation, or put your own picture
 * in `media`. size="sm" uses the small mini spot, for a card or a table body;
 * "md" (default) and "lg" use the full illustration. Mobile first: actions stack
 * at full width on phones (44px tall buttons are easy to hit) and sit side by side
 * from the sm breakpoint (640px) up. The illustration is decorative; the title is
 * a heading (h2 by default, change it with `titleAs`) so screen readers find it.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/empty-state
 */

const emptyStateVariants = cva(
  "flex w-full flex-col items-center justify-center text-center text-[var(--orbit-foreground)]",
  {
    variants: {
      size: {
        sm: "gap-3 px-4 py-6",
        md: "gap-4 px-4 py-10 sm:py-12",
        lg: "gap-5 px-6 py-14 sm:py-20",
      },
    },
    defaultVariants: { size: "md" },
  }
);

const mediaSize = {
  sm: "size-14",
  md: "w-40 sm:w-48",
  lg: "w-52 sm:w-64",
} as const;

export interface EmptyStateProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">,
    VariantProps<typeof emptyStateVariants> {
  /** An illustration name, e.g. "no-results" or "empty-cart". */
  illustration?: IllustrationName;
  /** Accent, scene, animation and the like for the illustration. */
  illustrationProps?: Omit<IllustrationProps, "name">;
  /** Your own picture or icon in place of an illustration. */
  media?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Buttons or links, e.g. a primary action and a secondary one. */
  actions?: React.ReactNode;
  /** The heading level of the title. Default "h2". */
  titleAs?: "h2" | "h3" | "h4" | "p";
}

const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  (
    {
      className,
      size,
      illustration,
      illustrationProps,
      media,
      title,
      description,
      actions,
      titleAs: Title = "h2",
      children,
      ...props
    },
    ref
  ) => {
    const s = size ?? "md";
    return (
      <div ref={ref} data-slot="empty-state" data-size={s} className={cn(emptyStateVariants({ size }), className)} {...props}>
        {media != null ? (
          <div data-slot="empty-state-media" aria-hidden className="flex items-center justify-center">
            {media}
          </div>
        ) : illustration ? (
          <Illustration
            name={illustration}
            variant={s === "sm" ? "mini-spot" : "illustration"}
            {...illustrationProps}
            data-slot="empty-state-media"
            className={cn("h-auto shrink-0", mediaSize[s], illustrationProps?.className)}
          />
        ) : null}
        <div className="flex max-w-md flex-col gap-1.5">
          <Title
            data-slot="empty-state-title"
            className={cn(
              "font-semibold tracking-tight [text-wrap:balance]",
              s === "sm" ? "text-base" : s === "lg" ? "text-xl sm:text-2xl" : "text-lg"
            )}
          >
            {title}
          </Title>
          {description != null && (
            <p
              data-slot="empty-state-description"
              className={cn(
                "text-[var(--orbit-muted-foreground)] [text-wrap:pretty]",
                s === "sm" ? "text-sm" : "text-sm sm:text-base"
              )}
            >
              {description}
            </p>
          )}
        </div>
        {actions != null && (
          <div
            data-slot="empty-state-actions"
            className="flex w-full max-w-xs flex-col items-stretch gap-2 pt-1 sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:justify-center"
          >
            {actions}
          </div>
        )}
        {children}
      </div>
    );
  }
);
EmptyState.displayName = "EmptyState";

export { EmptyState };
