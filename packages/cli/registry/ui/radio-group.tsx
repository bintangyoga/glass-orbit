"use client";

import * as React from "react";
import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Radio Group
 *
 * Pick one of a few options that are all visible. Mobile first: a 22px circle on
 * phones and 18px from the md breakpoint (768px) up, filled with the brand colour
 * and a white dot when chosen. Arrow keys move between options.
 *
 * Give the group a title and each option a label (glass-orbit add field). In a
 * FieldItem the circle takes taps in a 44px square on phones, and so does its label
 * text. On its own it is 22px: leave room around it, or put it in a FieldItem.
 *
 * <Field name="duration">
 *   <FieldSet render={<RadioGroup defaultValue="30" />}>
 *     <FieldLegend>Access</FieldLegend>
 *     <FieldItem>
 *       <RadioGroupItem value="7" />
 *       <FieldLabel>7 days</FieldLabel>
 *     </FieldItem>
 *     <FieldItem>
 *       <RadioGroupItem value="30" />
 *       <FieldContent>
 *         <FieldLabel>30 days</FieldLabel>
 *         <FieldDescription>Most picked</FieldDescription>
 *       </FieldContent>
 *     </FieldItem>
 *   </FieldSet>
 * </Field>
 *
 * Options side by side: put the classes on the FieldSet, whose own grid wins over the
 * RadioGroup's: <FieldSet className="flex flex-wrap gap-x-6" render={<RadioGroup />}>.
 *
 * Built on Base UI RadioGroup and Radio: value, defaultValue,
 * onValueChange(value), name, disabled, readOnly, required.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/radio-group
 */

type WithClassName<P> = Omit<P, "className"> & { className?: string };

const RadioGroup = React.forwardRef<HTMLDivElement, WithClassName<RadioGroupPrimitive.Props>>(
  ({ className, ...props }, ref) => (
    <RadioGroupPrimitive
      ref={ref}
      data-slot="radio-group"
      className={cn("grid", className)}
      {...props}
    />
  )
);
RadioGroup.displayName = "RadioGroup";

const radioVariants = cva(
  [
    "relative inline-flex shrink-0 cursor-[var(--orbit-cursor,pointer)] items-center justify-center rounded-full",
    "size-[22px] md:size-[18px]",
    "border-[1.5px] border-[color-mix(in_srgb,var(--orbit-foreground)_38%,transparent)]",
    "outline-none transition-[background-color,border-color,box-shadow] duration-150",
    "focus-visible:ring-[3px] focus-visible:ring-[color-mix(in_srgb,var(--orbit-ring)_30%,transparent)]",
    "data-[checked]:border-[var(--orbit-primary)] data-[checked]:bg-[var(--orbit-primary)]",
    "data-[invalid]:border-[var(--orbit-destructive)] aria-[invalid=true]:border-[var(--orbit-destructive)]",
    "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
    "data-[readonly]:cursor-default",
    // Line up with the first line of the label beside it
    "group-data-[orientation=horizontal]/field:mt-px group-data-[slot=field-item]/item:mt-px",
    // Phones: an invisible 44px touch area, as tall as the row, so it never covers the next option
    "max-md:group-data-[slot=field-item]/item:after:absolute max-md:group-data-[slot=field-item]/item:after:-inset-[12.5px]",
  ].join(" "),
  {
    variants: {
      variant: {
        glass: "bg-[color-mix(in_srgb,var(--orbit-background)_45%,transparent)] backdrop-blur-md",
        solid: "bg-[var(--orbit-background)]",
      },
    },
    defaultVariants: {
      variant: "glass",
    },
  }
);

export interface RadioGroupItemProps
  extends Omit<RadioPrimitive.Root.Props, "className">,
    VariantProps<typeof radioVariants> {
  className?: string;
}

const RadioGroupItem = React.forwardRef<HTMLElement, RadioGroupItemProps>(
  ({ className, variant, ...props }, ref) => (
    <RadioPrimitive.Root
      ref={ref}
      data-slot="radio-group-item"
      className={cn(radioVariants({ variant }), className)}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        className={cn(
          "block size-2 rounded-full bg-[var(--orbit-primary-foreground)] md:size-[7px]",
          "transition-[transform,opacity] duration-[var(--orbit-duration-press,200ms)] ease-[var(--orbit-ease-press,cubic-bezier(0.4,0,0.2,1))]",
          "data-[starting-style]:scale-0 data-[ending-style]:scale-0 data-[ending-style]:opacity-0",
          "motion-reduce:transition-none"
        )}
      />
    </RadioPrimitive.Root>
  )
);
RadioGroupItem.displayName = "RadioGroupItem";

export { RadioGroup, RadioGroupItem, radioVariants };
