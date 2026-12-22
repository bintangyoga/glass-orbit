"use client";

import * as React from "react";
import { CircleHelp } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  type PopoverContentProps,
  type PopoverProps,
} from "./popover";

/**
 * glass-orbit HelpHint
 *
 * A small ? next to a label. A tap or click opens one or two sentences above it:
 *
 * <HelpHint label="Repeat rate">Buyers who ordered again within 60 days.</HelpHint>
 *
 * It is a Popover, not a Tooltip: a tooltip needs a pointer to hover with, so nobody on
 * a phone could read it. The panel stays small on phones too; layout="responsive" gives
 * a bottom sheet there, for longer help.
 *
 * In a Field it goes next to the label, not inside it (a tap there would focus the input):
 * <FieldLabelRow className="justify-start gap-1.5">
 *   <FieldLabel>Lead time</FieldLabel>
 *   <HelpHint label="Lead time">…</HelpHint>
 * </FieldLabelRow>
 *
 * In running text, such as a StatCard label, put it right after the last word with no
 * space: label={<>Repeat rate<HelpHint label="Repeat rate">…</HelpHint></>}. It brings its
 * own gap and stays with that word when the label wraps.
 *
 * For your own trigger or content, use the parts, or a PopoverTrigger for a text button:
 * <Popover modal={false}>
 *   <HelpHintTrigger label="Repeat rate" />
 *   <HelpHintContent label="Repeat rate">…</HelpHintContent>
 * </Popover>
 *
 * Never put anything here that people need to finish the form: that goes in FieldDescription.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/help-hint
 */

// ── Trigger ──
export interface HelpHintTriggerProps extends Omit<React.ComponentPropsWithoutRef<typeof PopoverTrigger>, "className"> {
  className?: string;
  /** What the hint explains. The button is read as "Help: " and this. */
  label: string;
  /** The button's whole name for screen readers, e.g. in another language. Default: "Help: {label}" */
  triggerLabel?: string;
}

const HelpHintTrigger = React.forwardRef<HTMLButtonElement, HelpHintTriggerProps>(
  ({ className, label, triggerLabel = `Help: ${label}`, children, ...props }, ref) => (
    <span
      data-slot="help-hint"
      // A gap of its own in running text; FieldLabelRow already has one
      className="ml-1.5 whitespace-nowrap [[data-slot=field-label-row]_&]:ml-0 [[data-slot=field-label-row]_&]:inline-flex [[data-slot=field-label-row]_&]:items-center"
    >
      {/* Word joiner: no line break between the last word and the ? */}
      {"\u2060"}
      <PopoverTrigger
        ref={ref}
        data-slot="help-hint-trigger"
        aria-label={triggerLabel}
        className={cn(
          "relative inline-flex size-[18px] shrink-0 items-center justify-center rounded-full align-[-4px] md:size-4 md:align-[-3px]",
          "cursor-[var(--orbit-cursor,pointer)] text-[var(--orbit-muted-foreground)] transition-colors",
          "hover:text-[var(--orbit-foreground)] focus-visible:text-[var(--orbit-foreground)]",
          "data-[popup-open]:text-[color-mix(in_srgb,var(--orbit-primary)_75%,var(--orbit-foreground))]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--orbit-background)]",
          "[&_svg]:size-full [-webkit-tap-highlight-color:transparent]",
          // A 44px touch area on phones, not drawn. Above a field it ends where the input starts.
          "after:absolute after:inset-x-[-13px] after:bottom-[-13px] after:top-[-13px] after:content-[''] md:after:hidden",
          "[[data-slot=field-label-row]_&]:after:bottom-[-9px] [[data-slot=field-label-row]_&]:after:top-[-17px]",
          className
        )}
        {...props}
      >
        {children ?? <CircleHelp aria-hidden />}
      </PopoverTrigger>
    </span>
  )
);
HelpHintTrigger.displayName = "HelpHintTrigger";

// ── Content ──
/**
 * Links in the text are underlined. A link of its own after a paragraph is underlined on
 * hover only, and takes touches 12px above and below it on phones.
 */
