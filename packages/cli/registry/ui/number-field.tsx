"use client";

import * as React from "react";
import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field";
import { cva, type VariantProps } from "class-variance-authority";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit NumberField
 *
 * A number with a minus and a plus button, for quantities, weights and percentages.
 * Money stays with CurrencyInput.
 *
 * <Field>
 *   <FieldLabel>Guests</FieldLabel>
 *   <NumberField value={guests} onValueChange={setGuests} min={1} max={10} />
 *   <FieldDescription>Up to 10.</FieldDescription>
 * </Field>
 *
 * <NumberField defaultValue={2.5} step={0.5} min={0} unit="kg" />
 *
 * Or put the parts together yourself:
 *
 * <NumberField defaultValue={2.5} step={0.5}>
 *   <NumberFieldDecrement />
 *   <NumberFieldInput />
 *   <NumberFieldUnit>kg</NumberFieldUnit>
 *   <NumberFieldIncrement />
 * </NumberField>
 *
 * Mobile first: 44px tall with 44px buttons and 17px text on phones, and a number keyboard
 * (with decimals when `step` has them). From the md breakpoint (768px) up it is 40px.
 * size="sm" is a compact 32px with 28px buttons on desktop only, for a table row; on phones
 * it stays 44px. Holding a button repeats, and on touch the keyboard stays closed.
 *
 * At `min` or `max` that button is off, and a typed number is pulled back when the field
 * loses focus. With `allowOutOfRange` it stays as typed and the field turns invalid.
 *
 * `locale` decides how numbers are written and read: "id-ID" takes 2,5 and shows 1.250.
 * `name` posts the plain number (2.5), and a form reset brings `defaultValue` back. Inside
 * a Field it takes the label, hint, error, invalid and disabled state. glass={false} gives
 * a solid field. All words change with `labels`.
 *
 * Built on Base UI Number Field; its props pass through (smallStep, largeStep, format,
 * allowWheelScrub, onValueCommitted...).
 *
 * @see https://orbit.bintangyoga.dev/docs/components/number-field
 */

type WithClassName<P> = Omit<P, "className"> & { className?: string };

export interface NumberFieldLabels {
  decrease: string;
  increase: string;
  /** What screen readers call the kind of field. */
  roleDescription: string;
}

const defaultLabels: NumberFieldLabels = {
  decrease: "Decrease",
  increase: "Increase",
  roleDescription: "Number field",
};

/** Whether a step or a format needs a decimal key on the phone keyboard. */
export function hasDecimals(step?: number | "any", format?: Intl.NumberFormatOptions) {
  return step === "any" || (step != null && !Number.isInteger(step)) || (format?.maximumFractionDigits ?? 0) > 0;
}

/** Text entry props given to NumberField go to the input, where they work. */
type InputProps = Pick<
  React.ComponentPropsWithoutRef<"input">,
  "aria-label" | "aria-labelledby" | "aria-describedby" | "aria-invalid" | "placeholder" | "autoFocus"
>;

interface NumberFieldContextValue {
  input: InputProps;
  labels: NumberFieldLabels;
  decimals: boolean;
  isOutside: (value: number | null) => boolean;
  unitId?: string;
  setUnitId: (id: string | undefined) => void;
}

const NumberFieldContext = React.createContext<NumberFieldContextValue | null>(null);
function useNumberField(part: string) {
  const context = React.useContext(NumberFieldContext);
  if (!context) throw new Error(`${part} must be inside <NumberField>.`);
  return context;
}

