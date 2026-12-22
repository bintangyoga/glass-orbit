"use client";

import * as React from "react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { useRender } from "@base-ui/react/use-render";
import { Check, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit DropdownMenu
 *
 * Mobile first: an action sheet that slides up from the bottom on small screens,
 * a menu anchored to its trigger from the md breakpoint (768px) up.
 * Same parts in both, so you write the menu once:
 *
 * <DropdownMenu>
 *   <DropdownMenuTrigger render={<Button />}>Options</DropdownMenuTrigger>
 *   <DropdownMenuContent title="Options">
 *     <DropdownMenuItem onSelect={...}>Edit</DropdownMenuItem>
 *     <DropdownMenuSeparator />
 *     <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
 *       <DropdownMenuRadioItem value="new">Newest</DropdownMenuRadioItem>
 *       <DropdownMenuRadioItem value="old">Oldest</DropdownMenuRadioItem>
 *     </DropdownMenuRadioGroup>
 *     <DropdownMenuSeparator />
 *     <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
 *   </DropdownMenuContent>
 * </DropdownMenu>
 *
 * Built on Base UI Menu (desktop) and Dialog (the action sheet).
 * Needs the `motion` styles (added by `glass-orbit add dropdown-menu`).
 *
 * @see https://orbit.bintangyoga.dev/docs/components/dropdown-menu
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

/** `className` as a plain string, so it can be merged with cn() */
type WithClassName<P> = Omit<P, "className"> & { className?: string };

/** Older way to render your own element (Radix style); new code uses `render`. */
type AsChildProps = { asChild?: boolean };

/** `asChild` (still accepted) becomes Base UI's `render` prop. */
function asChildToRender<P extends { children?: React.ReactNode; render?: unknown }>(
  asChild: boolean | undefined,
  props: P
): P {
  if (!asChild || !React.isValidElement(props.children)) return props;
  const { children, ...rest } = props;
  return { ...rest, render: children } as P;
}

/** A plain element with a `render` prop, for the action sheet's parts. */
const SheetElement = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement> & {
    tag: "div" | "button";
    render?: useRender.ComponentProps<"div">["render"];
    type?: "button";
    disabled?: boolean;
  }
>(({ tag, render, ...props }, ref) =>
  useRender({ defaultTagName: tag, render, ref, props: props as Record<string, unknown> })
);
SheetElement.displayName = "SheetElement";

interface MenuContextValue {
  asSheet: boolean;
  close: () => void;
  loopFocus?: boolean;
  checkIcon?: React.ReactNode;
  uncheckedIcon?: React.ReactNode;
}
const MenuContext = React.createContext<MenuContextValue>({ asSheet: false, close: () => {} });
const useMenu = () => React.useContext(MenuContext);

// ── Root ──
export interface DropdownMenuProps
  extends Omit<MenuPrimitive.Root.Props, "open" | "defaultOpen" | "onOpenChange"> {
  /** Controlled open state */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** responsive (sheet on mobile, menu from md up), always a menu, or always a sheet */
  layout?: "responsive" | "menu" | "sheet";
  /** Icon of every checked checkbox item in this menu (default: a check mark). An item's own `icon` wins. */
  checkIcon?: React.ReactNode;
  /** Icon of every unchecked checkbox item (default: nothing). An item's own `uncheckedIcon` wins. */
  uncheckedIcon?: React.ReactNode;
}

function DropdownMenu({
  layout = "responsive",
  checkIcon,
  uncheckedIcon,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  children,
  ...props
}: DropdownMenuProps) {
  const isDesktop = useIsDesktop();
  const asSheet = layout === "sheet" || (layout === "responsive" && !isDesktop);

  // The open state lives here, so it survives a switch between the sheet and the menu.
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange]
  );
  const { loopFocus } = props;
  const value = React.useMemo(
    () => ({ asSheet, close: () => setOpen(false), loopFocus, checkIcon, uncheckedIcon }),
    [asSheet, setOpen, loopFocus, checkIcon, uncheckedIcon]
  );

  return (
    <MenuContext.Provider value={value}>
      {asSheet ? (
        <DialogPrimitive.Root open={open} onOpenChange={(next) => setOpen(next)}>
          {children}
        </DialogPrimitive.Root>
      ) : (
        <MenuPrimitive.Root open={open} onOpenChange={(next) => setOpen(next)} {...props}>
          {children}
        </MenuPrimitive.Root>
      )}
    </MenuContext.Provider>
  );
}
DropdownMenu.displayName = "DropdownMenu";

