"use client";

import * as React from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Field
 *
 * A label, a control, a hint and an error, linked together for screen readers.
 * Works with Input, Select and any Base UI control placed inside it.
 *
 * <Field invalid={!!error}>
 *   <FieldLabel>Email</FieldLabel>
 *   <Input type="email" />
 *   <FieldDescription>Where we send the code</FieldDescription>
 *   {error && <FieldError>{error}</FieldError>}
 * </Field>
 *
 * FieldError with children always shows (render it only when there is an error).
 * Without children it shows the browser's own message when the control is invalid,
 * e.g. for `required` or `type="email"`. Pass `match="valueMissing"` to show it for
 * one kind of problem only.
 *
 * Put a link or button beside the label with FieldLabelRow:
 * <FieldLabelRow><FieldLabel>Password</FieldLabel><a href="/forgot">Forgot?</a></FieldLabelRow>
 *
 * Built on Base UI Field.
 *
 * @see https://orbitdesign.vercel.app/docs/components/field
 */

type WithClassName<P> = Omit<P, "className"> & { className?: string };

// ── Root ──
const Field = React.forwardRef<HTMLDivElement, WithClassName<FieldPrimitive.Root.Props>>(
  ({ className, ...props }, ref) => (
    <FieldPrimitive.Root
      ref={ref}
      data-slot="field"
      className={cn("group/field grid gap-2 data-[disabled]:opacity-60", className)}
      {...props}
    />
  )
);
Field.displayName = "Field";

// ── Label ──
export interface FieldLabelProps extends WithClassName<FieldPrimitive.Label.Props> {
  /** Adds a red star after the text. Also set `required` on the control so forms check it. */
  required?: boolean;
}

const FieldLabel = React.forwardRef<HTMLLabelElement, FieldLabelProps>(
  ({ className, required, children, ...props }, ref) => (
    <FieldPrimitive.Label
      ref={ref as React.Ref<HTMLElement>}
      data-slot="field-label"
      className={cn(
        "text-sm font-medium leading-5 text-[var(--orbit-foreground)] select-none",
        "data-[disabled]:cursor-not-allowed",
        className
      )}
      {...props}
    >
      {children}
      {required && (
        <span aria-hidden className="ml-0.5 text-[var(--orbit-destructive)]">
          *
        </span>
      )}
    </FieldPrimitive.Label>
  )
);
FieldLabel.displayName = "FieldLabel";

// ── Label row: the label on the left, something small on the right ──
const FieldLabelRow = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="field-label-row"
      className={cn("flex min-h-5 items-center justify-between gap-3 text-sm", className)}
      {...props}
    />
  )
);
FieldLabelRow.displayName = "FieldLabelRow";

// ── Description: a hint under the control ──
const FieldDescription = React.forwardRef<
  HTMLParagraphElement,
  WithClassName<FieldPrimitive.Description.Props>
>(({ className, ...props }, ref) => (
  <FieldPrimitive.Description
    ref={ref}
    data-slot="field-description"
    className={cn("text-sm text-[var(--orbit-muted-foreground)]", className)}
    {...props}
  />
));
FieldDescription.displayName = "FieldDescription";

// ── Error ──
const FieldError = React.forwardRef<HTMLDivElement, WithClassName<FieldPrimitive.Error.Props>>(
  ({ className, match, children, ...props }, ref) => (
    <FieldPrimitive.Error
      ref={ref}
      data-slot="field-error"
      // With your own text it always shows; without, it follows the browser's validity
      match={match ?? (children != null && children !== false ? true : undefined)}
      className={cn(
        "flex items-start gap-1.5 text-sm font-medium text-[var(--orbit-destructive)]",
        className
      )}
      {...props}
    >
      {children}
    </FieldPrimitive.Error>
  )
);
FieldError.displayName = "FieldError";

// ── Group: stacks fields with even spacing, e.g. a form ──
const FieldGroup = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} data-slot="field-group" className={cn("grid gap-5", className)} {...props} />
  )
);
FieldGroup.displayName = "FieldGroup";

/** A bare control that takes part in the Field, for elements other than Input. */
const FieldControl = FieldPrimitive.Control;

export {
  Field,
  FieldLabel,
  FieldLabelRow,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldControl,
};
