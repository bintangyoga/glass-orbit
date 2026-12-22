"use client";

import * as React from "react";
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { cva, type VariantProps } from "class-variance-authority";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Accordion
 *
 * A list of headers that open and close, for questions, settings and filters:
 *
 * <Accordion defaultValue={["arrive"]}>
 *   <AccordionItem value="arrive">
 *     <AccordionTrigger>When will my order arrive?</AccordionTrigger>
 *     <AccordionPanel>Orders leave within one working day.</AccordionPanel>
 *   </AccordionItem>
 * </Accordion>
 *
 * Text alone works as the trigger's children. For a hint, an icon or a count, use the
 * smaller parts. An svg that comes first is the icon; anything else goes on the right:
 *
 * <AccordionTrigger>
 *   <Truck />
 *   <AccordionTitle>Status</AccordionTitle>
 *   <AccordionHint>Paid, Packing</AccordionHint>
 *   <Badge variant="neutral">2</Badge>
 * </AccordionTrigger>
 *
 * One item is open at a time and can be closed again; `multiple` keeps several open.
 * variant="glass" (default) and "solid" are a card. "plain" has no surface and no side
 * padding, so it lines up with a page or a filter panel. glass={false} makes glass solid.
 *
 * Headers are at least 52px tall on phones, 48px from the md breakpoint (768px) up. Each
 * is a button in a heading (h3, or `headingLevel`). Height, fade and chevron move with
 * --orbit-duration-accordion (220ms, closing takes a little less) and --orbit-ease-sheet;
 * with reduced motion they switch at once. `hiddenUntilFound` lets the browser's page
 * search find and open closed panels.
 *
 * Built on Base UI Accordion: value, defaultValue and onValueChange (always an array),
 * multiple, disabled, keepMounted.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/accordion
 */

type WithClassName<P> = Omit<P, "className"> & { className?: string };
type HeadingLevel = 2 | 3 | 4 | 5 | 6;

const AccordionContext = React.createContext<{ plain: boolean; headingLevel: HeadingLevel }>({
  plain: false,
  headingLevel: 3,
});

const accordionVariants = cva("w-full min-w-0", {
  variants: {
    variant: {
      glass: [
        "rounded-[calc(var(--orbit-radius)*1.5)] border border-[var(--orbit-border)] text-[var(--orbit-card-foreground)]",
        "bg-[color-mix(in_srgb,var(--orbit-card)_65%,transparent)] backdrop-blur-xl backdrop-saturate-150",
        "shadow-[0_8px_32px_-12px_color-mix(in_srgb,var(--orbit-shadow,#000)_25%,transparent),inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
        // Solid when glass is turned off on a parent (data-orbit-glass="off")
        "[[data-orbit-glass=off]_&]:bg-[var(--orbit-card)] [[data-orbit-glass=off]_&]:backdrop-blur-none [[data-orbit-glass=off]_&]:shadow-[0_1px_2px_0_rgb(0_0_0/0.05)]",
      ].join(" "),
      solid:
        "rounded-[calc(var(--orbit-radius)*1.5)] border border-[var(--orbit-border)] bg-[var(--orbit-card)] text-[var(--orbit-card-foreground)] shadow-[0_1px_2px_0_rgb(0_0_0/0.05)]",
      plain: "text-[var(--orbit-foreground)]",
    },
  },
  defaultVariants: { variant: "glass" },
});

export interface AccordionProps
  extends WithClassName<AccordionPrimitive.Root.Props>,
    VariantProps<typeof accordionVariants> {
  /** false gives the glass variant a solid surface. */
  glass?: boolean;
  /** Level of the heading around each trigger. Default: 3 */
  headingLevel?: HeadingLevel;
}

