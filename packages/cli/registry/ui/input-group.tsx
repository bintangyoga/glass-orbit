"use client";

import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, Copy, Eye, EyeOff, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit InputGroup
 *
 * Text, an icon or a button inside one field. The group draws the border, the fill and
 * the focus ring; the input inside is bare.
 *
 * <Field>
 *   <FieldLabel>Weight</FieldLabel>
 *   <InputGroup>
 *     <InputGroupInput inputMode="decimal" />
 *     <InputGroupAddon align="end">
 *       <InputGroupText>kg</InputGroupText>
 *     </InputGroupAddon>
 *   </InputGroup>
 * </Field>
 *
 * Ready made: SearchField (a clear button while there is text), PasswordField (show or
 * hide) and CopyField (a read-only value with a copy button). Each is the parts below in
 * a few lines, so you can copy one and change it.
 *
 * Mobile first: the same heights and text sizes as Input. An inner button looks 36px and
 * takes taps in 44px on phones, 32px from the md breakpoint (768px) up. A tap on the
 * text or icon focuses the input. Works in a Field: the label, hint, error and disabled
 * state reach the input, and InputGroupText is added to the input's description.
 * glass={false}, or data-orbit-glass="off" on a parent, gives the plain page colour.
 *
 * Built on Base UI Input, so InputGroupInput also takes onValueChange(value).
 *
 * @see https://orbit.bintangyoga.dev/docs/components/input-group
 */

type WithClassName<P> = Omit<P, "className"> & { className?: string };

interface InputGroupContextValue {
  /** The group's or the input's own disabled state, or the Field's. */
  disabled: boolean;
  groupDisabled: boolean;
  invalid: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
  /** Ids of the InputGroupText parts, for the input's description. */
  textIds: string[];
  addText: (id: string) => () => void;
  setInputDisabled: (disabled: boolean) => void;
}

const InputGroupContext = React.createContext<InputGroupContextValue | null>(null);

function useInputGroup(part: string) {
  const context = React.useContext(InputGroupContext);
  if (!context) throw new Error(`${part} must be used inside <InputGroup>`);
  return context;
}

