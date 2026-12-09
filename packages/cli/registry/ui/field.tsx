"use client";

import * as React from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { Fieldset as FieldsetPrimitive } from "@base-ui/react/fieldset";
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
 * A checkbox, radio or switch sits beside its label with orientation="horizontal".
 * The whole row is the tap target, at least 44px tall on phones:
 * <Field orientation="horizontal">
 *   <Checkbox />
 *   <FieldContent>
 *     <FieldLabel>Email the code to the buyer</FieldLabel>
 *     <FieldDescription>Sent as soon as the code is made</FieldDescription>
 *   </FieldContent>
 * </Field>
 *
 * A group of checkboxes or radios: one Field, a FieldSet with a FieldLegend, and a
 * FieldItem per option (see the Checkbox and Radio Group docs).
 *
 * Put a link or button beside the label with FieldLabelRow:
 * <FieldLabelRow><FieldLabel>Password</FieldLabel><a href="/forgot">Forgot?</a></FieldLabelRow>
 *
 * Built on Base UI Field.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/field
 */

type WithClassName<P> = Omit<P, "className"> & { className?: string };

/**
 * A control beside its label (checkbox, radio, switch). The row is the tap target:
 * at least 44px tall on phones, 36px from md (768px) up. Labels in it read 16px on
 * phones and 14px from md up.
 */
const choiceRow =
  "flex items-start gap-3 min-h-11 py-2.5 md:min-h-9 md:gap-2.5 md:py-2 [&>[data-slot=field-content]]:flex-1";

// ── Root ──
export interface FieldProps extends WithClassName<FieldPrimitive.Root.Props> {
  /**
   * "vertical" (default): label, control and hint stacked.
   * "horizontal": the control beside its label, for a checkbox, radio or switch.
   * Put the control first, or last for a settings row with a switch on the right.
   */
  orientation?: "vertical" | "horizontal";
}

const Field = React.forwardRef<HTMLDivElement, FieldProps>(
  ({ className, orientation = "vertical", ...props }, ref) => (
    <FieldPrimitive.Root
      ref={ref}
      data-slot="field"
      data-orientation={orientation}
      className={cn(
        "group/field data-[disabled]:opacity-60",
        orientation === "horizontal" ? choiceRow : "grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2",
        className
      )}
      {...props}
    />
  )
);
Field.displayName = "Field";

// ── Content: the label and hint beside a control ──
const FieldContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="field-content"
      className={cn("flex min-w-0 flex-col gap-0.5", className)}
      {...props}
    />
  )
);
FieldContent.displayName = "FieldContent";

// ── Item: one option in a checkbox or radio group, beside its label ──
const FieldItem = React.forwardRef<HTMLDivElement, WithClassName<FieldPrimitive.Item.Props>>(
  ({ className, ...props }, ref) => (
    <FieldPrimitive.Item
      ref={ref}
      data-slot="field-item"
      className={cn("group/item data-[disabled]:opacity-60", choiceRow, className)}
      {...props}
    />
  )
);
FieldItem.displayName = "FieldItem";

// ── Set and legend: a titled group of checkboxes or radios ──
const FieldSet = React.forwardRef<HTMLFieldSetElement, WithClassName<FieldsetPrimitive.Root.Props>>(
  ({ className, ...props }, ref) => (
    <FieldsetPrimitive.Root
      ref={ref as React.Ref<HTMLElement>}
      data-slot="field-set"
      className={cn("m-0 grid min-w-0 gap-0 border-0 p-0", className)}
      {...props}
    />
  )
);
FieldSet.displayName = "FieldSet";

const FieldLegend = React.forwardRef<HTMLDivElement, WithClassName<FieldsetPrimitive.Legend.Props>>(
  ({ className, ...props }, ref) => (
    <FieldsetPrimitive.Legend
      ref={ref}
      data-slot="field-legend"
      className={cn("mb-1 text-sm font-medium leading-5 text-[var(--orbit-foreground)]", className)}
      {...props}
    />
  )
);
FieldLegend.displayName = "FieldLegend";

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
        // Beside a checkbox, radio or switch: phone-size text, and the label taps the control
        "group-data-[orientation=horizontal]/field:cursor-[var(--orbit-cursor,pointer)] group-data-[orientation=horizontal]/field:text-base group-data-[orientation=horizontal]/field:leading-6",
        "md:group-data-[orientation=horizontal]/field:text-sm md:group-data-[orientation=horizontal]/field:leading-5",
        "group-data-[slot=field-item]/item:cursor-[var(--orbit-cursor,pointer)] group-data-[slot=field-item]/item:text-base group-data-[slot=field-item]/item:leading-6",
        "md:group-data-[slot=field-item]/item:text-sm md:group-data-[slot=field-item]/item:leading-5",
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
    <div ref={ref} data-slot="field-group" className={cn("grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5", className)} {...props} />
  )
);
FieldGroup.displayName = "FieldGroup";

/** A bare control that takes part in the Field, for elements other than Input. */
const FieldControl = FieldPrimitive.Control;

export {
  Field,
  FieldContent,
  FieldItem,
  FieldSet,
  FieldLegend,
  FieldLabel,
  FieldLabelRow,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldControl,
};
