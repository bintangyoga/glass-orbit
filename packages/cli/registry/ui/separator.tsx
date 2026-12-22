"use client";

import * as React from "react";
import { Separator as SeparatorPrimitive } from "@base-ui/react/separator";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Separator
 *
 * A 1px line between things that belong apart, in the same colour as the lines of
 * Card and Table. Text goes in as children:
 *
 * <Separator />
 * <Separator orientation="vertical" />
 * <Separator>or</Separator>
 * <Separator align="start">Yesterday</Separator>
 * <Separator inset />
 *
 * It has no margin of its own: the space comes from the gap of the layout around it.
 * Vertical fills the height of its flex row; className="h-5 self-center" makes a shorter
 * line in a toolbar. `inset` keeps a Card's padding on both sides (16px, 24px from
 * 640px). Set --orbit-separator-inset for another amount, one value or a start and an
 * end: style={{ "--orbit-separator-inset": "68px 0px" }}.
 *
 * Screen readers get a separator with its orientation; `decorative` hides it. With text
 * only the lines are hidden and the words are read as normal text, because a separator
 * role would hide them. No surface, so no `glass` prop. Built on Base UI Separator.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/separator
 */

export interface SeparatorProps extends Omit<SeparatorPrimitive.Props, "className" | "style"> {
  className?: string;
  /** Also takes CSS variables, such as --orbit-separator-inset. */
  style?: React.CSSProperties & { [variable: `--${string}`]: string | number | undefined };
  /** Where the text sits. Default: "center" */
  align?: "start" | "center" | "end";
  /** Leaves the Card's padding free on both sides of a horizontal line. */
  inset?: boolean;
  /** Only visual: hidden from screen readers. No effect with text. */
  decorative?: boolean;
}

const INSET =
  "self-stretch [margin-inline:var(--orbit-separator-inset,1rem)] sm:[margin-inline:var(--orbit-separator-inset,1.5rem)]";

const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(
  (
    { className, orientation = "horizontal", align = "center", inset = false, decorative = false, render, children, ...props },
    ref
  ) => {
    const vertical = orientation === "vertical";
    const layout = vertical ? "self-stretch" : inset ? INSET : "w-full";

    if (React.Children.toArray(children).length > 0) {
      return (
        <SeparatorText
          ref={ref}
          orientation={orientation}
          align={align}
          render={render}
          className={cn(layout, className)}
          {...props}
        >
          {children}
        </SeparatorText>
      );
    }

    return (
      <SeparatorPrimitive
        ref={ref}
        data-slot="separator"
        orientation={orientation}
        render={render}
        className={cn("shrink-0 bg-[var(--orbit-border)]", vertical ? "w-px" : "h-px", layout, className)}
        {...(decorative ? { role: "none", "aria-hidden": true, "aria-orientation": undefined } : {})}
        {...props}
      />
    );
  }
);
Separator.displayName = "Separator";

const SeparatorText = React.forwardRef<HTMLDivElement, Omit<SeparatorProps, "inset" | "decorative">>(
  ({ className, orientation = "horizontal", align, render, children, ...props }, ref) => {
    const vertical = orientation === "vertical";
    const line = (
      <span
        aria-hidden
        data-slot="separator-line"
        className={cn("flex-1 bg-[var(--orbit-border)]", vertical ? "w-px" : "h-px")}
      />
    );
    return useRender({
      defaultTagName: "div",
      render: render as useRender.RenderProp<{ orientation: typeof orientation }>,
      ref,
      state: { orientation },
      props: {
        "data-slot": "separator",
        className: cn(
          "flex items-center gap-3 text-[13px] leading-5 text-[var(--orbit-muted-foreground)]",
          vertical && "flex-col",
          className
        ),
        ...props,
        children: (
          <>
            {align === "start" ? null : line}
            <span data-slot="separator-text" className="min-w-0">
              {children}
            </span>
            {align === "end" ? null : line}
          </>
        ),
      },
    });
  }
);
SeparatorText.displayName = "SeparatorText";

export { Separator };
