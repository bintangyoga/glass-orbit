import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { inputVariants } from "./input";

/**
 * glass-orbit Select
 *
 * Mobile first: a list that slides up from the bottom on small screens, a glass
 * menu under the field from the md breakpoint (768px) up. The field itself looks
 * like Input and sits in a Field like one. You pass the choices as data, so it
 * is written once for both layouts:
 *
 * <Select
 *   title="Duration"
 *   placeholder="Pick a duration"
 *   options={[
 *     { value: "1m", label: "1 month" },
 *     { value: "12m", label: "12 months", description: "Best value" },
 *   ]}
 *   value={duration}
 *   onValueChange={setDuration}
 * />
 *
 * Needs the `motion` styles (added by `glass-orbit add select`).
 *
 * @see https://orbitdesign.vercel.app/docs/components/select
 */

const DESKTOP_QUERY = "(min-width: 768px)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(DESKTOP_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** True from the md breakpoint up. Server render (and first paint) is mobile. */
function useIsDesktop() {
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => false
  );
}

const GLASS = [
  "border border-[var(--orbit-border)]",
  "bg-[color-mix(in_srgb,var(--orbit-popover)_calc(var(--orbit-surface-opacity,0.92)*100%),transparent)]",
  "backdrop-blur-2xl backdrop-saturate-150",
  "text-[var(--orbit-popover-foreground)]",
  "shadow-[0_12px_40px_-12px_color-mix(in_srgb,var(--orbit-shadow,#000)_40%,transparent),inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
].join(" ");

export interface SelectOption {
  value: string;
  label: React.ReactNode;
  /** A second, quieter line under the label */
  description?: React.ReactNode;
  disabled?: boolean;
  /** Text for typeahead when the label is not plain text */
  textValue?: string;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Shown while nothing is picked */
  placeholder?: React.ReactNode;
  /** Heading of the list on phones. Also its accessible name. Default: "Select" */
  title?: string;
  /** responsive (list from the bottom on phones, menu from md up), always a menu, or always a sheet */
  layout?: "responsive" | "menu" | "sheet";
  size?: "sm" | "default" | "lg";
  variant?: "glass" | "solid";
  disabled?: boolean;
  /** Form field name: the value is sent with the form */
  name?: string;
  required?: boolean;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-required"?: boolean;
}

const triggerClasses = (
  variant: SelectProps["variant"],
  size: SelectProps["size"],
  className?: string
) =>
  cn(
    inputVariants({ variant, size }),
    "items-center justify-between gap-2 text-left",
    "data-[placeholder]:text-[var(--orbit-muted-foreground)]",
    "[&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-[var(--orbit-muted-foreground)] [&>svg]:transition-transform",
    "data-[state=open]:[&>svg]:rotate-180",
    className
  );

function Select({
  options,
  value: valueProp,
  defaultValue,
  onValueChange,
  placeholder = "Select…",
  title = "Select",
  layout = "responsive",
  size,
  variant,
  disabled,
  name,
  required,
  id,
  className,
  ...aria
}: SelectProps) {
  const isDesktop = useIsDesktop();
  const asSheet = layout === "sheet" || (layout === "responsive" && !isDesktop);

  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const value = valueProp ?? uncontrolled;
  const setValue = (next: string) => {
    if (valueProp === undefined) setUncontrolled(next);
    onValueChange?.(next);
  };
  const [open, setOpen] = React.useState(false);
  const selected = options.find((o) => o.value === value);

  if (asSheet) {
    return (
      <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
        <DialogPrimitive.Trigger
          id={id}
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          data-placeholder={selected ? undefined : ""}
          data-state={open ? "open" : "closed"}
          className={triggerClasses(variant, size, className)}
          {...aria}
        >
          <span className="min-w-0 truncate">{selected ? selected.label : placeholder}</span>
          <ChevronDown aria-hidden />
        </DialogPrimitive.Trigger>
        {name && <input type="hidden" name={name} value={value ?? ""} required={required} />}
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="orbit-overlay fixed inset-0 z-50 bg-[color:var(--orbit-overlay,rgb(0_0_0/0.40))] backdrop-blur-[2px]" />
          <DialogPrimitive.Content
            data-layout="sheet"
            aria-describedby={undefined}
            className="orbit-surface fixed inset-x-0 bottom-0 z-50 px-2 pb-[max(0.5rem,var(--orbit-safe-bottom,env(safe-area-inset-bottom)))] focus:outline-none"
          >
            <div
              className={cn(
                GLASS,
                "max-h-[calc(var(--orbit-viewport-height,100dvh)*0.7)] overflow-y-auto overscroll-contain rounded-[calc(var(--orbit-radius)*1.5)] p-1.5"
              )}
            >
              <DialogPrimitive.Title className="px-3 pb-1 pt-2 text-center text-xs font-medium text-[var(--orbit-muted-foreground)]">
                {title}
              </DialogPrimitive.Title>
              <div role="listbox" aria-label={title}>
                {options.map((option) => {
                  const isSelected = option.value === value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      disabled={option.disabled}
                      onClick={() => {
                        setValue(option.value);
                        setOpen(false);
                      }}
                      className={cn(
                        "flex min-h-12 w-full items-center gap-3 rounded-[var(--orbit-radius)] px-4 py-2 text-left text-base transition-colors",
                        "active:bg-[var(--orbit-muted)] focus-visible:bg-[var(--orbit-muted)] focus-visible:outline-none",
                        "disabled:pointer-events-none disabled:opacity-50",
                        isSelected && "font-medium"
                      )}
                    >
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span>{option.label}</span>
                        {option.description && (
                          <span className="text-sm font-normal text-[var(--orbit-muted-foreground)]">
                            {option.description}
                          </span>
                        )}
                      </span>
                      {isSelected && (
                        <Check aria-hidden className="size-5 shrink-0 text-[var(--orbit-primary)]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    );
  }

  return (
    <SelectPrimitive.Root
      value={value}
      onValueChange={setValue}
      open={open}
      onOpenChange={setOpen}
      disabled={disabled}
      name={name}
      required={required}
    >
      <SelectPrimitive.Trigger id={id} className={triggerClasses(variant, size, className)} {...aria}>
        <span className="min-w-0 truncate">
          <SelectPrimitive.Value placeholder={placeholder}>{selected?.label}</SelectPrimitive.Value>
        </span>
        <SelectPrimitive.Icon asChild>
          <ChevronDown aria-hidden />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          aria-label={title}
          style={{ transformOrigin: "var(--radix-select-content-transform-origin)" }}
          className={cn(
            GLASS,
            "orbit-popover z-50 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-[var(--orbit-radius)]",
            "max-h-[min(22rem,var(--radix-select-content-available-height))]"
          )}
        >
          <SelectPrimitive.Viewport className="p-1">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                textValue={option.textValue}
                className={cn(
                  "relative flex min-h-9 w-full cursor-default select-none items-center gap-2 rounded-[calc(var(--orbit-radius)*0.6)] py-1.5 pl-2.5 pr-8 text-sm outline-none transition-colors",
                  "data-[highlighted]:bg-[color-mix(in_srgb,var(--orbit-accent)_15%,transparent)]",
                  "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
                  "data-[state=checked]:font-medium"
                )}
              >
                <span className="flex flex-col">
                  <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                  {option.description && (
                    <span className="text-xs font-normal text-[var(--orbit-muted-foreground)]">
                      {option.description}
                    </span>
                  )}
                </span>
                <SelectPrimitive.ItemIndicator className="absolute right-2.5 flex items-center text-[var(--orbit-primary)]">
                  <Check className="size-4" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
Select.displayName = "Select";

export { Select };