const numberFieldVariants = cva(
  [
    "group/number-field flex min-w-0 cursor-text items-center overflow-hidden rounded-[var(--orbit-control-radius,var(--orbit-radius))] border text-[var(--orbit-foreground)] tabular-nums",
    "bg-[var(--orbit-field,color-mix(in_srgb,var(--orbit-foreground)_1%,var(--orbit-background)))] [.dark_&]:bg-[var(--orbit-field,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background)))] backdrop-blur-md",
    "border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_36%,var(--orbit-input))))] [.dark_&]:border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_18%,var(--orbit-input))))]",
    "outline-none transition-[border-color,box-shadow] duration-150 motion-reduce:transition-none",
    "has-[input:focus]:ring-[3px]",
    "has-[input:focus:not([aria-invalid=true])]:border-[var(--orbit-ring)] has-[input:focus:not([aria-invalid=true])]:ring-[color-mix(in_srgb,var(--orbit-ring)_30%,transparent)]",
    "has-[input[aria-invalid=true]]:border-[var(--orbit-destructive)] has-[input[aria-invalid=true]]:ring-[color-mix(in_srgb,var(--orbit-destructive)_25%,transparent)]",
    // Glass off and disabled only change the variables, so both themes follow
    "[[data-orbit-glass=off]_&:not([data-disabled]):not([data-readonly])]:[--orbit-field:var(--orbit-background)] [&[data-orbit-glass=off]:not([data-disabled]):not([data-readonly])]:[--orbit-field:var(--orbit-background)]",
    "[[data-orbit-glass=off]_&]:backdrop-blur-none data-[orbit-glass=off]:backdrop-blur-none",
    "data-[disabled]:[--orbit-field:var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background)))] data-[disabled]:[--orbit-field-border:var(--orbit-field-disabled-border,var(--orbit-border))]",
    "[.dark_&]:data-[disabled]:[--orbit-field:var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_2.5%,var(--orbit-background)))]",
    // Read-only: the same grey as disabled, with the text and border of a ready field
    "[&[data-readonly]:not([data-disabled])]:[--orbit-field:var(--orbit-field-readonly,var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background))))] [.dark_&[data-readonly]:not([data-disabled])]:[--orbit-field:var(--orbit-field-readonly,var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_2.5%,var(--orbit-background))))]",
    // Hover mixes some of the text colour into the border. Focus and error have borders of their own
    "[@media(hover:hover)]:[&:hover:not([data-readonly]):not([data-disabled])]:[--orbit-field-lift:var(--orbit-field-hover,20%)]",
    "data-[disabled]:cursor-not-allowed data-[disabled]:text-[var(--orbit-muted-foreground)]",
  ].join(" "),
  {
    variants: {
      // Corner shape. Without it, --orbit-shape (on <html> or a parent) decides: rounded by default.
      shape: {
        rounded: "[--orbit-control-radius:var(--orbit-radius)]",
        pill: "[--orbit-control-radius:9999px]",
      },
      // --orbit-step is the width of the buttons
      size: {
        // As wide as the number needs, with room for a few digits and a unit
        sm: "h-11 w-fit min-w-40 max-w-full text-[17px] [--orbit-step:2.75rem] md:h-8 md:min-w-28 md:text-[13px] md:font-medium md:[--orbit-step:1.75rem]",
        default: "h-11 w-full text-[17px] [--orbit-step:2.75rem] md:h-10 md:text-[15px] md:[--orbit-step:2.5rem]",
        lg: "h-14 w-full text-xl [--orbit-step:3.5rem] md:h-12 md:text-[17px] md:[--orbit-step:3rem]",
      },
    },
    defaultVariants: { size: "default" },
  }
);

export interface NumberFieldProps
  extends Omit<WithClassName<NumberFieldPrimitive.Root.Props>, "render" | "autoFocus">,
    InputProps,
    VariantProps<typeof numberFieldVariants> {
  /** Text after the number, such as "kg", "pcs" or "%". For your own parts, use NumberFieldUnit. */
  unit?: React.ReactNode;
  /** Glass field (default) or solid. */
  glass?: boolean;
  /** Names of the buttons and of the kind of field, for screen readers. */
  labels?: Partial<NumberFieldLabels>;
}

