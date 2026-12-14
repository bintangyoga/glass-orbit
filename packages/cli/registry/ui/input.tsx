"use client";

import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Input
 *
 * Mobile first: 44px tall with 16px text on small screens (so iOS Safari does
 * not zoom in on focus), a little more compact from the md breakpoint (768px) up.
 * size="sm" | "default" | "lg": 36 / 44 / 56px on phones, 32 / 40 / 48px from md up.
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
    "flex w-full min-w-0 rounded-[var(--orbit-radius)] border border-[var(--orbit-input)]",
    "text-[var(--orbit-foreground)] placeholder:text-[var(--orbit-muted-foreground)]",
    "transition-[border-color,box-shadow] duration-150 outline-none",
    "focus-visible:border-[var(--orbit-ring)] focus-visible:ring-[3px] focus-visible:ring-[color-mix(in_srgb,var(--orbit-ring)_30%,transparent)]",
    "aria-[invalid=true]:border-[var(--orbit-destructive)] aria-[invalid=true]:ring-[color-mix(in_srgb,var(--orbit-destructive)_25%,transparent)]",
    "data-[invalid]:border-[var(--orbit-destructive)] data-[invalid]:ring-[color-mix(in_srgb,var(--orbit-destructive)_25%,transparent)]",
    "disabled:cursor-not-allowed disabled:opacity-50",
    "file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-[var(--orbit-foreground)]",
  ].join(" "),
  {
    variants: {
      variant: {
        // No inset shadow: one offset 1px down made the top edge look thicker and
        // darker than the sides.
        // A quiet rim (depth styles): a little lighter along the top, lightly tinted below
        glass: "bg-[color-mix(in_srgb,var(--orbit-background)_45%,transparent)] backdrop-blur-md orbit-rim-edge [--orbit-rim-base:var(--orbit-input)] [--orbit-rim-strength:20%] [--orbit-rim-top:color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*70%),transparent)]",
        solid: "bg-[var(--orbit-background)]",
      },
      // Each size steps about 8px in height on phones (36 / 44 / 56px) and desktop
      // (32 / 40 / 48px), so the sizes read as different. Phone text stays 16px or
      // more, so iOS Safari does not zoom in on focus.
      size: {
        sm: "h-9 px-3 text-base md:h-8 md:px-2.5 md:text-xs",
        default: "h-11 px-3.5 text-base md:h-10 md:text-sm",
        lg: "h-14 px-5 text-lg md:h-12 md:px-4 md:text-base",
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
  ({ className, variant, size, type = "text", ...props }, ref) => (
    <InputPrimitive
      ref={ref as React.Ref<HTMLElement>}
      type={type}
      data-slot="input"
      className={cn(inputVariants({ variant, size }), className)}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input, inputVariants };
