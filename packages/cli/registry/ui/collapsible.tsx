"use client";

import * as React from "react";
import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";
import { cva, type VariantProps } from "class-variance-authority";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Collapsible
 *
 * One trigger and one panel, for "show more" inside a card or a form:
 *
 * <Collapsible>
 *   <CollapsiblePanel>…</CollapsiblePanel>
 *   <CollapsibleTrigger openLabel="Show fewer details">Show 3 more details</CollapsibleTrigger>
 * </Collapsible>
 *
 * The trigger is a full-width bar with a line above it by default, made for the bottom
 * edge of a Card. variant="inline" is a small text button, and variant="unstyled" keeps
 * only the label and chevron, for your own element:
 * <CollapsibleTrigger variant="unstyled" render={<Button variant="outline" />}>More</CollapsibleTrigger>
 *
 * The panel's height and opacity move with --orbit-duration-accordion (220ms, closing
 * takes a little less) and --orbit-ease-sheet; with reduced motion it switches at once.
 * hiddenUntilFound on the panel lets the browser's page search find and open it.
 * For a list of these, use Accordion. It has no surface of its own, so no `glass` prop.
 *
 * Built on Base UI Collapsible: open, defaultOpen, onOpenChange(open), disabled.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/collapsible
 */

type WithClassName<P> = Omit<P, "className"> & { className?: string };

export type CollapsibleProps = WithClassName<CollapsiblePrimitive.Root.Props>;

const Collapsible = React.forwardRef<HTMLDivElement, CollapsibleProps>(({ className, ...props }, ref) => (
  <CollapsiblePrimitive.Root ref={ref} data-slot="collapsible" className={cn("min-w-0", className)} {...props} />
));
Collapsible.displayName = "Collapsible";

const collapsibleTriggerVariants = cva("group/collapsible-trigger", {
  variants: {
    variant: {
      bar: [
        "flex min-h-12 w-full items-center justify-center gap-2 px-4 py-2 md:min-h-11",
        "border-t border-[var(--orbit-border)] rounded-b-[calc(var(--orbit-radius)*1.5-1px)]",
        "hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_3%,transparent)] [.dark_&]:hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_5%,transparent)]",
        "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--orbit-ring)]",
      ].join(" "),
      inline: [
        "inline-flex min-h-11 items-center gap-2 rounded-[calc(var(--orbit-radius)*0.5)] md:min-h-8",
        "underline-offset-4 hover:underline",
        "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
      ].join(" "),
      unstyled: "",
    },
  },
  compoundVariants: [
    {
      variant: ["bar", "inline"],
      className: [
        "cursor-[var(--orbit-cursor,pointer)] text-[15px] font-medium leading-5 text-[var(--orbit-foreground)] outline-none md:text-sm",
        "transition-colors duration-150 motion-reduce:transition-none",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      ].join(" "),
    },
  ],
  defaultVariants: { variant: "bar" },
});

export interface CollapsibleTriggerProps
  extends WithClassName<CollapsiblePrimitive.Trigger.Props>,
    VariantProps<typeof collapsibleTriggerVariants> {
  /** Shown in place of the children while the panel is open. */
  openLabel?: React.ReactNode;
  /** The arrow after the label. Default: true */
  chevron?: boolean;
}

const CollapsibleTrigger = React.forwardRef<HTMLButtonElement, CollapsibleTriggerProps>(
  ({ className, variant, openLabel, chevron = true, children, ...props }, ref) => (
    <CollapsiblePrimitive.Trigger
      ref={ref}
      data-slot="collapsible-trigger"
      className={cn(collapsibleTriggerVariants({ variant }), className)}
      {...props}
    >
      {openLabel != null ? (
        <>
          <span className="group-data-[panel-open]/collapsible-trigger:hidden">{children}</span>
          <span className="hidden group-data-[panel-open]/collapsible-trigger:inline">{openLabel}</span>
        </>
      ) : (
        children
      )}
      {chevron ? (
        <ChevronDown
          aria-hidden
          data-slot="collapsible-chevron"
          className={cn(
            "size-4 shrink-0 transition-transform motion-reduce:transition-none",
            "duration-[calc(var(--orbit-duration-accordion,220ms)*0.82)] ease-[var(--orbit-ease-sheet,cubic-bezier(0.32,0.72,0,1))]",
            "group-data-[panel-open]/collapsible-trigger:rotate-180 group-data-[panel-open]/collapsible-trigger:duration-[var(--orbit-duration-accordion,220ms)]",
            variant !== "unstyled" && "text-[var(--orbit-muted-foreground)]"
          )}
        />
      ) : null}
    </CollapsiblePrimitive.Trigger>
  )
);
CollapsibleTrigger.displayName = "CollapsibleTrigger";

export type CollapsiblePanelProps = WithClassName<CollapsiblePrimitive.Panel.Props>;

/** `className` goes on the content inside, so padding there moves with the height. */
const CollapsiblePanel = React.forwardRef<HTMLDivElement, CollapsiblePanelProps>(
  ({ className, children, ...props }, ref) => (
    <CollapsiblePrimitive.Panel
      ref={ref}
      data-slot="collapsible-panel"
      className={cn(
        "h-[var(--collapsible-panel-height)] transition-[height,opacity,clip-path] motion-reduce:transition-none",
        "[transition-duration:var(--orbit-duration-accordion,220ms),var(--orbit-duration-accordion,220ms),0s] ease-[var(--orbit-ease-sheet,cubic-bezier(0.32,0.72,0,1))]",
        "data-[starting-style]:h-0 data-[starting-style]:opacity-0 data-[ending-style]:h-0 data-[ending-style]:opacity-0",
        "data-[ending-style]:[transition-duration:calc(var(--orbit-duration-accordion,220ms)*0.82),calc(var(--orbit-duration-accordion,220ms)*0.82),0s]",
        // Cuts the content at the moving edge only while it moves, so rings and shadows show at rest
        "[clip-path:inset(-100vmax)] [transition-delay:0s,0s,var(--orbit-duration-accordion,220ms)] data-[ending-style]:[transition-delay:0s]",
        "data-[starting-style]:[clip-path:inset(-4px_-4px_0)] data-[ending-style]:[clip-path:inset(-4px_-4px_0)]"
      )}
      {...props}
    >
      <div data-slot="collapsible-content" className={cn("flow-root", className)}>
        {children}
      </div>
    </CollapsiblePrimitive.Panel>
  )
);
CollapsiblePanel.displayName = "CollapsiblePanel";

export { Collapsible, CollapsibleTrigger, CollapsiblePanel, collapsibleTriggerVariants };
