"use client";

import * as React from "react";
import { OTPField as OTPFieldPrimitive } from "@base-ui/react/otp-field";
import { cn } from "@/lib/utils";

/**
 * glass-orbit OTPField
 *
 * One box per character, for sign-in and two-step verification codes.
 *
 * <Field>
 *   <FieldLabel>Code</FieldLabel>
 *   <OTPField length={6} onValueComplete={(code) => verify(code)} />
 *   <FieldError>That code is not right. Try again.</FieldError>
 * </Field>
 *
 * Built on Base UI's OTP Field: a code from SMS autofill, a password manager or the
 * clipboard fills every box (the first box has autocomplete="one-time-code"),
 * Backspace goes back a box, and the arrow keys move between boxes. Phones get a
 * number pad (inputMode="numeric") unless you change `validationType`.
 *
 * Mobile first: on phones the boxes share the width and are 52px tall with 20px
 * text, so iOS does not zoom; from the md breakpoint (768px) up they are 40 x 44px.
 * `groupSize={3}` puts a dash between groups (482 – 917). Inside a Field, the
 * Field's label names the code and its invalid state turns the boxes red; on its
 * own, pass aria-labelledby and aria-invalid. glass={false} gives opaque boxes.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/otp-field
 */

const slotClasses = [
  // Phone: the boxes share the row, 52px tall, at most 56px wide
  "h-[52px] w-0 min-w-0 max-w-14 flex-1 text-xl",
  // Desktop: fixed 40 x 44px boxes
  "md:h-11 md:w-10 md:max-w-none md:flex-none md:text-[17px]",
  "rounded-[var(--orbit-control-radius,var(--orbit-radius))] border border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_36%,var(--orbit-input))))] [.dark_&]:border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_18%,var(--orbit-input))))]",
  "p-0 text-center font-medium tabular-nums leading-none text-[var(--orbit-foreground)] caret-[var(--orbit-ring)]",
  "transition-[border-color,box-shadow] duration-150 outline-none",
  "focus-visible:border-[var(--orbit-ring)] [.dark_&]:focus-visible:border-[var(--orbit-ring)] focus-visible:ring-[3px] focus-visible:ring-[color-mix(in_srgb,var(--orbit-ring)_30%,transparent)]",
  "aria-[invalid=true]:border-[var(--orbit-destructive)] [.dark_&]:aria-[invalid=true]:border-[var(--orbit-destructive)] aria-[invalid=true]:ring-[color-mix(in_srgb,var(--orbit-destructive)_25%,transparent)]",
  // Grey and muted, not faded. iOS fades disabled fields by itself, so opacity is set back.
  "disabled:cursor-not-allowed disabled:bg-[var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background)))] disabled:border-[var(--orbit-field-disabled-border,var(--orbit-border))] disabled:text-[var(--orbit-muted-foreground)] disabled:opacity-100",
  "[.dark_&]:disabled:bg-[var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_2.5%,var(--orbit-background)))] [.dark_&]:disabled:border-[var(--orbit-field-disabled-border,var(--orbit-border))]",
  // Read-only: the same grey as disabled, with the text and border of a ready field
  "[&[readonly]:not(:disabled)]:bg-[var(--orbit-field-readonly,var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background))))] [.dark_&[readonly]:not(:disabled)]:bg-[var(--orbit-field-readonly,var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_2.5%,var(--orbit-background))))]",
  // Hover mixes some of the text colour into the border. Focus, error and disabled have borders of their own
  "[@media(hover:hover)]:[&:hover:not([readonly])]:[--orbit-field-lift:var(--orbit-field-hover,20%)]",
  // Glass (default): the same fill as Input
  "bg-[var(--orbit-field,color-mix(in_srgb,var(--orbit-foreground)_1%,var(--orbit-background)))] [.dark_&]:bg-[var(--orbit-field,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background)))] backdrop-blur-md",
  // Opaque when glass is off on this field or a parent
  "[[data-orbit-glass=off]_&]:[--orbit-field:var(--orbit-background)] [[data-orbit-glass=off]_&]:backdrop-blur-none",
].join(" ");

export interface OTPFieldProps
  extends Omit<OTPFieldPrimitive.Root.Props, "length" | "className" | "children"> {
  /** Number of boxes. Default 6. */
  length?: number;
  /** Put a dash after every `groupSize` boxes, such as 3 for 482 – 917. */
  groupSize?: number;
  /** Glass boxes (default) or opaque. */
  glass?: boolean;
  /** Names boxes 2 and up for screen readers. The first box takes the field's label. */
  slotLabel?: (index: number, length: number) => string;
  className?: string;
  /** Classes for every box. */
  slotClassName?: string;
}

const defaultSlotLabel = (index: number, length: number) => `Character ${index + 1} of ${length}`;

const OTPField = React.forwardRef<HTMLDivElement, OTPFieldProps>(
  (
    { length = 6, groupSize, glass = true, slotLabel = defaultSlotLabel, className, slotClassName, ...props },
    ref
  ) => (
    <OTPFieldPrimitive.Root
      ref={ref}
      length={length}
      data-slot="otp-field"
      data-orbit-glass={glass ? undefined : "off"}
      className={cn("flex w-full items-center gap-2 md:w-auto", className)}
      {...props}
    >
      {Array.from({ length }, (_, index) => (
        <React.Fragment key={index}>
          {groupSize && index > 0 && index % groupSize === 0 ? (
            <OTPFieldPrimitive.Separator
              data-slot="otp-field-separator"
              className="flex w-3 shrink-0 justify-center text-[var(--orbit-muted-foreground)] before:content-['–']"
            />
          ) : null}
          <OTPFieldPrimitive.Input
            data-slot="otp-field-slot"
            aria-label={index === 0 ? undefined : slotLabel(index, length)}
            className={cn(slotClasses, slotClassName)}
          />
        </React.Fragment>
      ))}
    </OTPFieldPrimitive.Root>
  )
);
OTPField.displayName = "OTPField";

export { OTPField };