// ── Group ──
const inputGroupVariants = cva(
  [
    "group/input-group relative flex w-full min-w-0 cursor-text items-center rounded-[var(--orbit-control-radius,var(--orbit-radius))]",
    "h-[var(--orbit-group-height)] [line-height:1.5rem] text-[var(--orbit-foreground)] transition-[border-color,box-shadow] duration-150",
    // The same fill and border as Input
    "bg-[var(--orbit-field,color-mix(in_srgb,var(--orbit-foreground)_1%,var(--orbit-background)))] [.dark_&]:bg-[var(--orbit-field,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background)))]",
    "border border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_36%,var(--orbit-input))))] [.dark_&]:border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_18%,var(--orbit-input))))]",
    // Focus on the input rings the whole group; an inner button has a ring of its own
    "has-[[data-slot=input-group-input]:focus-visible]:border-[var(--orbit-ring)] [.dark_&]:has-[[data-slot=input-group-input]:focus-visible]:border-[var(--orbit-ring)]",
    "has-[[data-slot=input-group-input]:focus-visible]:ring-[3px] has-[[data-slot=input-group-input]:focus-visible]:ring-[color-mix(in_srgb,var(--orbit-ring)_30%,transparent)]",
    "has-[[data-slot=input-group-input][aria-invalid=true]]:border-[var(--orbit-destructive)] [.dark_&]:has-[[data-slot=input-group-input][aria-invalid=true]]:border-[var(--orbit-destructive)]",
    "has-[[data-slot=input-group-input][aria-invalid=true]]:ring-[color-mix(in_srgb,var(--orbit-destructive)_25%,transparent)]",
    // Grey and muted, not faded
    "has-[[data-slot=input-group-input]:disabled]:cursor-not-allowed has-[[data-slot=input-group-input]:disabled]:bg-[var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background)))] has-[[data-slot=input-group-input]:disabled]:border-[var(--orbit-field-disabled-border,var(--orbit-border))]",
    "[.dark_&]:has-[[data-slot=input-group-input]:disabled]:bg-[var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_2.5%,var(--orbit-background)))] [.dark_&]:has-[[data-slot=input-group-input]:disabled]:border-[var(--orbit-field-disabled-border,var(--orbit-border))]",
    // Read-only: the same grey as disabled, with the text and border of a ready field
    "has-[[data-slot=input-group-input][readonly]:not(:disabled)]:bg-[var(--orbit-field-readonly,var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background))))] [.dark_&]:has-[[data-slot=input-group-input][readonly]:not(:disabled)]:bg-[var(--orbit-field-readonly,var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_2.5%,var(--orbit-background))))]",
    // Hover mixes some of the text colour into the border. Focus, error and disabled have borders of their own
    "[@media(hover:hover)]:[&:hover:not(:has([data-slot=input-group-input][readonly]))]:[--orbit-field-lift:var(--orbit-field-hover,20%)]",
  ].join(" "),
  {
    variants: {
      glass: {
        true: "backdrop-blur-md [[data-orbit-glass=off]_&]:[--orbit-field:var(--orbit-background)] [[data-orbit-glass=off]_&]:backdrop-blur-none",
        false: "[--orbit-field:var(--orbit-background)]",
      },
      // Corner shape. Without it, --orbit-shape (on <html> or a parent) decides: rounded by default.
      shape: {
        rounded: "[--orbit-control-radius:var(--orbit-radius)] [--orbit-control-inset:0rem]",
        pill: "[--orbit-control-radius:9999px] [--orbit-control-inset:0.375rem]",
      },
      // Same heights, side padding and text as Input: 36 / 44 / 56px on phones, 32 / 40 / 48px from md up.
      size: {
        sm: "[--orbit-group-height:2.25rem] [--orbit-group-pad:0.75rem] [--orbit-group-icon:1rem] text-base md:[--orbit-group-height:2rem] md:[--orbit-group-pad:0.625rem] md:[--orbit-group-icon:0.875rem] md:text-[13px]",
        default:
          "[--orbit-group-height:2.75rem] [--orbit-group-pad:0.875rem] [--orbit-group-icon:1.125rem] text-[17px] md:[--orbit-group-height:2.5rem] md:[--orbit-group-icon:1rem] md:text-[15px]",
        lg: "[--orbit-group-height:3.5rem] [--orbit-group-pad:1.25rem] [--orbit-group-icon:1.25rem] text-xl md:[--orbit-group-height:3rem] md:[--orbit-group-pad:1rem] md:[--orbit-group-icon:1rem] md:text-[17px]",
      },
    },
    defaultVariants: { glass: true, size: "default" },
  }
);

const INTERACTIVE = "a,button,input,select,textarea,label,summary,[role=button],[tabindex],[contenteditable=true]";

/** True for a press on the text, an icon or an empty part of the group, not on a control in it. */
function isBarePress(event: React.MouseEvent<HTMLElement>) {
  const group = event.currentTarget;
  const target = event.target as Element;
  // A portal's clicks (a menu opened from an inner button) bubble here through React, not the DOM
  if (event.defaultPrevented || !group.contains(target)) return false;
  const hit = target.closest(INTERACTIVE);
  return !hit || hit === group || !group.contains(hit);
}

export interface InputGroupProps
  extends WithClassName<Omit<useRender.ComponentProps<"div">, "ref">>,
    Omit<VariantProps<typeof inputGroupVariants>, "glass"> {
  /** Glass (default), or false for the plain page colour. */
  glass?: boolean;
  /** Turns the input and the inner buttons off. A disabled Field does the same. */
  disabled?: boolean;
  /** Shows the error look and marks the input invalid. An invalid Field does the same. */
  invalid?: boolean;
}