// ── Trigger ──
const DropdownMenuTrigger = React.forwardRef<
  HTMLButtonElement,
  MenuPrimitive.Trigger.Props & AsChildProps
>(({ asChild, ...props }, ref) => {
  const { asSheet } = useMenu();
  const triggerProps = asChildToRender(asChild, props);
  if (asSheet) {
    const { openOnHover: _hover, delay: _delay, closeDelay: _closeDelay, handle: _handle, payload: _payload, ...rest } =
      triggerProps;
    return (
      <DialogPrimitive.Trigger
        ref={ref}
        data-slot="dropdown-menu-trigger"
        aria-haspopup="menu"
        {...(rest as DialogPrimitive.Trigger.Props)}
      />
    );
  }
  return <MenuPrimitive.Trigger ref={ref} data-slot="dropdown-menu-trigger" {...triggerProps} />;
});
DropdownMenuTrigger.displayName = "DropdownMenuTrigger";

// ── Keyboard in the action sheet (Base UI Menu does this for the desktop menu) ──

/** The item a key moves to, or -1 if the key does not move. `current` is -1 while no item has focus. */
export function moveIndex(key: string, current: number, count: number, loop = true) {
  if (count === 0) return -1;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  if (key === "ArrowDown") return current < count - 1 ? current + 1 : loop ? 0 : current;
  if (key === "ArrowUp") return current > 0 ? current - 1 : loop || current === -1 ? count - 1 : current;
  return -1;
}

/** The item whose text starts with what was typed, or -1. One letter, also repeated, goes to the next match. */
export function matchIndex(texts: string[], typed: string, current: number) {
  const text = typed.toLowerCase();
  const search = text.split("").every((letter) => letter === text[0]) ? text.slice(0, 1) : text;
  const start = search.length === 1 ? current + 1 : Math.max(current, 0);
  for (let i = 0; i < texts.length; i++) {
    const index = (start + i) % texts.length;
    if (texts[index].trim().toLowerCase().startsWith(search)) return index;
  }
  return -1;
}

const SHEET_ITEMS = '[role^="menuitem"]:not(:disabled):not([aria-disabled="true"])';
/** Letters typed within this many milliseconds of each other make one word. */
const TYPING_PAUSE = 500;

const sheetItems = (sheet: HTMLElement) =>
  Array.from(sheet.querySelectorAll<HTMLElement>(SHEET_ITEMS)).filter((item) => item.getClientRects().length > 0);

/** Only `active` stays in the Tab order, so Tab goes from the items to Cancel. */
const setTabStop = (items: HTMLElement[], active: HTMLElement) =>
  items.forEach((item) => {
    item.tabIndex = item === active ? 0 : -1;
  });

/** Arrow keys, Home, End and type-ahead for the action sheet. Spread on its popup. */
function useSheetKeys() {
  const { loopFocus } = useMenu();
  const typed = React.useRef({ text: "", at: 0 });

  const onFocus = (event: React.FocusEvent<HTMLElement>) => {
    const items = sheetItems(event.currentTarget);
    if (items.includes(event.target)) setTabStop(items, event.target);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.nativeEvent.isComposing) return;
    if (!event.currentTarget.contains(target) || target.closest("input, textarea, select, [contenteditable]")) return;

    const { key } = event;
    const items = sheetItems(event.currentTarget);
    const current = items.findIndex((item) => item.contains(target));
    const typing = typed.current.text !== "" && event.timeStamp - typed.current.at < TYPING_PAUSE;

    let next = moveIndex(key, current, items.length, loopFocus);
    if (key === "Enter" || (key === " " && !typing)) {
      typed.current.text = "";
      // A button picks itself, and so does a link on Enter
      if (current === -1 || items[current].matches(key === "Enter" ? "button, a[href]" : "button")) return;
      event.preventDefault();
      items[current].click();
      return;
    }
    if (next === -1 && key.length === 1) {
      typed.current = { text: (typing ? typed.current.text : "") + key, at: event.timeStamp };
      next = matchIndex(items.map((item) => item.dataset.label ?? item.textContent ?? ""), typed.current.text, current);
      if (key === " ") event.preventDefault();
    } else if (next !== -1) {
      event.preventDefault();
    }
    if (next === -1) return;
    setTabStop(items, items[next]);
    items[next].focus();
  };

  // A space typed as part of a word must not also press the focused button (it does that on key up)
  const onKeyUp = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === " " && typed.current.text.endsWith(" ")) event.preventDefault();
  };

  return { onFocus, onKeyDown, onKeyUp };
}

