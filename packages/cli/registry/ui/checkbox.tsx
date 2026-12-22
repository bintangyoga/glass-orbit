"use client";

import * as React from "react";
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { CheckboxGroup as CheckboxGroupPrimitive } from "@base-ui/react/checkbox-group";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Checkbox
 *
 * Mobile first: a 22px box on phones and 18px from the md breakpoint (768px) up.
 * Checked and indeterminate fill with the brand colour; an invalid box gets a red edge.
 * On phones an invisible 44px area around the box takes the tap.
 * The edge uses the text colour at 38%, so an empty box stays easy to see on glass.
 *
 * Give it a label with a horizontal Field (glass-orbit add field). The whole row
 * is the tap target, at least 44px tall on phones:
 *
 * <Field orientation="horizontal">
 *   <Checkbox defaultChecked />
 *   <FieldLabel>Email the code to the buyer</FieldLabel>
 * </Field>
 *
 * Several choices: wrap them in CheckboxGroup, with a FieldItem per option.
 *
 * <Field>
 *   <FieldSet render={<CheckboxGroup defaultValue={["email"]} />}>
 *     <FieldLegend>Send the code by</FieldLegend>
 *     <FieldItem>
 *       <Checkbox value="email" />
 *       <FieldLabel>Email</FieldLabel>
 *     </FieldItem>
 *     …
 *   </FieldSet>
 * </Field>
 *
 * Built on Base UI Checkbox and CheckboxGroup: checked, defaultChecked,
 * onCheckedChange(checked), indeterminate, name and value, disabled, required.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/checkbox
 */

const checkboxVariants = cva(
  [
    "group/checkbox relative inline-flex shrink-0 cursor-[var(--orbit-cursor,pointer)] items-center justify-center",
    "size-[22px] rounded-[var(--orbit-checkbox-radius,6px)] md:size-[18px] md:rounded-[var(--orbit-checkbox-radius,5px)]",
    // 44px touch area on phones; it takes no space in the layout
    "after:absolute after:-inset-[12.5px] after:content-[''] md:after:hidden",
    "border-[1.5px] border-[color-mix(in_srgb,var(--orbit-foreground)_38%,transparent)]",
    "text-[var(--orbit-primary-foreground)] outline-none",
    "transition-[background-color,border-color,box-shadow] duration-150",
    "focus-visible:ring-[3px] focus-visible:ring-[color-mix(in_srgb,var(--orbit-ring)_30%,transparent)]",
    "data-[checked]:border-[var(--orbit-primary)] data-[checked]:bg-[var(--orbit-primary)]",
    "data-[indeterminate]:border-[var(--orbit-primary)] data-[indeterminate]:bg-[var(--orbit-primary)]",
    "data-[invalid]:border-[var(--orbit-destructive)] aria-[invalid=true]:border-[var(--orbit-destructive)]",
    "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
    "data-[readonly]:cursor-default",
    // Line up with the first line of the label beside it
    "group-data-[orientation=horizontal]/field:mt-px group-data-[slot=field-item]/item:mt-px",
  ].join(" "),
  {
    variants: {
      // "rounded": small rounded corners (the default). "round": a circle. Without it,
      // data-orbit-shape="pill" (on <html> or a parent) makes every checkbox round.
      shape: {
        rounded: "[--orbit-checkbox-radius:6px] md:[--orbit-checkbox-radius:5px]",
        round: "[--orbit-checkbox-radius:9999px]",
      },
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

export interface CheckboxProps
  extends Omit<CheckboxPrimitive.Root.Props, "className">,
    VariantProps<typeof checkboxVariants> {
  className?: string;
}

const Checkbox = React.forwardRef<HTMLElement, CheckboxProps>(
  ({ className, variant, shape, ...props }, ref) => (
    <CheckboxPrimitive.Root
      ref={ref}
      data-slot="checkbox"
      className={cn(checkboxVariants({ variant, shape }), className)}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className={cn(
          "flex items-center justify-center",
          "transition-[transform,opacity] duration-[var(--orbit-duration-press,200ms)] ease-[var(--orbit-ease-press,cubic-bezier(0.4,0,0.2,1))]",
          "data-[starting-style]:scale-50 data-[starting-style]:opacity-0",
          "data-[ending-style]:scale-50 data-[ending-style]:opacity-0",
          "motion-reduce:transition-none"
        )}
      >
        <Check
          aria-hidden
          strokeWidth={3}
          className="size-4 md:size-3 group-data-[indeterminate]/checkbox:hidden"
        />
        <Minus
          aria-hidden
          strokeWidth={3}
          className="hidden size-4 md:size-3 group-data-[indeterminate]/checkbox:block"
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
);
Checkbox.displayName = "Checkbox";

type WithClassName<P> = Omit<P, "className"> & { className?: string };

/** Shares one value (an array) between the checkboxes inside it. */
const CheckboxGroup = React.forwardRef<HTMLDivElement, WithClassName<CheckboxGroupPrimitive.Props>>(
  ({ className, ...props }, ref) => (
    <CheckboxGroupPrimitive
      ref={ref}
      data-slot="checkbox-group"
      className={cn("grid", className)}
      {...props}
    />
  )
);
CheckboxGroup.displayName = "CheckboxGroup";

export { Checkbox, CheckboxGroup, checkboxVariants };