const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(
  ({ className, variant, glass = true, headingLevel = 3, ...props }, ref) => {
    const surface = variant ?? "glass";
    const context = React.useMemo(() => ({ plain: surface === "plain", headingLevel }), [surface, headingLevel]);
    return (
      <AccordionContext.Provider value={context}>
        <AccordionPrimitive.Root
          ref={ref}
          data-slot="accordion"
          data-variant={surface}
          data-orbit-glass={glass ? undefined : "off"}
          className={cn(accordionVariants({ variant: surface === "glass" && !glass ? "solid" : surface }), className)}
          {...props}
        />
      </AccordionContext.Provider>
    );
  }
);
Accordion.displayName = "Accordion";

export type AccordionItemProps = WithClassName<AccordionPrimitive.Item.Props>;

const AccordionItem = React.forwardRef<HTMLDivElement, AccordionItemProps>(({ className, ...props }, ref) => (
  <AccordionPrimitive.Item
    ref={ref}
    data-slot="accordion-item"
    className={cn(
      "border-b border-[var(--orbit-border)] last:border-b-0",
      // The end items follow the card's corners, for the hover fill and the focus ring
      "first:rounded-t-[inherit] last:rounded-b-[inherit]",
      className
    )}
    {...props}
  />
));
AccordionItem.displayName = "AccordionItem";

export type AccordionTriggerProps = WithClassName<AccordionPrimitive.Trigger.Props>;

/** Bare words become the title, next to an icon or a badge too. Words around an element are one title. */
function withTitle(children: React.ReactNode) {
  const parts = React.Children.toArray(children);
  const isText = (part: React.ReactNode) => typeof part !== "object" && String(part).trim() !== "";
  const from = parts.findIndex(isText);
  if (from < 0) return children;
  let to = parts.length;
  while (!isText(parts[to - 1])) to -= 1;
  return [
    ...parts.slice(0, from),
    <AccordionTitle key="title">{parts.slice(from, to)}</AccordionTitle>,
    ...parts.slice(to),
  ];
}

const AccordionTrigger = React.forwardRef<HTMLButtonElement, AccordionTriggerProps>(
  ({ className, children, ...props }, ref) => {
    const { plain, headingLevel } = React.useContext(AccordionContext);
    return (
      <AccordionPrimitive.Header
        data-slot="accordion-header"
        className="m-0 flex rounded-[inherit]"
        render={headingLevel === 3 ? undefined : React.createElement(`h${headingLevel}`)}
      >
        <AccordionPrimitive.Trigger
          ref={ref}
          data-slot="accordion-trigger"
          className={cn(
            "group/accordion-trigger flex w-full min-w-0 cursor-[var(--orbit-cursor,pointer)] items-center gap-3 text-start outline-none",
            "min-h-[52px] py-[11px] md:min-h-12 md:py-2.5",
            "transition-colors duration-150 motion-reduce:transition-none",
            "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
            plain
              ? "rounded-[calc(var(--orbit-radius)*0.5)] focus-visible:[outline:2px_solid_var(--orbit-ring)] focus-visible:[outline-offset:2px]"
              : [
                  "rounded-[inherit] px-4 data-[panel-open]:rounded-b-none",
                  "hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_3%,transparent)]",
                  "[.dark_&]:hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_5%,transparent)]",
                  "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--orbit-ring)]",
                ],
            className
          )}
          {...props}
        >
          <span
            data-slot="accordion-label"
            className={cn(
              // Icon | title over hint | whatever follows. The empty ::before keeps the icon's column
              "grid min-w-0 flex-1 grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_auto] items-center",
              "before:col-start-1 before:row-span-full before:content-['']",
              "[&>:not([data-slot^=accordion-])]:row-span-full [&>:not([data-slot^=accordion-])]:ms-3",
              "[&>svg:first-child]:col-start-1 [&>svg:first-child]:me-3 [&>svg:first-child]:ms-0",
              "[&>svg:first-child]:size-[18px] [&>svg:first-child]:text-[var(--orbit-muted-foreground)]"
            )}
          >
            {withTitle(children)}
          </span>
          <ChevronDown
            aria-hidden
            data-slot="accordion-chevron"
            className={cn(
              "size-4 shrink-0 text-[var(--orbit-muted-foreground)] transition-transform motion-reduce:transition-none",
              "duration-[calc(var(--orbit-duration-accordion,220ms)*0.82)] ease-[var(--orbit-ease-sheet,cubic-bezier(0.32,0.72,0,1))]",
              "group-data-[panel-open]/accordion-trigger:rotate-180 group-data-[panel-open]/accordion-trigger:duration-[var(--orbit-duration-accordion,220ms)]"
            )}
          />
        </AccordionPrimitive.Trigger>
      </AccordionPrimitive.Header>
    );
  }
);
AccordionTrigger.displayName = "AccordionTrigger";