const LINKS = [
  "[&_a]:rounded-sm [&_a]:font-medium [&_a]:text-[color-mix(in_srgb,var(--orbit-primary)_75%,var(--orbit-foreground))] [&_a]:underline [&_a]:underline-offset-4",
  "[&_a:focus-visible]:outline-none [&_a:focus-visible]:ring-2 [&_a:focus-visible]:ring-[var(--orbit-ring)]",
  "[&>p+a]:relative [&>p+a]:block [&>p+a]:w-fit [&>p+a]:no-underline [&>p+a:hover]:underline",
  "[&>p+a::after]:absolute [&>p+a::after]:inset-x-0 [&>p+a::after]:-inset-y-3 [&>p+a::after]:content-[''] md:[&>p+a::after]:hidden",
].join(" ");

export interface HelpHintContentProps extends Omit<PopoverContentProps, "title"> {
  /** Names the panel for screen readers, and is the title of the sheet when there is no `title`. */
  label: string;
  /** A title above the text. */
  title?: React.ReactNode;
  /** Glass panel (default) or solid. */
  glass?: boolean;
}

const HelpHintContent = React.forwardRef<HTMLDivElement, HelpHintContentProps>(
  (
    { className, label, title, glass = true, variant, layout = "popover", side = "top", collisionPadding = 16, children, ...props },
    ref
  ) => {
    const isPanel = layout === "popover";
    return (
      <PopoverContent
        ref={ref}
        data-slot="help-hint-content"
        data-orbit-glass={glass ? undefined : "off"}
        aria-label={isPanel && title == null ? label : undefined}
        layout={layout}
        variant={glass ? variant : "solid"}
        side={side}
        collisionPadding={collisionPadding}
        className={cn(
          "[[data-orbit-glass=off]_&]:bg-[var(--orbit-popover)] [[data-orbit-glass=off]_&]:backdrop-blur-none",
          isPanel && "w-[17.5rem] max-w-[calc(100vw-2rem)] gap-1 px-3.5 py-3 md:w-64",
          layout === "responsive" && "md:w-64 md:gap-1 md:px-3.5 md:py-3",
          className
        )}
        {...props}
      >
        {(title != null || !isPanel) && (
          // The label is a title on the sheet only; hidden on the panel, it still names it
          <PopoverHeader className={cn(title == null && layout === "responsive" && "md:hidden")}>
            <PopoverTitle className={cn(isPanel && "text-sm", isPanel ? "leading-5" : "md:leading-5")}>
              {title ?? label}
            </PopoverTitle>
          </PopoverHeader>
        )}
        <PopoverDescription
          data-slot="help-hint-text"
          // A div, so paragraphs and links fit in it
          render={<div />}
          className={cn(
            "leading-5 text-[var(--orbit-popover-foreground)] [overflow-wrap:anywhere]",
            isPanel ? "[&>*+*]:mt-2" : "[&>*+*]:mt-3",
            layout === "responsive" && "md:[&>*+*]:mt-2",
            LINKS
          )}
        >
          {children}
        </PopoverDescription>
      </PopoverContent>
    );
  }
);
HelpHintContent.displayName = "HelpHintContent";

// ── Short form ──
export interface HelpHintProps
  extends Pick<HelpHintTriggerProps, "label" | "triggerLabel" | "className">,
    Pick<HelpHintContentProps, "title" | "side" | "align" | "layout" | "glass" | "closeLabel" | "children">,
    Pick<PopoverProps, "open" | "defaultOpen" | "onOpenChange"> {}

/** The ? and its text in one. `className` and the ref go to the ? button. */
const HelpHint = React.forwardRef<HTMLButtonElement, HelpHintProps>(
  ({ label, triggerLabel, className, layout = "popover", open, defaultOpen, onOpenChange, ...content }, ref) => (
    // The small panel never locks the page; the sheet does on phones, as in Popover
    <Popover modal={layout === "popover" ? false : undefined} open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <HelpHintTrigger ref={ref} label={label} triggerLabel={triggerLabel} className={className} />
      <HelpHintContent label={label} layout={layout} {...content} />
    </Popover>
  )
);
HelpHint.displayName = "HelpHint";

export { HelpHint, HelpHintTrigger, HelpHintContent };
