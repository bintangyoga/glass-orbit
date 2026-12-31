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
 * No drop shadow by default. Set --orbit-card-shadow (25% is a soft one) in :root for every
 * card, or on one card: <Card className="[--orbit-card-shadow:25%]">
 *
 * Use `render` to make the whole card a link: <Card render={<a href="/x" />} interactive>...</Card>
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
          "bg-[color-mix(in_srgb,var(--orbit-card)_65%,transparent)]",
          "backdrop-blur-xl backdrop-saturate-150",
          "shadow-[0_8px_32px_-12px_color-mix(in_srgb,var(--orbit-shadow,#000)_var(--orbit-card-shadow,0%),transparent),inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
        ].join(" "),
        solid: "bg-[var(--orbit-card)] shadow-[0_1px_2px_0_color-mix(in_srgb,var(--orbit-shadow,#000)_calc(var(--orbit-card-shadow,0%)*0.2),transparent)]",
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
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant, interactive, asChild = false, render, children, ...props }, ref) => {
    const slotted = asChild && React.isValidElement(children);
    return useRender({
      defaultTagName: "div",
      render: slotted ? children : render,
      ref,
      props: {
        "data-slot": "card",
        className: cn(cardVariants({ variant, interactive }), className),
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

export type CardTitleProps = Omit<useRender.ComponentProps<"h3">, "ref">;

/** An <h3>. Pass `render` for the level that fits your page: <CardTitle render={<h2 />}>Title</CardTitle> */
const CardTitle = React.forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ className, render, ...props }, ref) =>
    useRender({
      defaultTagName: "h3",
      render,
      ref,
      props: {
        "data-slot": "card-title",
        className: cn("text-base font-semibold leading-tight tracking-tight sm:text-lg", className),
        ...props,
      },
    })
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
