import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Input
 *
 * Mobile first: 44px tall with 16px text on small screens (so iOS Safari does
 * not zoom in on focus), a little more compact from the md breakpoint (768px) up.
 * size="sm" | "default" | "lg": 36 / 44 / 56px on phones, 32 / 40 / 48px from md up.
 * Mark errors with aria-invalid.
 *
 * <Input type="email" placeholder="you@example.com" />
 * <Input startIcon={<Search />} placeholder="Search" />
 * <Input endSlot={<Button size="sm" variant="ghost">Copy</Button>} />
 * <PasswordInput />  (a show / hide button on the right)
 *
 * @see https://orbitdesign.vercel.app/docs/components/input
 */

const inputVariants = cva(
  [
    "flex w-full min-w-0 rounded-[var(--orbit-radius)] border border-[var(--orbit-input)]",
    "text-[var(--orbit-foreground)] placeholder:text-[var(--orbit-muted-foreground)]",
    "transition-[border-color,box-shadow] duration-150 outline-none",
    "focus-visible:border-[var(--orbit-ring)] focus-visible:ring-[3px] focus-visible:ring-[color-mix(in_srgb,var(--orbit-ring)_30%,transparent)]",
    "aria-[invalid=true]:border-[var(--orbit-destructive)] aria-[invalid=true]:ring-[color-mix(in_srgb,var(--orbit-destructive)_25%,transparent)]",
    "disabled:cursor-not-allowed disabled:opacity-50",
    "file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-[var(--orbit-foreground)]",
  ].join(" "),
  {
    variants: {
      variant: {
        // No inset shadow: one offset 1px down made the top edge look thicker and
        // darker than the sides.
        glass: "bg-[color-mix(in_srgb,var(--orbit-background)_45%,transparent)] backdrop-blur-md",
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
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">,
    VariantProps<typeof inputVariants> {
  /** Icon inside the field, on the left (e.g. a search glass). Decorative. */
  startIcon?: React.ReactNode;
  /** Anything inside the field, on the right: an icon, a button, a unit */
  endSlot?: React.ReactNode;
  /** Class of the wrapper that holds the icon and slot (only rendered when you use them) */
  wrapperClassName?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    { className, variant, size, type = "text", startIcon, endSlot, wrapperClassName, ...props },
    ref
  ) => {
    const input = (
      <input
        ref={ref}
        type={type}
        className={cn(
          inputVariants({ variant, size }),
          startIcon && (size === "lg" ? "pl-12 md:pl-11" : "pl-10 md:pl-9"),
          endSlot && (size === "lg" ? "pr-14" : "pr-12 md:pr-11"),
          className
        )}
        {...props}
      />
    );
    if (!startIcon && !endSlot) return input;

    return (
      <div data-slot="input-wrapper" className={cn("relative flex w-full items-center", wrapperClassName)}>
        {startIcon && (
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute left-3 flex items-center text-[var(--orbit-muted-foreground)]",
              "[&_svg]:size-[18px] md:[&_svg]:size-4",
              size === "lg" && "left-4"
            )}
          >
            {startIcon}
          </span>
        )}
        {input}
        {endSlot && (
          <span className="absolute right-1 flex items-center text-[var(--orbit-muted-foreground)] [&_svg]:size-[18px] md:[&_svg]:size-4">
            {endSlot}
          </span>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";

export interface PasswordInputProps extends Omit<InputProps, "type" | "endSlot"> {
  /** Label of the button while the password is hidden. Default: "Show password" */
  showLabel?: string;
  /** Label of the button while the password shows. Default: "Hide password" */
  hideLabel?: string;
}

/** A password field with a show / hide button inside it, on the right. */
const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ showLabel = "Show password", hideLabel = "Hide password", size, disabled, ...props }, ref) => {
    const [visible, setVisible] = React.useState(false);
    return (
      <Input
        ref={ref}
        type={visible ? "text" : "password"}
        autoComplete="current-password"
        size={size}
        disabled={disabled}
        endSlot={
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            disabled={disabled}
            aria-label={visible ? hideLabel : showLabel}
            aria-pressed={visible}
            className={cn(
              "flex items-center justify-center rounded-[calc(var(--orbit-radius)*0.7)] transition-colors",
              size === "sm" ? "size-8 md:size-7" : size === "lg" ? "size-12 md:size-10" : "size-10 md:size-9",
              "hover:text-[var(--orbit-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
              "disabled:pointer-events-none"
            )}
          >
            {visible ? <EyeOff /> : <Eye />}
          </button>
        }
        {...props}
      />
    );
  }
);
PasswordInput.displayName = "PasswordInput";

export { Input, PasswordInput, inputVariants };
