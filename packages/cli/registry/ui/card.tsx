"use client";

import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Card
 *
 * A glass surface for grouping content. Mobile first: tighter padding on small
 * screens, more room from the sm breakpoint (640px) up.
 *
 * <Card>
 *   <CardHeader>
 *     <CardTitle>Title</CardTitle>
 *     <CardDescription>Description</CardDescription>
 *     <CardAction>...</CardAction>
 *   </CardHeader>
 *   <CardContent>...</CardContent>
 *   <CardFooter>...</CardFooter>
 * </Card>
 *
 * Use `render` to make the whole card a link: <Card render={<a href="/x" />} interactive>...</Card>
 *
 * Volume and sheen (glass and solid): a gradient rim that is bright at the top and takes
 * the tint lower down, a soft tinted glow inside and light catching the top corner. They
 * come from the depth styles. Pass `tint` to colour a card, e.g. <Card tint="#14b8a6">,
 * and data-orbit-depth="flat" for the flat look.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/card
 */

const cardVariants = cva(
  [
    "relative flex flex-col gap-4 py-4 sm:gap-5 sm:py-6",
    "rounded-[calc(var(--orbit-radius)*1.5)] border border-[var(--orbit-border)]",
    "text-[var(--orbit-card-foreground)]",
  ].join(" "),
  {
    variants: {
      variant: {
        glass: [
          // The card colour with a touch of the tint (none without one)
          "bg-[color-mix(in_srgb,color-mix(in_srgb,var(--orbit-card-tint,var(--orbit-card))_8%,var(--orbit-card))_65%,transparent)]",
          "backdrop-blur-xl backdrop-saturate-150",
          // Flat look (data-orbit-depth="flat"); orbit-depth replaces it otherwise
          "shadow-[0_8px_32px_-12px_color-mix(in_srgb,var(--orbit-shadow,#000)_25%,transparent),inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
          "orbit-rim orbit-depth orbit-sheen",
        ].join(" "),
        solid: [
          "bg-[color-mix(in_srgb,var(--orbit-card-tint,var(--orbit-card))_8%,var(--orbit-card))] shadow-[0_1px_2px_0_rgb(0_0_0/0.05)]",
          "orbit-rim orbit-depth",
        ].join(" "),
        outline: "bg-transparent",
      },
      /** Hover and press feedback, for cards that are links or buttons */
      interactive: {
        true: [
          "cursor-[var(--orbit-cursor,pointer)] transition-[transform,border-color,box-shadow]",
          "duration-[var(--orbit-duration-press,200ms)] ease-[var(--orbit-ease-press,cubic-bezier(0.4,0,0.2,1))]",
          "hover:border-[color-mix(in_srgb,var(--orbit-accent)_40%,var(--orbit-border))]",
          "active:scale-[0.98]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
        ].join(" "),
        false: "",
      },
    },
    defaultVariants: {
      variant: "glass",
      interactive: false,
    },
  }
);

export interface CardProps
  extends Omit<useRender.ComponentProps<"div">, "ref">,
    VariantProps<typeof cardVariants> {
  /** Older way to render as your own element (still works). New code uses `render`. */
  asChild?: boolean;
  /** A colour for the rim, the inner glow and a touch of the background, e.g. "#14b8a6" */
  tint?: string;
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant, interactive, asChild = false, tint, style, render, children, ...props }, ref) => {
    const slotted = asChild && React.isValidElement(children);
    const tinted = tint
      ? ({ "--orbit-card-tint": tint, "--orbit-rim-tint": tint, ...style } as React.CSSProperties)
      : style;
    return useRender({
      defaultTagName: "div",
      render: slotted ? children : render,
      ref,
      props: {
        "data-slot": "card",
        className: cn(cardVariants({ variant, interactive }), className),
        style: tinted,
        ...(slotted ? {} : { children }),
        ...props,
      },
    });
  }
);
Card.displayName = "Card";

const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-header"
      className={cn(
        // One column; a CardAction inside moves to a second column on the right
        "grid auto-rows-min items-start gap-1.5 px-4 sm:px-6",
        "has-[[data-slot=card-action]]:grid-cols-[1fr_auto]",
        className
      )}
      {...props}
    />
  )
);
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      data-slot="card-title"
      className={cn("text-base font-semibold leading-tight tracking-tight sm:text-lg", className)}
      {...props}
    />
  )
);
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    data-slot="card-description"
    className={cn("text-sm text-[var(--orbit-muted-foreground)]", className)}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

/** Something at the top right of the header, beside the title, like a button or a badge. */
const CardAction = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-action"
      className={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", className)}
      {...props}
    />
  )
);
CardAction.displayName = "CardAction";

const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} data-slot="card-content" className={cn("px-4 sm:px-6", className)} {...props} />
  )
);
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-footer"
      className={cn("flex flex-wrap items-center gap-2 px-4 sm:px-6", className)}
      {...props}
    />
  )
);
CardFooter.displayName = "CardFooter";

export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardAction,
  CardContent,
  CardFooter,
  cardVariants,
};