/** The field. Without children it draws minus, the number, the unit and plus. */
const NumberField = React.forwardRef<HTMLDivElement, NumberFieldProps>(
  (
    {
      className,
      size,
      shape,
      glass = true,
      unit,
      labels: labelsProp,
      children,
      min,
      max,
      step,
      smallStep,
      format,
      allowOutOfRange = false,
      value,
      defaultValue,
      onValueChange,
      inputRef,
      onBlur,
      onMouseDown,
      onClick,
      placeholder,
      autoFocus,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref
  ) => {
    const [own, setOwn] = React.useState<number | null>(defaultValue ?? null);
    const hiddenRef = React.useRef<HTMLInputElement | null>(null);
    const setHiddenRef = React.useCallback(
      (node: HTMLInputElement | null) => {
        hiddenRef.current = node;
        if (typeof inputRef === "function") inputRef(node);
        else if (inputRef) inputRef.current = node;
      },
      [inputRef]
    );
    // A form reset brings the first number back
    const [initial] = React.useState(own);
    React.useEffect(() => {
      const owner = hiddenRef.current?.form;
      const reset = (event: Event) => setTimeout(() => !event.defaultPrevented && setOwn(initial), 0);
      owner?.addEventListener("reset", reset);
      return () => owner?.removeEventListener("reset", reset);
    }, [props.form, initial]);

    // A number out of range is marked once it is final, not at the "4" of "48"
    const [typing, setTyping] = React.useState(false);
    const [unitId, setUnitId] = React.useState<string>();
    const context: NumberFieldContextValue = {
      input: {
        placeholder,
        autoFocus,
        "aria-label": ariaLabel,
        "aria-labelledby": ariaLabelledBy,
        "aria-describedby": ariaDescribedBy,
        "aria-invalid": ariaInvalid,
      },
      labels: { ...defaultLabels, ...labelsProp },
      decimals: hasDecimals(step, format),
      isOutside: (value) =>
        allowOutOfRange && !typing && value !== null && ((min != null && value < min) || (max != null && value > max)),
      unitId,
      setUnitId,
    };

    /** A press on the unit or the empty space around the number. */
    const onSpace = (event: React.MouseEvent) =>
      !event.defaultPrevented &&
      // A portal's clicks (a hint in the unit) bubble here through React, not the DOM
      event.currentTarget.contains(event.target as Element) &&
      !(event.target as Element).closest("button,input");

    return (
      <NumberFieldContext.Provider value={context}>
        <NumberFieldPrimitive.Root
          ref={ref}
          min={min}
          max={max}
          step={step}
          // Alt with an arrow would turn 4 pieces into 4.1
          smallStep={smallStep ?? (hasDecimals(step, format) ? 0.1 : 1)}
          format={format}
          allowOutOfRange={allowOutOfRange}
          value={value === undefined ? own : value}
          inputRef={setHiddenRef}
          onValueChange={(next, details) => {
            setTyping(details.reason === "input-change" || details.reason === "input-paste");
            onValueChange?.(next, details);
            if (!details.isCanceled) setOwn(next);
          }}
          onBlur={(event) => {
            onBlur?.(event);
            setTyping(false);
          }}
          render={<NumberFieldPrimitive.Group />}
          data-slot="number-field"
          data-orbit-glass={glass ? undefined : "off"}
          className={cn(numberFieldVariants({ size, shape }), className)}
          onMouseDown={(event) => {
            onMouseDown?.(event);
            // Keeps the focus in the input until the click
            if (onSpace(event)) event.preventDefault();
          }}
          onClick={(event) => {
            onClick?.(event);
            const input = onSpace(event) && event.currentTarget.querySelector("input");
            if (!input) return;
            // The cursor goes after the number, not before it
            input.setSelectionRange(input.value.length, input.value.length);
            input.focus();
          }}
          {...props}
        >
          {children ?? (
            <>
              <NumberFieldDecrement />
              <NumberFieldInput />
              {unit != null && unit !== false && <NumberFieldUnit>{unit}</NumberFieldUnit>}
              <NumberFieldIncrement />
            </>
          )}
        </NumberFieldPrimitive.Root>
      </NumberFieldContext.Provider>
    );
  }
);
NumberField.displayName = "NumberField";

// ── Buttons ──
const BUTTON =
  "inline-flex w-[var(--orbit-step)] shrink-0 cursor-[var(--orbit-cursor,pointer)] touch-manipulation select-none items-center justify-center self-stretch outline-none " +
  "border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_36%,var(--orbit-input))))] [.dark_&]:border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_18%,var(--orbit-input))))] " +
  "transition-colors duration-150 motion-reduce:transition-none hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_7%,transparent)] active:bg-[color-mix(in_srgb,var(--orbit-foreground)_12%,transparent)] " +
  "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--orbit-ring)] " +
  // At the limit only this button fades; a disabled field has its own colour
  "data-[readonly]:cursor-default data-[readonly]:bg-transparent data-[disabled]:cursor-not-allowed data-[disabled]:bg-transparent data-[disabled]:text-[color-mix(in_srgb,var(--orbit-foreground)_35%,transparent)] group-data-[disabled]/number-field:text-inherit";

const ICON = "size-4 md:size-3.5";

/** Minus. Off at `min`. Pass children to replace the icon. */
const NumberFieldDecrement = React.forwardRef<HTMLButtonElement, WithClassName<NumberFieldPrimitive.Decrement.Props>>(
  ({ className, children, ...props }, ref) => (
    <NumberFieldPrimitive.Decrement
      ref={ref}
      data-slot="number-field-decrement"
      aria-label={useNumberField("NumberFieldDecrement").labels.decrease}
      className={cn(BUTTON, "me-auto border-e", className)}
      {...props}
    >
      {children ?? <Minus className={ICON} aria-hidden />}
    </NumberFieldPrimitive.Decrement>
  )
);
NumberFieldDecrement.displayName = "NumberFieldDecrement";

/** Plus. Off at `max`. Pass children to replace the icon. */
const NumberFieldIncrement = React.forwardRef<HTMLButtonElement, WithClassName<NumberFieldPrimitive.Increment.Props>>(
  ({ className, children, ...props }, ref) => (
    <NumberFieldPrimitive.Increment
      ref={ref}
      data-slot="number-field-increment"
      aria-label={useNumberField("NumberFieldIncrement").labels.increase}
      className={cn(BUTTON, "ms-auto border-s", className)}
      {...props}
    >
      {children ?? <Plus className={ICON} aria-hidden />}
    </NumberFieldPrimitive.Increment>
  )
);
NumberFieldIncrement.displayName = "NumberFieldIncrement";

// ── Input ──
/** The number. It is as wide as its text, so the unit follows right after it. */
const NumberFieldInput = React.forwardRef<HTMLInputElement, Omit<WithClassName<NumberFieldPrimitive.Input.Props>, "render">>(
  ({ className, ...props }, ref) => {
    const { input, labels, decimals, isOutside, unitId } = useNumberField("NumberFieldInput");
    const given = Object.fromEntries(Object.entries({ ...input, ...props }).filter(([, value]) => value !== undefined));
    const describedBy = [given["aria-describedby"], unitId].filter(Boolean).join(" ");
    return (
      <NumberFieldPrimitive.Input
        ref={ref}
        data-slot="number-field-input"
        aria-roledescription={labels.roleDescription}
        {...given}
        {...(describedBy ? { "aria-describedby": describedBy } : null)}
        className={cn(
          "absolute inset-0 w-full min-w-0 border-0 bg-transparent p-0 text-center text-inherit outline-none [font:inherit]",
          "placeholder:text-[var(--orbit-muted-foreground)] disabled:cursor-not-allowed disabled:opacity-100",
          className
        )}
        render={(control, state) => (
          <span data-slot="number-field-value" className="relative flex min-w-0 items-center self-stretch first:ms-3 last:me-3">
            {/* Gives the input its width. The server may write the number in another language. */}
            <span aria-hidden suppressHydrationWarning className="invisible min-w-[1ch] overflow-hidden whitespace-pre px-0.5">
              {state.inputValue || (given.placeholder as string | undefined)}
            </span>
            <input
              {...control}
              // Base UI asks for "text" on iPhones when a minus can be typed: that keyboard has the key
              inputMode={control.inputMode === "text" ? "text" : decimals ? "decimal" : "numeric"}
              aria-invalid={control["aria-invalid"] ?? (isOutside(state.value) || undefined)}
            />
          </span>
        )}
      />
    );
  }
);
NumberFieldInput.displayName = "NumberFieldInput";

// ── Unit ──
/** The unit after the number. Screen readers get it as the input's description. */
const NumberFieldUnit = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ className, id: idProp, ...props }, ref) => {
    const { setUnitId } = useNumberField("NumberFieldUnit");
    const ownId = React.useId();
    const id = idProp ?? ownId;
    React.useEffect(() => {
      setUnitId(id);
      return () => setUnitId(undefined);
    }, [id, setUnitId]);
    return (
      <span
        ref={ref}
        id={id}
        data-slot="number-field-unit"
        className={cn(
          "ms-0.5 shrink-0 select-none whitespace-nowrap pe-1 text-[0.93em] font-normal text-[color-mix(in_srgb,var(--orbit-foreground)_70%,transparent)] group-data-[disabled]/number-field:text-inherit",
          className
        )}
        {...props}
      />
    );
  }
);
NumberFieldUnit.displayName = "NumberFieldUnit";

export { NumberField, NumberFieldDecrement, NumberFieldInput, NumberFieldUnit, NumberFieldIncrement };
