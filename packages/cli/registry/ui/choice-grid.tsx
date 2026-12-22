"use client";

import * as React from "react";
import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit ChoiceGrid
 *
 * Pick one of a few options shown as cards, each with an icon, a title and a short
 * example, so people know what every option means:
 *
 * <ChoiceGrid label="What is it for?" value={category} onValueChange={setCategory}>
 *   <ChoiceGridItem value="software" icon={<Laptop />} description="e.g. Canva, Google Workspace">
 *     Software
 *   </ChoiceGridItem>
 *   <ChoiceGridItem value="ads" icon={<Megaphone />} description="e.g. Instagram ads">
 *     Ads
 *   </ChoiceGridItem>
 * </ChoiceGrid>
 *
 * Mobile first: two columns on phones and `columns` (default 3) from the md
 * breakpoint (768px) up, cards at least 76px tall. It is a radio group: arrow keys move
 * between cards, the whole card is the tap target. The chosen card has a brand border,
 * a tint and a check mark, so it never rests on colour alone. `invalid` gives a red
 * border. glass={false} gives opaque cards.
 *
 * In a Field, FieldLabel names the group; each card keeps its own title as its name.
 *
 * Built on Base UI RadioGroup and Radio: value, defaultValue, onValueChange(value),
 * name, disabled, readOnly, required.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/choice-grid
 */

const COLUMNS = {
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
} as const;

export interface ChoiceGridProps extends Omit<RadioGroupPrimitive.Props, "className"> {
  className?: string;
  /** Name for screen readers when there is no visible legend. */
  label?: string;
  /** Columns from 768px up; phones always get two. Default 3. */
  columns?: keyof typeof COLUMNS;
  invalid?: boolean;
  /** Glass cards (default) or opaque. */
  glass?: boolean;
}

const ChoiceGrid = React.forwardRef<HTMLDivElement, ChoiceGridProps>(
  ({ className, label, columns = 3, invalid, glass = true, ...props }, ref) => (
    <RadioGroupPrimitive
      ref={ref}
      data-slot="choice-grid"
      data-orbit-glass={glass ? undefined : "off"}
      aria-label={label}
      aria-invalid={invalid || undefined}
      className={cn("grid grid-cols-2 gap-3", COLUMNS[columns], className)}
      {...props}
    />
  )
);
ChoiceGrid.displayName = "ChoiceGrid";

export interface ChoiceGridItemProps extends Omit<RadioPrimitive.Root.Props, "className" | "children"> {
  className?: string;
  /** Small icon before the title. */
  icon?: React.ReactNode;
  /** A short example under the title, cut after two lines. */
  description?: React.ReactNode;
  /** The title. */
  children: React.ReactNode;
}

const ChoiceGridItem = React.forwardRef<HTMLElement, ChoiceGridItemProps>(
  ({ className, icon, description, children, id, ...props }, ref) => {
    const autoId = React.useId();
    const titleId = `${autoId}-title`;
    const descriptionId = `${autoId}-description`;
    return (
      <RadioPrimitive.Root
        ref={ref}
        data-slot="choice-grid-item"
        // null: a Field's label must not point at one card. It names the group instead
        id={id ?? (null as unknown as undefined)}
        aria-labelledby={props["aria-label"] ? undefined : titleId}
        aria-describedby={description ? descriptionId : undefined}
        className={cn(
          "group/choice relative grid min-h-[76px] cursor-[var(--orbit-cursor,pointer)] content-start gap-1.5 rounded-[var(--orbit-radius)] border p-3 text-left outline-none",
          "border-[var(--orbit-border)] bg-[color-mix(in_srgb,var(--orbit-card)_65%,transparent)] backdrop-blur-xl backdrop-saturate-150",
          "[[data-orbit-glass=off]_&]:bg-[var(--orbit-card)] [[data-orbit-glass=off]_&]:backdrop-blur-none",
          "transition-[background-color,border-color,box-shadow] duration-150 motion-reduce:transition-none",
          "hover:bg-[var(--orbit-muted)]",
          "focus-visible:ring-[3px] focus-visible:ring-[color-mix(in_srgb,var(--orbit-ring)_35%,transparent)]",
          "data-[checked]:border-[var(--orbit-primary)] data-[checked]:bg-[color-mix(in_srgb,var(--orbit-primary)_10%,var(--orbit-card))]",
          "[[aria-invalid=true]_&]:border-[var(--orbit-destructive)]",
          "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[readonly]:cursor-default",
          className
        )}
        {...props}
      >
        <span className="flex items-center gap-2 pr-6 text-sm font-medium text-[var(--orbit-card-foreground)]">
          {icon ? (
            <span aria-hidden className="flex shrink-0 [&_svg]:size-4">
              {icon}
            </span>
          ) : null}
          <span id={titleId} className="min-w-0">
            {children}
          </span>
        </span>
        {description ? (
          <span id={descriptionId} data-slot="choice-grid-description" className="line-clamp-2 text-xs text-[var(--orbit-muted-foreground)]">
            {description}
          </span>
        ) : null}
        <RadioPrimitive.Indicator
          data-slot="choice-grid-indicator"
          className="absolute right-3 top-3 grid size-[18px] place-items-center rounded-full bg-[var(--orbit-primary)] text-[var(--orbit-primary-foreground)]"
        >
          <Check aria-hidden className="size-3" strokeWidth={3} />
        </RadioPrimitive.Indicator>
      </RadioPrimitive.Root>
    );
  }
);
ChoiceGridItem.displayName = "ChoiceGridItem";

export { ChoiceGrid, ChoiceGridItem };
