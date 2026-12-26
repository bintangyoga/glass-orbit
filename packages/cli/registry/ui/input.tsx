"use client";

import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Input
 *
 * Mobile first: 44px tall with 17px text on small screens (so iOS Safari does
 * not zoom in on focus), a little more compact from the md breakpoint (768px) up.
 * size="sm" | "default" | "lg": 36 / 44 / 56px on phones, 32 / 40 / 48px from md up.
 * Text, an icon or a button inside the field: Input Group (glass-orbit add input-group).
 * Mark errors with aria-invalid, or put it in a <Field invalid> (glass-orbit add field):
 * inside a Field the label, hint and error are linked to it for screen readers.
 *
 * <Input type="email" placeholder="you@example.com" />
 *
 * Built on Base UI Input, so it also takes onValueChange(value).
 *
 * @see https://orbit.bintangyoga.dev/docs/components/input
 */

const inputVariants = cva(
  [
    "flex w-full items-center py-0 leading-normal min-w-0 rounded-[var(--orbit-control-radius,var(--orbit-radius))] border border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_36%,var(--orbit-input))))] [.dark_&]:border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_18%,var(--orbit-input))))]",
    "text-[var(--orbit-foreground)] placeholder:text-[var(--orbit-muted-foreground)]",
    "transition-[border-color,box-shadow] duration-150 outline-none",
    "focus-visible:border-[var(--orbit-ring)] [.dark_&]:focus-visible:border-[var(--orbit-ring)] focus-visible:ring-[3px] focus-visible:ring-[color-mix(in_srgb,var(--orbit-ring)_30%,transparent)]",
    "aria-[invalid=true]:border-[var(--orbit-destructive)] [.dark_&]:aria-[invalid=true]:border-[var(--orbit-destructive)] aria-[invalid=true]:ring-[color-mix(in_srgb,var(--orbit-destructive)_25%,transparent)]",
    "data-[invalid]:border-[var(--orbit-destructive)] [.dark_&]:data-[invalid]:border-[var(--orbit-destructive)] data-[invalid]:ring-[color-mix(in_srgb,var(--orbit-destructive)_25%,transparent)]",
    // Grey and muted, not faded. iOS fades disabled fields by itself, so opacity is set back.
    "disabled:cursor-not-allowed disabled:bg-[var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background)))] disabled:border-[var(--orbit-field-disabled-border,var(--orbit-border))] disabled:text-[var(--orbit-muted-foreground)] disabled:opacity-100",
    "[.dark_&]:disabled:bg-[var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_2.5%,var(--orbit-background)))] [.dark_&]:disabled:border-[var(--orbit-field-disabled-border,var(--orbit-border))]",
    // Read-only: the same grey as disabled, with the text and border of a ready field
    "[&[readonly]:not(:disabled)]:bg-[var(--orbit-field-readonly,var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background))))] [.dark_&[readonly]:not(:disabled)]:bg-[var(--orbit-field-readonly,var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_2.5%,var(--orbit-background))))]",
    // Hover mixes some of the text colour into the border. Focus, error and disabled have borders of their own
    "[@media(hover:hover)]:[&:hover:not([readonly])]:[--orbit-field-lift:var(--orbit-field-hover,20%)]",
    "file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-[var(--orbit-foreground)]",
  ].join(" "),
  {
    variants: {
      variant: {
        // No inset shadow: one offset 1px down made the top edge look thicker and
        // darker than the sides.
        // Near white in light, a little lighter than the page in dark. Grey means disabled.
        // --orbit-field and --orbit-field-border change it for every field at once.
        glass: "bg-[var(--orbit-field,color-mix(in_srgb,var(--orbit-foreground)_1%,var(--orbit-background)))] [.dark_&]:bg-[var(--orbit-field,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background)))] backdrop-blur-md",
        solid: "bg-[var(--orbit-background)]",
      },
      // Each size steps about 8px in height on phones (36 / 44 / 56px) and desktop
      // (32 / 40 / 48px), so the sizes read as different. Phone text stays 16px or
      // more, so iOS Safari does not zoom in on focus.
      // Corner shape. Without it, --orbit-shape (on <html> or a parent) decides: rounded by default.
      shape: {
        rounded: "[--orbit-control-radius:var(--orbit-radius)] [--orbit-control-inset:0rem]",
        pill: "[--orbit-control-radius:9999px] [--orbit-control-inset:0.375rem]",
      },
      size: {
        sm: "h-9 px-[calc(0.75rem+var(--orbit-control-inset,0rem))] text-base md:h-8 md:px-[calc(0.625rem+var(--orbit-control-inset,0rem))] md:text-[13px]",
        default: "h-11 px-[calc(0.875rem+var(--orbit-control-inset,0rem))] text-[17px] md:h-10 md:text-[15px]",
        lg: "h-14 px-[calc(1.25rem+var(--orbit-control-inset,0rem))] text-xl md:h-12 md:px-[calc(1rem+var(--orbit-control-inset,0rem))] md:text-[17px]",
      },
    },
    defaultVariants: {
      variant: "glass",
      size: "default",
    },
  }
);

export interface InputProps
  extends Omit<InputPrimitive.Props, "size" | "className">,
    VariantProps<typeof inputVariants> {
  className?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, variant, size, shape, type = "text", ...props }, ref) => (
    <InputPrimitive
      ref={ref as React.Ref<HTMLElement>}
      type={type}
      data-slot="input"
      className={cn(inputVariants({ variant, size, shape }), className)}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input, inputVariants };