/** The field itself: put one InputGroupInput in it, and InputGroupAddon before or after. */
const InputGroup = React.forwardRef<HTMLDivElement, InputGroupProps>(
  (
    { className, size, shape, glass = true, disabled = false, invalid = false, render, onMouseDown, onClick, ...props },
    ref
  ) => {
    const inputRef = React.useRef<HTMLInputElement | null>(null);
    const [inputDisabled, setInputDisabled] = React.useState(false);
    const [textIds, setTextIds] = React.useState<string[]>([]);
    const addText = React.useCallback((id: string) => {
      setTextIds((ids) => [...ids, id]);
      return () => setTextIds((ids) => ids.filter((other) => other !== id));
    }, []);
    const off = disabled || inputDisabled;
    const context = React.useMemo<InputGroupContextValue>(
      () => ({ disabled: off, groupDisabled: disabled, invalid, inputRef, textIds, addText, setInputDisabled }),
      [off, disabled, invalid, textIds, addText]
    );

    const element = useRender({
      defaultTagName: "div",
      render,
      ref,
      props: {
        role: "group",
        "data-slot": "input-group",
        "data-size": size ?? "default",
        "data-disabled": off ? "" : undefined,
        "data-invalid": invalid ? "" : undefined,
        "data-orbit-glass": glass ? undefined : "off",
        className: cn(inputGroupVariants({ glass, size, shape }), className),
        ...props,
        // Pressing the text or an icon keeps the focus in the input
        onMouseDown: (event: React.MouseEvent<HTMLDivElement>) => {
          onMouseDown?.(event);
          if (isBarePress(event)) event.preventDefault();
        },
        onClick: (event: React.MouseEvent<HTMLDivElement>) => {
          onClick?.(event);
          if (isBarePress(event)) inputRef.current?.focus();
        },
      },
    });
    return <InputGroupContext.Provider value={context}>{element}</InputGroupContext.Provider>;
  }
);
InputGroup.displayName = "InputGroup";

// ── Addon ──
export interface InputGroupAddonProps extends WithClassName<Omit<useRender.ComponentProps<"div">, "ref">> {
  /** The side it sits on. Write a "start" addon before the input and an "end" one after it. */
  align?: "start" | "end";
}

/** Holds text, an icon or buttons on one side of the input. */
const InputGroupAddon = React.forwardRef<HTMLDivElement, InputGroupAddonProps>(
  ({ className, align = "start", render, ...props }, ref) =>
    useRender({
      defaultTagName: "div",
      render,
      ref,
      props: {
        "data-slot": "input-group-addon",
        "data-align": align,
        className: cn(
          "flex h-full shrink-0 items-center gap-2 text-[var(--orbit-muted-foreground)] select-none [&>svg]:size-[var(--orbit-group-icon)] [&>svg]:shrink-0",
          // A button at the edge sits 4px from the group's outer edge
          align === "start"
            ? "order-first pl-[calc(var(--orbit-group-pad)+var(--orbit-control-inset,0rem))] has-[[data-slot=input-group-button]:first-child]:pl-[3px]"
            : "order-last pr-[calc(var(--orbit-group-pad)+var(--orbit-control-inset,0rem))] has-[[data-slot=input-group-button]:last-child]:pr-[3px]",
          className
        ),
        ...props,
      },
    })
);
InputGroupAddon.displayName = "InputGroupAddon";

// ── Text ──
export interface InputGroupTextProps extends WithClassName<Omit<useRender.ComponentProps<"span">, "ref">> {}

/** A unit, a prefix or a suffix: "Rp", "kg", "https://". Read out as part of the input's description. */
const InputGroupText = React.forwardRef<HTMLSpanElement, InputGroupTextProps>(
  ({ className, render, id: idProp, ...props }, ref) => {
    const { addText } = useInputGroup("InputGroupText");
    const ownId = React.useId();
    const id = idProp ?? ownId;
    React.useLayoutEffect(() => addText(id), [addText, id]);
    return useRender({
      defaultTagName: "span",
      render,
      ref,
      props: {
        id,
        "data-slot": "input-group-text",
        className: cn("inline-flex items-center gap-2 whitespace-nowrap [&>svg]:size-[var(--orbit-group-icon)]", className),
        ...props,
      },
    });
  }
);
InputGroupText.displayName = "InputGroupText";

// ── Button ──
export interface InputGroupButtonProps extends WithClassName<Omit<useRender.ComponentProps<"button">, "ref">> {}