// ── Content ──
const GLASS = [
  "border border-[var(--orbit-border)]",
  "bg-[color-mix(in_srgb,var(--orbit-popover)_calc(var(--orbit-surface-opacity,0.92)*100%),transparent)]",
  "backdrop-blur-2xl backdrop-saturate-150",
  "text-[var(--orbit-popover-foreground)]",
  "shadow-[0_12px_40px_-12px_color-mix(in_srgb,var(--orbit-shadow,#000)_40%,transparent),inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
].join(" ");

type PositionerProps = Pick<
  MenuPrimitive.Positioner.Props,
  "side" | "sideOffset" | "align" | "alignOffset" | "collisionPadding" | "sticky"
>;

/** Row shape for this list only (global: [data-orbit-shape="pill"]). The list itself stays rounded. */
const ROW_SHAPE = {
  rounded: "[--orbit-control-radius:var(--orbit-radius)]",
  pill: "[--orbit-control-radius:9999px]",
} as const;

export interface DropdownMenuContentProps
  extends WithClassName<MenuPrimitive.Popup.Props>,
    PositionerProps {
  /** Heading of the action sheet on mobile. Read by screen readers in both layouts. */
  title?: string;
  /** Text of the separate cancel button under the action sheet. Set to null to hide it. */
  cancelLabel?: string | null;
  /** Shape of the rows in the list: "rounded" (default) or "pill". The list itself stays rounded. */
  shape?: "rounded" | "pill";
}

const DropdownMenuContent = React.forwardRef<HTMLDivElement, DropdownMenuContentProps>(
  (
    {
      className,
      children,
      side,
      sideOffset = 6,
      align,
      alignOffset,
      collisionPadding,
      sticky,
      title = "Menu",
      cancelLabel = "Cancel",
      shape,
      ...props
    },
    ref
  ) => {
    const { asSheet } = useMenu();
    const sheetKeys = useSheetKeys();

    if (asSheet) {
      return (
        <DialogPrimitive.Portal>
          <DialogPrimitive.Backdrop className="orbit-overlay fixed inset-0 z-50 bg-[color:var(--orbit-overlay,rgb(0_0_0/0.40))] backdrop-blur-[2px]" />
          <DialogPrimitive.Popup
            ref={ref}
            data-layout="sheet"
            className="orbit-surface fixed inset-x-0 bottom-0 z-50 flex flex-col gap-2 px-2 pb-[max(0.5rem,var(--orbit-safe-bottom,env(safe-area-inset-bottom)))] focus:outline-none"
            {...sheetKeys}
          >
            <div
              role="menu"
              aria-label={title}
              data-slot="dropdown-menu-content"
              className={cn(
                GLASS,
                "max-h-[calc(var(--orbit-viewport-height,100dvh)*0.7)] overflow-y-auto overscroll-contain rounded-[calc(var(--orbit-radius)*1.5)] p-1.5",
                shape && ROW_SHAPE[shape],
                className
              )}
            >
              <DialogPrimitive.Title className="px-3 pb-1 pt-2 text-center text-xs font-medium text-[var(--orbit-muted-foreground)]">
                {title}
              </DialogPrimitive.Title>
              {children}
            </div>
            {cancelLabel !== null && (
              <DialogPrimitive.Close
                className={cn(
                  GLASS,
                  "min-h-12 rounded-[calc(var(--orbit-radius)*1.5)] text-base font-semibold cursor-[var(--orbit-cursor,pointer)]",
                  "active:bg-[var(--orbit-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]"
                )}
              >
                {cancelLabel}
              </DialogPrimitive.Close>
            )}
          </DialogPrimitive.Popup>
        </DialogPrimitive.Portal>
      );
    }

    return (
      <MenuPrimitive.Portal>
        <MenuPrimitive.Positioner
          className="z-50 outline-none"
          side={side}
          sideOffset={sideOffset}
          align={align}
          alignOffset={alignOffset}
          collisionPadding={collisionPadding}
          sticky={sticky}
        >
          <MenuPrimitive.Popup
            ref={ref}
            aria-label={title}
            data-slot="dropdown-menu-content"
            className={cn(
              GLASS,
              "orbit-popover min-w-[12rem] overflow-hidden rounded-[var(--orbit-radius)] p-1 outline-none",
              "max-h-[var(--available-height)] overflow-y-auto",
              shape && ROW_SHAPE[shape],
              className
            )}
            {...props}
          >
            {children}
          </MenuPrimitive.Popup>
        </MenuPrimitive.Positioner>
      </MenuPrimitive.Portal>
    );
  }
);
DropdownMenuContent.displayName = "DropdownMenuContent";

