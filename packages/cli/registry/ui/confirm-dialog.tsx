"use client";

import * as React from "react";
import { AlertDialog } from "@base-ui/react/alert-dialog";
import { cn } from "@/lib/utils";
import { Button, type ButtonProps } from "./button";
import {
  DialogCloseContext,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  type DialogContentProps,
} from "./dialog";

/**
 * glass-orbit ConfirmDialog
 *
 * Asks before something happens: a bottom sheet with two full-width buttons on
 * phones, a small centered modal from the md breakpoint (768px) up.
 *
 * <ConfirmDialog tone="destructive" onConfirm={() => deleteCatalogue(id)}>
 *   <ConfirmDialogTrigger render={<Button variant="outline" />}>Delete</ConfirmDialogTrigger>
 *   <ConfirmDialogContent>
 *     <ConfirmDialogHeader>
 *       <ConfirmDialogIcon><Trash2 /></ConfirmDialogIcon>
 *       <ConfirmDialogTitle>Delete “Spring catalogue”?</ConfirmDialogTitle>
 *       <ConfirmDialogDescription>You can’t undo this.</ConfirmDialogDescription>
 *     </ConfirmDialogHeader>
 *     <ConfirmDialogFooter>
 *       <ConfirmDialogCancel>Cancel</ConfirmDialogCancel>
 *       <ConfirmDialogAction loadingText="Deleting…">Delete catalogue</ConfirmDialogAction>
 *     </ConfirmDialogFooter>
 *   </ConfirmDialogContent>
 * </ConfirmDialog>
 *
 * When `onConfirm` returns a Promise, the confirm button shows a spinner and the dialog
 * can't be closed until it settles: it closes when the Promise resolves and stays open
 * when it rejects. A tap outside does nothing; Cancel, Escape and swiping the sheet down
 * all mean Cancel.
 *
 * Anything can sit between the header and the footer, such as an Input to type a name in,
 * with `disabled` on ConfirmDialogAction until it matches.
 *
 * Built on Base UI Alert Dialog, with the surface and motion of Dialog.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/confirm-dialog
 */

type WithClassName<P> = Omit<P, "className"> & { className?: string };
type Tone = "default" | "destructive";

const ConfirmDialogContext = React.createContext<{
  tone: Tone;
  busy: boolean;
  confirm: () => void;
  cancelRef: React.RefObject<HTMLButtonElement | null>;
  actionRef: React.RefObject<HTMLButtonElement | null>;
} | null>(null);

function useConfirmDialog(part: string) {
  const context = React.useContext(ConfirmDialogContext);
  if (!context) throw new Error(`<${part}> must be inside <ConfirmDialog>`);
  return context;
}

/** One ref callback for our own ref and the caller's. */
function useBothRefs<T>(own: React.RefObject<T | null>, forwarded: React.ForwardedRef<T>) {
  return React.useCallback(
    (node: T | null) => {
      own.current = node;
      if (typeof forwarded === "function") forwarded(node);
      else if (forwarded) forwarded.current = node;
    },
    [own, forwarded]
  );
}

// ── Root ──
export interface ConfirmDialogProps extends AlertDialog.Root.Props {
  /** "destructive" gives a red confirm button and starts the focus on Cancel. Default: "default" */
  tone?: Tone;
  /**
   * Runs when the confirm button is pressed. Return a Promise to keep the dialog open and
   * busy until it settles; it closes on success and stays open when the Promise rejects.
   */
  onConfirm?: () => unknown;
  /**
   * Set the busy state yourself, e.g. from a mutation. The dialog then doesn't close by
   * itself after confirming, unless `onConfirm` returns a Promise: close it with `open`.
   */
  loading?: boolean;
}