/** A small button inside the group. Give an icon-only one an aria-label. */
const InputGroupButton = React.forwardRef<HTMLButtonElement, InputGroupButtonProps>(
  ({ className, render, disabled, children, ...props }, ref) => {
    const group = useInputGroup("InputGroupButton");
    // A link has no type or disabled attribute
    const isLink = React.isValidElement(render) && render.type === "a";
    const hasText = React.Children.toArray(children).some((child) => typeof child === "string" || typeof child === "number");
    return useRender({
      defaultTagName: "button",
      render,
      ref,
      props: {
        ...(isLink ? {} : { type: "button", disabled: disabled || group.disabled }),
        "data-slot": "input-group-button",
        className: cn(
          "relative inline-flex h-[calc(var(--orbit-group-height)-8px)] min-w-[calc(var(--orbit-group-height)-8px)] shrink-0 cursor-[var(--orbit-cursor,pointer)] items-center justify-center gap-1.5 whitespace-nowrap font-medium",
          hasText ? "px-2.5 text-base md:text-[13px]" : "px-1",
          "rounded-[max(0px,calc(var(--orbit-control-radius,var(--orbit-radius))-3px))] text-[var(--orbit-muted-foreground)] outline-none transition-colors duration-150 motion-reduce:transition-none",
          "hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_8%,transparent)] hover:text-[var(--orbit-foreground)]",
          "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)] disabled:pointer-events-none",
          "[&_svg]:size-[18px] [&_svg]:shrink-0 md:[&_svg]:size-4",
          // Phones: taps count in 44px, nothing drawn
          "after:absolute after:inset-[min(0px,calc((var(--orbit-group-height)-52px)/2))] md:after:hidden",
          className
        ),
        ...props,
        children,
      },
    });
  }
);
InputGroupButton.displayName = "InputGroupButton";

// ── Input ──
interface BareInputProps extends Omit<React.ComponentPropsWithoutRef<"input">, "ref"> {
  element: useRender.ComponentProps<"input">["render"];
  onDisabled: (disabled: boolean) => void;
}

/** Tells the group when the input is off, since only Base UI knows about a disabled Field. */
const BareInput = React.forwardRef<HTMLInputElement, BareInputProps>(({ element, onDisabled, ...props }, ref) => {
  const { disabled = false } = props;
  React.useLayoutEffect(() => {
    onDisabled(disabled);
    return () => onDisabled(false);
  }, [disabled, onDisabled]);
  return useRender({ defaultTagName: "input", render: element, ref, props });
});
BareInput.displayName = "BareInput";

export interface InputGroupInputProps extends Omit<WithClassName<InputPrimitive.Props>, "size" | "render" | "ref"> {
  /** Your own element for the input, such as one from a mask library. It must pass its props on to an <input>. */
  render?: useRender.ComponentProps<"input">["render"];
}

/** The input. It takes the same props as Input, apart from the look, which the group has. */
const InputGroupInput = React.forwardRef<HTMLInputElement, InputGroupInputProps>(
  (
    { className, type = "text", disabled, render, "aria-invalid": ariaInvalid, "aria-describedby": describedBy, ...props },
    ref
  ) => {
    const { groupDisabled, invalid, inputRef, textIds, setInputDisabled } = useInputGroup("InputGroupInput");
    const setRef = React.useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref, inputRef]
    );
    return (
      <InputPrimitive
        ref={setRef as React.Ref<HTMLElement>}
        type={type}
        data-slot="input-group-input"
        disabled={disabled || groupDisabled}
        aria-invalid={ariaInvalid ?? (invalid || undefined)}
        aria-describedby={[describedBy, ...textIds].filter(Boolean).join(" ") || undefined}
        className={cn(
          "h-full w-full min-w-0 flex-1 appearance-none rounded-[inherit] border-0 bg-transparent py-0 outline-none",
          "pl-[calc(var(--orbit-group-pad)+var(--orbit-control-inset,0rem))] pr-[calc(var(--orbit-group-pad)+var(--orbit-control-inset,0rem))]",
          "group-has-[[data-slot=input-group-addon][data-align=start]]/input-group:pl-2 group-has-[[data-slot=input-group-addon][data-align=end]]/input-group:pr-2",
          "text-[var(--orbit-foreground)] placeholder:text-[var(--orbit-muted-foreground)]",
          // iOS fades disabled fields by itself, so opacity is set back
          "disabled:cursor-not-allowed disabled:text-[var(--orbit-muted-foreground)] disabled:opacity-100",
          className
        )}
        {...props}
        render={(control) => (
          <BareInput {...(control as React.ComponentPropsWithoutRef<"input">)} element={render} onDisabled={setInputDisabled} />
        )}
      />
    );
  }
);
InputGroupInput.displayName = "InputGroupInput";