// ── Item ──
const itemClasses = (asSheet: boolean, inset?: boolean, destructive?: boolean) =>
  cn(
    "relative flex w-full cursor-[var(--orbit-cursor,pointer)] select-none items-center gap-3 text-left outline-none transition-colors",
    "disabled:pointer-events-none disabled:opacity-50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
    asSheet
      ? "min-h-12 rounded-[var(--orbit-control-radius,var(--orbit-radius))] px-4 text-base active:bg-[var(--orbit-muted)] focus-visible:bg-[var(--orbit-muted)] [&_svg]:size-5"
      : "min-h-9 rounded-[calc(var(--orbit-control-radius,var(--orbit-radius))*0.6)] px-2.5 py-1.5 text-sm data-[highlighted]:bg-[color-mix(in_srgb,var(--orbit-accent)_15%,transparent)] [&_svg]:size-4",
    inset && (asSheet ? "pl-12" : "pl-8"),
    destructive && "text-[var(--orbit-destructive)]"
  );

/**
 * Calls onSelect (kept from the Radix days: call event.preventDefault() to keep the
 * menu open), then closes the menu or the sheet unless it was prevented.
 */
function useSelect(onSelect?: (event: Event) => void) {
  const { close } = useMenu();
  return () => {
    const event = new Event("select", { cancelable: true });
    onSelect?.(event);
    if (!event.defaultPrevented) close();
  };
}

/**
 * A disabled item in the sheet, also when it renders a link: no href, not focusable, and
 * no click reaches it. A link component (a router's Link) keeps its href but can't be followed.
 */
function disabledItemProps(render: unknown) {
  const isTag = React.isValidElement<{ href?: string }>(render) && typeof render.type === "string";
  return {
    "aria-disabled": true,
    "data-disabled": "",
    tabIndex: -1,
    disabled: !isTag || render.type === "button",
    ...(isTag && { render: React.cloneElement(render, { href: undefined }) }),
    onClickCapture: (event: React.MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
    },
  };
}

export interface DropdownMenuItemProps
  extends WithClassName<Omit<MenuPrimitive.Item.Props, "closeOnClick" | "onSelect">>,
    AsChildProps {
  inset?: boolean;
  variant?: "default" | "destructive";
  /** Runs when the item is picked (click, tap, Enter or Space). Call event.preventDefault() to keep the menu open. */
  onSelect?: (event: Event) => void;
  /** Text for type-ahead, when the item's text is not plain (same as Base UI's `label`). */
  textValue?: string;
}

