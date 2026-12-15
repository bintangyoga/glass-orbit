"use client";

import * as React from "react";
import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Switch
 *
 * Turns a setting on or off right away. Mobile first: the track is 48×28px on
 * phones and 40×24px from the md breakpoint (768px) up; size="sm" is 32×18px.
 * The thumb slides with the press motion (--orbit-ease-press / --orbit-duration-press),
 * so data-orbit-motion="bouncy" gives it a small overshoot.
 *
 * Give it a label with a horizontal Field (glass-orbit add field). The whole row
 * is the tap target, and the label is linked for screen readers:
 *
 * <Field orientation="horizontal">
 *   <FieldContent>
 *     <FieldLabel>Email notifications</FieldLabel>
 *     <FieldDescription>When a code is redeemed</FieldDescription>
 *   </FieldContent>
 *   <Switch defaultChecked />
 * </Field>
 *
 * Built on Base UI Switch: checked, defaultChecked, onCheckedChange(checked),
 * name and value (sent with forms), disabled, readOnly, required.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/switch
 */

const switchVariants = cva(
  [
    "group/switch relative inline-flex shrink-0 cursor-[var(--orbit-cursor,pointer)] items-center rounded-full border p-px",
    "border-[color-mix(in_srgb,var(--orbit-foreground)_8%,transparent)]",
    "transition-[background-color,border-color,box-shadow] duration-200 outline-none",
    "focus-visible:ring-[3px] focus-visible:ring-[color-mix(in_srgb,var(--orbit-ring)_30%,transparent)]",
    // On: the brand colour with a thin highlight along the top, like the default Button
    "data-[checked]:border-[color-mix(in_srgb,var(--orbit-gradient-shadow)_30%,transparent)] data-[checked]:bg-[var(--orbit-primary)]",
    "data-[checked]:shadow-[inset_0_1px_0_color-mix(in_srgb,var(--orbit-highlight)_25%,transparent)]",
    // Depth styles: a recessed track when off, a 3D brand fill when on
    "orbit-sunken orbit-volume-on [--orbit-volume-glow:30%] [font-size:0.625rem]",
    "data-[invalid]:border-[var(--orbit-destructive)]",
    "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
    "data-[readonly]:cursor-default",
  ].join(" "),
  {
    variants: {
      variant: {
        glass: "bg-[color-mix(in_srgb,var(--orbit-foreground)_14%,transparent)] backdrop-blur-md",
        solid: "bg-[color-mix(in_srgb,var(--orbit-foreground)_12%,var(--orbit-background))]",
      },
      size: {
        // In a horizontal Field the track is 4px taller than the label's first line,
        // so it pulls in 2px top and bottom to line up with it.
        default:
          "h-7 w-12 md:h-6 md:w-10 group-data-[orientation=horizontal]/field:-my-0.5 group-data-[slot=field-item]/item:-my-0.5",
        sm: "h-[18px] w-8 group-data-[orientation=horizontal]/field:mt-[3px] group-data-[slot=field-item]/item:mt-[3px]",
      },
    },
    defaultVariants: {
      variant: "glass",
      size: "default",
    },
  }
);

const thumbVariants = cva(
  [
    "pointer-events-none block rounded-full bg-white",
    "shadow-[0_1px_3px_rgb(10_10_31/0.25),0_0_0_0.5px_rgb(10_10_31/0.04)]",
    // A 3D thumb (depth styles): white, lighter at the top, a soft shade at the bottom
    "orbit-volume [--orbit-volume-base:#fff] [--orbit-volume-border:rgb(10_10_31/0.1)] [--orbit-volume-glow:0%] [--orbit-volume-bottom:94%] border",
    "transition-transform duration-[var(--orbit-duration-press,200ms)] ease-[var(--orbit-ease-press,cubic-bezier(0.4,0,0.2,1))]",
    "motion-reduce:transition-none",
  ].join(" "),
  {
    variants: {
      size: {
        default: "size-6 data-[checked]:translate-x-5 md:size-5 md:data-[checked]:translate-x-4 [font-size:0.5rem]",
        sm: "size-3.5 data-[checked]:translate-x-3.5 [font-size:0.3rem]",
      },
    },
    defaultVariants: { size: "default" },
  }
);

export interface SwitchProps
  extends Omit<SwitchPrimitive.Root.Props, "className">,
    VariantProps<typeof switchVariants> {
  className?: string;
  /** Classes for the round thumb. */
  thumbClassName?: string;
}

const Switch = React.forwardRef<HTMLElement, SwitchProps>(
  ({ className, thumbClassName, variant, size, ...props }, ref) => (
    <SwitchPrimitive.Root
      ref={ref}
      data-slot="switch"
      className={cn(switchVariants({ variant, size }), className)}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(thumbVariants({ size }), thumbClassName)}
      />
    </SwitchPrimitive.Root>
  )
);
Switch.displayName = "Switch";

export { Switch, switchVariants };