function ConfirmDialog({
  tone = "default",
  onConfirm,
  loading,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  actionsRef: actionsRefProp,
  ...props
}: ConfirmDialogProps) {
  const ownActionsRef = React.useRef<AlertDialog.Root.Actions | null>(null);
  const actionsRef = actionsRefProp ?? ownActionsRef;
  const cancelRef = React.useRef<HTMLButtonElement | null>(null);
  const actionRef = React.useRef<HTMLButtonElement | null>(null);

  // "closing" keeps the spinner while the dialog animates out, so the label doesn't flip back
  const [phase, setPhase] = React.useState<"idle" | "running" | "closing">("idle");
  const [ownOpen, setOwnOpen] = React.useState(defaultOpen);
  const open = openProp ?? ownOpen;
  const [lastOpen, setLastOpen] = React.useState(open);
  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) setPhase("idle");
  } else if (open && phase === "closing") {
    // The host kept it open
    setPhase("idle");
  }

  // Counts openings, so a Promise from an earlier one can't close a later one
  const runRef = React.useRef(0);
  React.useEffect(() => {
    runRef.current += 1;
  }, [open]);

  const busy = loading || phase !== "idle";
  const busyRef = React.useRef(busy);
  React.useEffect(() => {
    busyRef.current = busy;
  }, [busy]);

  const close = React.useCallback(() => actionsRef.current?.close(), [actionsRef]);
  const swipeClose = React.useCallback(() => {
    if (!busyRef.current) close();
  }, [close]);

  const confirm = () => {
    // The buttons can still be pressed while the dialog animates out
    if (!open || busyRef.current) return;
    const result = onConfirm?.();
    if (typeof (result as PromiseLike<unknown> | undefined)?.then !== "function") {
      if (loading === undefined) close();
      return;
    }
    const run = runRef.current;
    busyRef.current = true;
    setPhase("running");
    Promise.resolve(result).then(
      () => {
        if (run !== runRef.current) return;
        busyRef.current = false;
        close();
        setPhase("closing");
      },
      (error) => {
        console.error(error);
        if (run !== runRef.current) return;
        busyRef.current = false;
        setPhase("idle");
      }
    );
  };

  return (
    <ConfirmDialogContext.Provider value={{ tone, busy, confirm, cancelRef, actionRef }}>
      <DialogCloseContext.Provider value={swipeClose}>
        <AlertDialog.Root
          actionsRef={actionsRef}
          open={openProp}
          defaultOpen={defaultOpen}
          onOpenChange={(next, details) => {
            // Busy: Cancel and Escape do nothing. Closing from code (`open`, actionsRef) still works.
            if (!next && busyRef.current && details.reason !== "imperative-action") {
              details.cancel();
              return;
            }
            onOpenChange?.(next, details);
            if (!details.isCanceled) setOwnOpen(next);
          }}
          {...props}
        />
      </DialogCloseContext.Provider>
    </ConfirmDialogContext.Provider>
  );
}
ConfirmDialog.displayName = "ConfirmDialog";

// ── Trigger ──
const ConfirmDialogTrigger = React.forwardRef<HTMLButtonElement, AlertDialog.Trigger.Props>((props, ref) => (
  <AlertDialog.Trigger ref={ref} data-slot="confirm-dialog-trigger" {...props} />
));
ConfirmDialogTrigger.displayName = "ConfirmDialogTrigger";

// ── Content ──
export interface ConfirmDialogContentProps extends Omit<DialogContentProps, "showCloseButton" | "closeLabel"> {
  /** Glass surface (default) or solid. */
  glass?: boolean;
}

const ConfirmDialogContent = React.forwardRef<HTMLDivElement, ConfirmDialogContentProps>(
  ({ className, glass = true, variant, size = "sm", swipeToClose = true, initialFocus, ...props }, ref) => {
    const { tone, busy, cancelRef, actionRef } = useConfirmDialog("ConfirmDialogContent");
    // Cancel first when the action can't be undone, or when confirm is still disabled
    const firstFocus = () => {
      const action = actionRef.current;
      return (tone === "default" && action && !action.disabled ? action : cancelRef.current) ?? true;
    };
    return (
      <DialogContent
        ref={ref}
        data-slot="confirm-dialog-content"
        data-orbit-glass={glass ? undefined : "off"}
        variant={glass ? variant : "solid"}
        size={size}
        showCloseButton={false}
        swipeToClose={swipeToClose && !busy}
        initialFocus={initialFocus ?? firstFocus}
        className={cn(
          "[[data-orbit-glass=off]_&]:bg-[var(--orbit-popover)] [[data-orbit-glass=off]_&]:backdrop-blur-none",
          className
        )}
        {...props}
      />
    );
  }
);
ConfirmDialogContent.displayName = "ConfirmDialogContent";

// ── Header: the icon on the left, title and description beside it. On the sheet it is a grab area too ──
const ConfirmDialogHeader = ({ className, ...props }: React.ComponentProps<"div">) => (
  <DialogHeader
    data-slot="confirm-dialog-header"
    className={cn(
      "grid grid-cols-[minmax(0,1fr)] gap-x-3.5 gap-y-1.5 pr-0",
      "has-[>[data-slot=confirm-dialog-icon]]:grid-cols-[auto_minmax(0,1fr)]",
      "[&:has(>[data-slot=confirm-dialog-icon])>:not([data-slot=confirm-dialog-icon])]:col-start-2",
      className
    )}
    {...props}
  />
);
ConfirmDialogHeader.displayName = "ConfirmDialogHeader";