const DropdownMenuItem = React.forwardRef<HTMLDivElement, DropdownMenuItemProps>(
  (
    { className, inset, variant, onSelect, textValue, label, asChild, disabled, onClick, ...rest },
    ref
  ) => {
    const { asSheet } = useMenu();
    const select = useSelect(onSelect);
    const destructive = variant === "destructive";
    const props = asChildToRender(asChild, rest);
    const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
      onClick?.(event as Parameters<NonNullable<typeof onClick>>[0]);
      if (!event.defaultPrevented) select();
    };

    if (asSheet) {
      const { nativeButton: _nativeButton, ...sheetProps } = props;
      return (
        <SheetElement
          ref={ref as React.Ref<HTMLElement>}
          tag="button"
          role="menuitem"
          data-slot="dropdown-menu-item"
          data-variant={variant ?? "default"}
          data-label={label ?? textValue}
          type={props.render ? undefined : "button"}
          className={cn(itemClasses(true, inset, destructive), className)}
          {...(sheetProps as React.HTMLAttributes<HTMLElement>)}
          {...(disabled && disabledItemProps(props.render))}
          onClick={handleClick as React.MouseEventHandler<HTMLElement>}
        />
      );
    }

    return (
      <MenuPrimitive.Item
        ref={ref}
        data-slot="dropdown-menu-item"
        data-variant={variant ?? "default"}
        label={label ?? textValue}
        disabled={disabled}
        // Closing is done by onSelect above, so event.preventDefault() can keep it open
        closeOnClick={false}
        className={cn(itemClasses(false, inset, destructive), className)}
        {...props}
        onClick={handleClick}
      />
    );
  }
);
DropdownMenuItem.displayName = "DropdownMenuItem";

// ── Checkbox item ──
export interface DropdownMenuCheckboxItemProps
  extends WithClassName<
    Omit<
      MenuPrimitive.CheckboxItem.Props,
      "checked" | "onCheckedChange" | "closeOnClick" | "defaultChecked" | "onSelect"
    >
  > {
  checked?: boolean | "indeterminate";
  onCheckedChange?: (checked: boolean) => void;
  /** Runs when the item is picked. Call event.preventDefault() to keep the menu open. */
  onSelect?: (event: Event) => void;
  /** Text for type-ahead, when the item's text is not plain. */
  textValue?: string;
  /** Shown when checked. Default: the menu's `checkIcon`, else a check mark. Colored with --orbit-primary; set your own class to change it. */
  icon?: React.ReactNode;
  /** Shown when unchecked, e.g. an empty box. Default: the menu's `uncheckedIcon`, else nothing. */
  uncheckedIcon?: React.ReactNode;
}

const DropdownMenuCheckboxItem = React.forwardRef<HTMLDivElement, DropdownMenuCheckboxItemProps>(
  (
    {
      className,
      children,
      checked,
      onCheckedChange,
      onSelect,
      textValue,
      label,
      disabled,
      icon,
      uncheckedIcon,
      onClick,
      ...props
    },
    ref
  ) => {
    const menu = useMenu();
    const { asSheet } = menu;
    const select = useSelect(onSelect);
    const isChecked = checked === true;
    const checkedIcon = icon ?? menu.checkIcon ?? <Check />;
    const emptyIcon = uncheckedIcon ?? menu.uncheckedIcon ?? null;

    if (asSheet) {
      return (
        <button
          ref={ref as React.Ref<never>}
          type="button"
          role="menuitemcheckbox"
          data-slot="dropdown-menu-checkbox-item"
          data-label={label ?? textValue}
          aria-checked={checked === "indeterminate" ? "mixed" : isChecked}
          disabled={disabled}
          className={cn(itemClasses(true, true), className)}
          {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
          onClick={(event) => {
            onClick?.(event as never);
            if (event.defaultPrevented) return;
            onCheckedChange?.(!isChecked);
            select();
          }}
        >
          <span
            data-slot="checkbox-indicator"
            className={cn(
              "absolute left-4 flex size-5 items-center justify-center",
              isChecked ? "text-[var(--orbit-primary)]" : "text-[var(--orbit-muted-foreground)]"
            )}
          >
            {isChecked ? checkedIcon : emptyIcon}
          </span>
          {children}
        </button>
      );
    }

    return (
      <MenuPrimitive.CheckboxItem
        ref={ref}
        data-slot="dropdown-menu-checkbox-item"
        checked={isChecked}
        onCheckedChange={(next) => onCheckedChange?.(next)}
        label={label ?? textValue}
        disabled={disabled}
        // Closing is done by onSelect, as for plain items
        closeOnClick={false}
        className={cn(itemClasses(false, true), className)}
        {...props}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) select();
        }}
      >
        <span
          data-slot="checkbox-indicator"
          className={cn(
            "absolute left-2 flex size-4 items-center justify-center",
            isChecked ? "text-[var(--orbit-primary)]" : "text-[var(--orbit-muted-foreground)]"
          )}
        >
          {isChecked ? (
            <MenuPrimitive.CheckboxItemIndicator className="flex items-center justify-center">
              {checkedIcon}
            </MenuPrimitive.CheckboxItemIndicator>
          ) : (
            emptyIcon
          )}
        </span>
        {children}
      </MenuPrimitive.CheckboxItem>
    );
  }
);
DropdownMenuCheckboxItem.displayName = "DropdownMenuCheckboxItem";

