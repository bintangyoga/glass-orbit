import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Field
 *
 * A label, a control, a hint and an error, wired together for screen readers:
 * the control gets the id, aria-describedby and aria-invalid for you.
 * Works with Input, Select, DatePicker or any element that takes an id.
 *
 * <Field label="Email" description="Where we send the code" error={errors.email}>
 *   <Input type="email" />
 * </Field>
 *
 * Label is exported on its own too: <Label htmlFor="name">Name</Label>
 *
 * @see https://orbitdesign.vercel.app/docs/components/field
 */

const Label = React.forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      className={cn(
        "text-sm font-medium leading-none text-[var(--orbit-foreground)] select-none",
        "peer-disabled:cursor-not-allowed peer-disabled:opacity-60",
        className
      )}
      {...props}
    />
  )
);
Label.displayName = "Label";

export interface FieldProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Text of the label above the control */
  label?: React.ReactNode;
  /** Something on the right of the label row, e.g. a "Forgot password?" link */
  labelAction?: React.ReactNode;
  /** Hint under the control */
  description?: React.ReactNode;
  /** Error under the control. Also marks the control aria-invalid. */
  error?: React.ReactNode;
  /** Adds a marker after the label and aria-required on the control */
  required?: boolean;
  /** Id of the control. Default: a generated one. */
  controlId?: string;
  /** The control: one element that accepts id and aria props */
  children: React.ReactElement;
}

const Field = React.forwardRef<HTMLDivElement, FieldProps>(
  (
    { className, label, labelAction, description, error, required, controlId, children, ...props },
    ref
  ) => {
    const generatedId = React.useId();
    const id = controlId ?? `field-${generatedId}`;
    const descriptionId = description ? `${id}-description` : undefined;
    const errorId = error ? `${id}-error` : undefined;
    const describedBy = [descriptionId, errorId].filter(Boolean).join(" ") || undefined;

    return (
      <div ref={ref} data-slot="field" className={cn("grid gap-2", className)} {...props}>
        {(label || labelAction) && (
          <div className="flex min-h-5 items-center justify-between gap-3">
            {label && (
              <Label htmlFor={id}>
                {label}
                {required && (
                  <span aria-hidden className="ml-0.5 text-[var(--orbit-destructive)]">
                    *
                  </span>
                )}
              </Label>
            )}
            {labelAction && <div className="text-sm">{labelAction}</div>}
          </div>
        )}
        <Slot
          id={id}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          aria-required={required || undefined}
        >
          {children}
        </Slot>
        {description && (
          <p id={descriptionId} className="text-sm text-[var(--orbit-muted-foreground)]">
            {description}
          </p>
        )}
        {error && (
          <p
            id={errorId}
            role="alert"
            className="text-sm font-medium text-[var(--orbit-destructive)]"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);
Field.displayName = "Field";

export { Field, Label };