const AccordionTitle = React.forwardRef<HTMLSpanElement, React.ComponentPropsWithoutRef<"span">>(
  ({ className, ...props }, ref) => {
    const { plain } = React.useContext(AccordionContext);
    return (
      <span
        ref={ref}
        data-slot="accordion-title"
        className={cn(
          "col-start-2 row-start-1 min-w-0 break-words text-[15px] font-medium leading-5 md:text-sm md:leading-5",
          plain && "underline-offset-4 group-hover/accordion-trigger:underline",
          className
        )}
        {...props}
      />
    );
  }
);
AccordionTitle.displayName = "AccordionTitle";

/** A short second line under the title, like the chosen filters. */
const AccordionHint = React.forwardRef<HTMLSpanElement, React.ComponentPropsWithoutRef<"span">>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      data-slot="accordion-hint"
      className={cn(
        "col-start-2 row-start-2 mt-0.5 min-w-0 break-words text-[13px] font-normal leading-[18px] text-[var(--orbit-muted-foreground)]",
        className
      )}
      {...props}
    />
  )
);
AccordionHint.displayName = "AccordionHint";

export type AccordionPanelProps = WithClassName<AccordionPrimitive.Panel.Props>;

/** `className` goes on the content inside, so padding there moves with the height. */
const AccordionPanel = React.forwardRef<HTMLDivElement, AccordionPanelProps>(
  ({ className, children, ...props }, ref) => {
    const { plain } = React.useContext(AccordionContext);
    return (
      <AccordionPrimitive.Panel
        ref={ref}
        data-slot="accordion-panel"
        className={cn(
          "h-[var(--accordion-panel-height)] transition-[height,opacity,clip-path] motion-reduce:transition-none",
          "[transition-duration:var(--orbit-duration-accordion,220ms),var(--orbit-duration-accordion,220ms),0s] ease-[var(--orbit-ease-sheet,cubic-bezier(0.32,0.72,0,1))]",
          "data-[starting-style]:h-0 data-[starting-style]:opacity-0 data-[ending-style]:h-0 data-[ending-style]:opacity-0",
          "data-[ending-style]:[transition-duration:calc(var(--orbit-duration-accordion,220ms)*0.82),calc(var(--orbit-duration-accordion,220ms)*0.82),0s]",
          // Cuts the content at the moving edge only while it moves, so rings and shadows show at rest
          "[clip-path:inset(-100vmax)] [transition-delay:0s,0s,var(--orbit-duration-accordion,220ms)] data-[ending-style]:[transition-delay:0s]",
          "data-[starting-style]:[clip-path:inset(-4px_-4px_0)] data-[ending-style]:[clip-path:inset(-4px_-4px_0)]"
        )}
        {...props}
      >
        <div
          data-slot="accordion-content"
          className={cn(
            "flow-root pb-4 text-[15px] leading-[22px] text-[var(--orbit-muted-foreground)] md:text-sm md:leading-[22px]",
            // Plain: room for the focus ring of the row above
            plain ? "pt-1" : "px-4",
            className
          )}
        >
          {children}
        </div>
      </AccordionPrimitive.Panel>
    );
  }
);
AccordionPanel.displayName = "AccordionPanel";

export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionTitle,
  AccordionHint,
  AccordionPanel,
  accordionVariants,
};