// ── Radio group: pick one of a few items, like a sort order ──
interface RadioContextValue {
  value: string | undefined;
  setValue: (value: string) => void;
  disabled?: boolean;
}
const RadioContext = React.createContext<RadioContextValue>({ value: undefined, setValue: () => {} });

export interface DropdownMenuRadioGroupProps
  extends WithClassName<Omit<MenuPrimitive.RadioGroup.Props, "value" | "defaultValue" | "onValueChange">> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

const DropdownMenuRadioGroup = React.forwardRef<HTMLDivElement, DropdownMenuRadioGroupProps>(
  ({ value: valueProp, defaultValue, onValueChange, disabled, ...props }, ref) => {
    const { asSheet } = useMenu();
    const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
    const value = valueProp ?? uncontrolled;
    const setValue = React.useCallback(
      (next: string) => {
        if (valueProp === undefined) setUncontrolled(next);
        onValueChange?.(next);
      },
      [valueProp, onValueChange]
    );
    const context = React.useMemo(() => ({ value, setValue, disabled }), [value, setValue, disabled]);

    return (
      <RadioContext.Provider value={context}>
        {asSheet ? (
          <div
            ref={ref}
            role="group"
            data-slot="dropdown-menu-radio-group"
            aria-disabled={disabled || undefined}
            {...(props as React.HTMLAttributes<HTMLDivElement>)}
          />
        ) : (
          <MenuPrimitive.RadioGroup
            ref={ref}
            data-slot="dropdown-menu-radio-group"
            value={value ?? null}
            onValueChange={(next) => setValue(next as string)}
            disabled={disabled}
            {...props}
          />
        )}
      </RadioContext.Provider>
    );
  }
);
DropdownMenuRadioGroup.displayName = "DropdownMenuRadioGroup";

export interface DropdownMenuRadioItemProps
  extends WithClassName<Omit<MenuPrimitive.RadioItem.Props, "value" | "closeOnClick" | "onSelect">> {
  value: string;
  /** Runs when the item is picked. Call event.preventDefault() to keep the menu open. */
  onSelect?: (event: Event) => void;
  /** Text for type-ahead, when the item's text is not plain. */
  textValue?: string;
  /** Shown when this item is picked. Default: a small dot. */
  icon?: React.ReactNode;
}