const ICON_TONES: Record<Tone, string> = {
  default:
    "bg-[color-mix(in_srgb,var(--orbit-primary)_12%,transparent)] text-[color-mix(in_srgb,var(--orbit-primary)_75%,var(--orbit-foreground))]",
  destructive:
    "bg-[color-mix(in_srgb,var(--orbit-destructive)_12%,transparent)] text-[color-mix(in_srgb,var(--orbit-destructive)_85%,var(--orbit-foreground))]",
};

/** An icon in a tinted circle, in the dialog's tone. Hidden from screen readers. */
const ConfirmDialogIcon = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ className, ...props }, ref) => {
    const { tone } = useConfirmDialog("ConfirmDialogIcon");
    return (
      <span
        ref={ref}
        aria-hidden
        data-slot="confirm-dialog-icon"
        className={cn(
          "col-start-1 row-span-2 row-start-1 flex size-10 shrink-0 items-center justify-center self-start rounded-full [&_svg]:size-5",
          ICON_TONES[tone],
          className
        )}
        {...props}
      />
    );
  }
);
ConfirmDialogIcon.displayName = "ConfirmDialogIcon";

const ConfirmDialogTitle = React.forwardRef<HTMLHeadingElement, WithClassName<AlertDialog.Title.Props>>(
  (props, ref) => <DialogTitle ref={ref} data-slot="confirm-dialog-title" {...props} />
);
ConfirmDialogTitle.displayName = "ConfirmDialogTitle";

const ConfirmDialogDescription = React.forwardRef<
  HTMLParagraphElement,
  WithClassName<AlertDialog.Description.Props>
>((props, ref) => <DialogDescription ref={ref} data-slot="confirm-dialog-description" {...props} />);
ConfirmDialogDescription.displayName = "ConfirmDialogDescription";

/** Cancel, then confirm: stacked on phones with confirm on top, a row on the right from md up. */
const ConfirmDialogFooter = (props: React.ComponentProps<"div">) => (
  <DialogFooter data-slot="confirm-dialog-footer" {...props} />
);
ConfirmDialogFooter.displayName = "ConfirmDialogFooter";

// ── Buttons ──
export interface ConfirmDialogCancelProps extends ButtonProps {
  /** Set false when `render` gives something other than a <button>. */
  nativeButton?: boolean;
}

/** Closes without confirming. A Button: takes variant (default "outline"), size, shape and render. */
const ConfirmDialogCancel = React.forwardRef<HTMLButtonElement, ConfirmDialogCancelProps>(
  ({ variant = "outline", size, shape, render, disabled, nativeButton, onClick, children = "Cancel", ...props }, forwardedRef) => {
    const { busy, cancelRef } = useConfirmDialog("ConfirmDialogCancel");
    const ref = useBothRefs(cancelRef, forwardedRef);
    return (
      <AlertDialog.Close
        ref={ref}
        data-slot="confirm-dialog-cancel"
        disabled={disabled}
        nativeButton={nativeButton}
        render={<Button variant={variant} size={size} shape={shape} render={render} />}
        {...props}
        // Busy: looks and reads as off but keeps the focus, which a disabled button would lose
        {...(busy ? { "aria-disabled": true, "data-disabled": "" } : { onClick })}
      >
        {children}
      </AlertDialog.Close>
    );
  }
);
ConfirmDialogCancel.displayName = "ConfirmDialogCancel";

/**
 * Runs `onConfirm`. A Button: takes variant, size, shape, render and loadingText. Its own
 * onClick runs first; call event.preventDefault() there to skip confirming.
 */
const ConfirmDialogAction = React.forwardRef<HTMLButtonElement, Omit<ButtonProps, "loading">>(
  ({ variant, onClick, type = "button", ...props }, forwardedRef) => {
    const { tone, busy, confirm, actionRef } = useConfirmDialog("ConfirmDialogAction");
    const ref = useBothRefs(actionRef, forwardedRef);
    return (
      <Button
        ref={ref}
        type={type}
        data-slot="confirm-dialog-action"
        variant={variant ?? (tone === "destructive" ? "destructive" : "default")}
        loading={busy}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) confirm();
        }}
        {...props}
      />
    );
  }
);
ConfirmDialogAction.displayName = "ConfirmDialogAction";

export {
  ConfirmDialog,
  ConfirmDialogTrigger,
  ConfirmDialogContent,
  ConfirmDialogHeader,
  ConfirmDialogIcon,
  ConfirmDialogTitle,
  ConfirmDialogDescription,
  ConfirmDialogFooter,
  ConfirmDialogCancel,
  ConfirmDialogAction,
};