// ── Ready made ──
interface ReadyMadeProps
  extends Omit<InputGroupInputProps, "className" | "style" | "render">,
    Pick<InputGroupProps, "size" | "shape" | "glass" | "invalid" | "className" | "style"> {
  /** Classes for the input. className goes to the group. */
  inputClassName?: string;
}

/** Points two refs at the input: the caller's and our own. */
function useInputRef(ref: React.ForwardedRef<HTMLInputElement>) {
  const own = React.useRef<HTMLInputElement | null>(null);
  const set = React.useCallback(
    (node: HTMLInputElement | null) => {
      own.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref]
  );
  return [own, set] as const;
}

/** A press on the button leaves the focus, and the phone keyboard, with the input. */
const keepFocus = (event: React.MouseEvent) => event.preventDefault();

/** Empties the input the way typing would, so onChange, onValueChange and the Field all hear it. */
function clearInput(input: HTMLInputElement) {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), "value")?.set?.call(input, "");
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

export interface SearchFieldProps extends Omit<ReadyMadeProps, "type"> {
  /** Built-in words. Default { clear: "Clear" } */
  labels?: { clear?: string };
}

/** A search input: an icon, and a clear button while there is text. Escape clears it too. */
const SearchField = React.forwardRef<HTMLInputElement, SearchFieldProps>(
  (
    { size, shape, glass, invalid, disabled, readOnly, className, style, inputClassName, labels, value, defaultValue, onValueChange, onKeyDown, ...props },
    ref
  ) => {
    const [inputRef, setRef] = useInputRef(ref);
    const [typed, setTyped] = React.useState(String(defaultValue ?? ""));
    const text = value === undefined ? typed : String(value ?? "");

    // The browser can fill the input before React runs, and a form reset empties it
    React.useEffect(() => {
      const input = inputRef.current;
      if (!input) return;
      const sync = () => setTyped(input.value);
      const afterReset = () => setTimeout(sync, 0);
      sync();
      const form = input.form;
      form?.addEventListener("reset", afterReset);
      return () => form?.removeEventListener("reset", afterReset);
    }, [inputRef]);

    return (
      <InputGroup data-slot="search-field" size={size} shape={shape} glass={glass} invalid={invalid} disabled={disabled} className={className} style={style}>
        <InputGroupAddon align="start">
          <Search aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          ref={setRef}
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          readOnly={readOnly}
          value={value}
          defaultValue={defaultValue}
          onValueChange={(next, details) => {
            setTyped(next);
            onValueChange?.(next, details);
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.key !== "Escape" || event.defaultPrevented || event.nativeEvent.isComposing || event.keyCode === 229 || readOnly || !text) return;
            // The first Escape clears the text; only the next one closes a dialog around it
            event.preventDefault();
            event.stopPropagation();
            clearInput(event.currentTarget);
          }}
          // The browser's own clear button would be a second X
          className={cn("[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden", inputClassName)}
          {...props}
        />
        {text && !readOnly && (
          <InputGroupAddon align="end">
            <InputGroupButton
              aria-label={labels?.clear ?? "Clear"}
              onMouseDown={keepFocus}
              onClick={() => {
                if (!inputRef.current) return;
                clearInput(inputRef.current);
                inputRef.current.focus();
              }}
            >
              <X aria-hidden />
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>
    );
  }
);
SearchField.displayName = "SearchField";

export interface PasswordFieldProps extends Omit<ReadyMadeProps, "type"> {
  /** Built-in words. Default { show: "Show password" }. The button is a toggle, so its state is read out too. */
  labels?: { show?: string };
}

/** A password input with a button that shows or hides it. It hides again when the form is sent. */
const PasswordField = React.forwardRef<HTMLInputElement, PasswordFieldProps>(
  ({ size, shape, glass, invalid, disabled, className, style, inputClassName, labels, ...props }, ref) => {
    const [inputRef, setRef] = useInputRef(ref);
    const [shown, setShown] = React.useState(false);
    const caret = React.useRef<[number | null, number | null] | null>(null);

    // Changing the type moves the cursor in some browsers: put it back
    React.useLayoutEffect(() => {
      if (caret.current) inputRef.current?.setSelectionRange(...caret.current);
      caret.current = null;
    }, [shown, inputRef]);

    React.useEffect(() => {
      const form = inputRef.current?.form;
      if (!shown || !form) return;
      const hide = () => setShown(false);
      form.addEventListener("submit", hide);
      return () => form.removeEventListener("submit", hide);
    }, [shown, inputRef]);

    return (
      <InputGroup data-slot="password-field" size={size} shape={shape} glass={glass} invalid={invalid} disabled={disabled} className={className} style={style}>
        <InputGroupInput
          ref={setRef}
          autoComplete="current-password"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className={inputClassName}
          {...props}
          type={shown ? "text" : "password"}
        />
        <InputGroupAddon align="end">
          <InputGroupButton
            aria-label={labels?.show ?? "Show password"}
            aria-pressed={shown}
            onMouseDown={keepFocus}
            onClick={() => {
              const input = inputRef.current;
              const focused = input && input.ownerDocument.activeElement === input;
              caret.current = focused ? [input.selectionStart, input.selectionEnd] : null;
              setShown(!shown);
            }}
          >
            {shown ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    );
  }
);
PasswordField.displayName = "PasswordField";

export interface CopyFieldProps extends Omit<ReadyMadeProps, "type" | "value" | "defaultValue" | "onValueChange" | "readOnly"> {
  /** The text to show and copy. */
  value: string;
  /** Called after the text is on the clipboard. */
  onCopied?: (value: string) => void;
  /** Built-in words. Default { copy: "Copy", copied: "Copied" } */
  labels?: { copy?: string; copied?: string };
}

/** A read-only value with a copy button, which turns into a check for 2 seconds. */
const CopyField = React.forwardRef<HTMLInputElement, CopyFieldProps>(
  ({ size, shape, glass, invalid, disabled, className, style, inputClassName, labels, value, onCopied, ...props }, ref) => {
    const [inputRef, setRef] = useInputRef(ref);
    const [copied, setCopied] = React.useState(false);
    const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    React.useEffect(() => () => clearTimeout(timer.current), []);

    const copy = async () => {
      try {
        await navigator.clipboard.writeText(value);
      } catch {
        // No clipboard access, e.g. on http: copy the selected text the older way, or leave it selected
        const input = inputRef.current;
        input?.focus();
        input?.select();
        if (!input?.ownerDocument.execCommand?.("copy")) return;
      }
      setCopied(true);
      onCopied?.(value);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    };

    return (
      <InputGroup data-slot="copy-field" size={size} shape={shape} glass={glass} invalid={invalid} disabled={disabled} className={className} style={style}>
        <InputGroupInput ref={setRef} className={cn("text-ellipsis", inputClassName)} {...props} value={value} readOnly />
        <InputGroupAddon align="end">
          <InputGroupButton
            aria-label={labels?.copy ?? "Copy"}
            data-copied={copied ? "" : undefined}
            onClick={copy}
            className="data-[copied]:text-[color-mix(in_srgb,var(--orbit-success,#169a4f)_85%,var(--orbit-foreground))]"
          >
            {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
          </InputGroupButton>
        </InputGroupAddon>
        <span role="status" aria-live="polite" className="sr-only">
          {copied ? (labels?.copied ?? "Copied") : ""}
        </span>
      </InputGroup>
    );
  }
);
CopyField.displayName = "CopyField";

export {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupButton,
  InputGroupInput,
  SearchField,
  PasswordField,
  CopyField,
  inputGroupVariants,
};