const DropdownMenuRadioItem = React.forwardRef<HTMLDivElement, DropdownMenuRadioItemProps>(
  (
    { className, children, value, onSelect, textValue, label, disabled, icon, onClick, ...props },
    ref
  ) => {
    const { asSheet } = useMenu();
    const radio = React.useContext(RadioContext);
    const select = useSelect(onSelect);
    const isChecked = radio.value === value;
    const checkedIcon = icon ?? <Circle className="fill-current" />;

    if (asSheet) {
      return (
        <button
          ref={ref as React.Ref<never>}
          type="button"
          role="menuitemradio"
          data-slot="dropdown-menu-radio-item"
          data-label={label ?? textValue}
          aria-checked={isChecked}
          disabled={disabled || radio.disabled}
          className={cn(itemClasses(true, true), className)}
          {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
          onClick={(event) => {
            onClick?.(event as never);
            if (event.defaultPrevented) return;
            radio.setValue(value);
            select();
          }}
        >
          <span
            data-slot="radio-indicator"
            className="absolute left-4 flex size-5 items-center justify-center text-[var(--orbit-primary)] [&_svg]:!size-2.5"
          >
            {isChecked ? checkedIcon : null}
          </span>
          {children}
        </button>
      );
    }

    return (
      <MenuPrimitive.RadioItem
        ref={ref}
        data-slot="dropdown-menu-radio-item"
        value={value}
        label={label ?? textValue}
        disabled={disabled}
        // Closing is done by onSelect, as for plain items
        closeOnClick={false}
        className={cn(itemClasses(false, true), className)}
        {...props}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) select();
        }}
      >
        <span
          data-slot="radio-indicator"
          className="absolute left-2 flex size-4 items-center justify-center text-[var(--orbit-primary)] [&_svg]:!size-2"
        >
          <MenuPrimitive.RadioItemIndicator className="flex items-center justify-center">
            {checkedIcon}
          </MenuPrimitive.RadioItemIndicator>
        </span>
        {children}
      </MenuPrimitive.RadioItem>
    );
  }
);
DropdownMenuRadioItem.displayName = "DropdownMenuRadioItem";

// ── Label: a plain heading for a part of the menu (put it in a Group to name the group too) ──
const DropdownMenuLabel = React.forwardRef<
  HTMLDivElement,
  WithClassName<useRender.ComponentProps<"div">> & AsChildProps & { inset?: boolean }
>(({ className, inset, asChild, ...props }, ref) => {
  const { asSheet } = useMenu();
  const classes = cn(
    "font-medium text-[var(--orbit-muted-foreground)]",
    asSheet ? "px-4 pb-1 pt-3 text-xs uppercase tracking-wide" : "px-2.5 py-1.5 text-xs",
    inset && (asSheet ? "pl-12" : "pl-8"),
    className
  );
  return (
    <SheetElement
      ref={ref as React.Ref<HTMLElement>}
      tag="div"
      data-slot="dropdown-menu-label"
      data-inset={inset || undefined}
      className={classes}
      {...asChildToRender(asChild, props)}
    />
  );
});
DropdownMenuLabel.displayName = "DropdownMenuLabel";

// ── Separator ──
const DropdownMenuSeparator = React.forwardRef<
  HTMLDivElement,
  WithClassName<MenuPrimitive.Separator.Props>
>(({ className, ...props }, ref) => {
  const { asSheet } = useMenu();
  const classes = cn("-mx-1 my-1 h-px bg-[var(--orbit-border)]", className);
  return asSheet ? (
    <div
      ref={ref}
      role="separator"
      data-slot="dropdown-menu-separator"
      className={classes}
      {...(props as React.HTMLAttributes<HTMLDivElement>)}
    />
  ) : (
    <MenuPrimitive.Separator ref={ref} data-slot="dropdown-menu-separator" className={classes} {...props} />
  );
});
DropdownMenuSeparator.displayName = "DropdownMenuSeparator";

// ── Group ──
const DropdownMenuGroup = React.forwardRef<HTMLDivElement, MenuPrimitive.Group.Props>(
  (props, ref) => {
    const { asSheet } = useMenu();
    return asSheet ? (
      <div
        ref={ref}
        role="group"
        data-slot="dropdown-menu-group"
        {...(props as React.HTMLAttributes<HTMLDivElement>)}
      />
    ) : (
      <MenuPrimitive.Group ref={ref} data-slot="dropdown-menu-group" {...props} />
    );
  }
);
DropdownMenuGroup.displayName = "DropdownMenuGroup";

// ── Shortcut: keyboard hints only make sense in the desktop menu ──
const DropdownMenuShortcut = ({ className, ...props }: React.ComponentProps<"span">) => {
  const { asSheet } = useMenu();
  if (asSheet) return null;
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn("ml-auto pl-4 text-xs tracking-widest text-[var(--orbit-muted-foreground)]", className)}
      {...props}
    />
  );
};
DropdownMenuShortcut.displayName = "DropdownMenuShortcut";

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuGroup,
  DropdownMenuShortcut,
  useIsDesktop,
};
