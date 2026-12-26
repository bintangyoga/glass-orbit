"use client";

import * as React from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Textarea
 *
 * Several lines of text, styled like Input. Mobile first: 17px text on phones (so
 * iOS Safari does not zoom in on focus) and 15px from the md breakpoint (768px) up.
 * Put it in a <Field> (glass-orbit add field) and the label, hint and error are
 * linked to it; mark errors with Field invalid or aria-invalid.
 *
 * <Field>
 *   <FieldLabel>Note</FieldLabel>
 *   <Textarea placeholder="A note for the buyer" />
 *   <FieldDescription>Shown in the redeem email</FieldDescription>
 * </Field>
 *
 * autoResize grows the box with its text, up to maxRows lines, then it scrolls.
 * It uses CSS field-sizing where the browser has it and measures the text where not.
 *
 * Built on Base UI Field.Control, so it also takes onValueChange(value).
 *
 * @see https://orbit.bintangyoga.dev/docs/components/textarea
 */

const textareaVariants = cva(
  [
    "flex w-full min-w-0 rounded-[var(--orbit-radius)] border border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_36%,var(--orbit-input))))] [.dark_&]:border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_18%,var(--orbit-input))))]",
    "min-h-24 px-3.5 py-2.5 text-[17px] leading-6 md:min-h-20 md:px-3 md:py-2 md:text-[15px] md:leading-[22px]",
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
  ].join(" "),
  {
    variants: {
      variant: {
        glass: "bg-[var(--orbit-field,color-mix(in_srgb,var(--orbit-foreground)_1%,var(--orbit-background)))] [.dark_&]:bg-[var(--orbit-field,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background)))] backdrop-blur-md",
        solid: "bg-[var(--orbit-background)]",
      },
    },
    defaultVariants: {
      variant: "glass",
    },
  }
);

export interface TextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "className">,
    VariantProps<typeof textareaVariants> {
  className?: string;
  /** Grow with the text instead of scrolling, up to maxRows lines. */
  autoResize?: boolean;
  /** With autoResize: the most lines it grows to before it scrolls. */
  maxRows?: number;
  /** Called with the new text on every change. */
  onValueChange?: (value: string) => void;
}

function supportsFieldSizing() {
  return typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("field-sizing", "content");
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, variant, autoResize = false, maxRows, style, onValueChange, onInput, ...props }, ref) => {
    const innerRef = React.useRef<HTMLTextAreaElement | null>(null);
    const setRefs = React.useCallback(
      (node: HTMLTextAreaElement | null) => {
        innerRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref]
    );

    // Older browsers without field-sizing: measure the text and set the height.
    const measure = React.useCallback(() => {
      const el = innerRef.current;
      if (!el || !autoResize || supportsFieldSizing()) return;
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight + (el.offsetHeight - el.clientHeight)}px`;
    }, [autoResize]);

    React.useEffect(() => {
      measure();
    }, [measure, props.value]);

    const maxHeight =
      autoResize && maxRows ? `calc(${maxRows} * 1lh + ${"1.25rem"} + 2px)` : undefined;

    return (
      <FieldPrimitive.Control
        ref={setRefs as unknown as React.Ref<HTMLInputElement>}
        onValueChange={onValueChange ? (value) => onValueChange(String(value)) : undefined}
        render={
          <textarea
            data-slot="textarea"
            onInput={(event) => {
              measure();
              onInput?.(event);
            }}
            {...props}
            style={{ ...(maxHeight ? { maxHeight } : null), ...style }}
            className={cn(
              textareaVariants({ variant }),
              autoResize ? "resize-none overflow-y-auto [field-sizing:content]" : "resize-y",
              className
            )}
          />
        }
      />
    );
  }
);
Textarea.displayName = "Textarea";

export { Textarea, textareaVariants };
