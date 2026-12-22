"use client";

import * as React from "react";
import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import { cva, type VariantProps } from "class-variance-authority";
import { CircleCheck, CircleX, Info, LoaderCircle, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Toast
 *
 * Put <Toaster /> once near the root of your app, then call toast() from
 * anywhere, also outside React (an event handler, a fetch helper):
 *
 * toast.success("Code created", { description: "AB12-CD34 is active for 30 days" });
 * toast.error("Upload failed", { action: { label: "Retry", onClick: retry } });
 * toast.promise(save(), { loading: "Saving…", success: "Saved", error: "Could not save" });
 *
 * Mobile first: full width at the bottom on phones (swipe down to dismiss), a
 * glass card in the corner from the md breakpoint (768px) up (swipe right or down).
 * It sits above a fixed BottomNavigation by itself. For another bar at the bottom,
 * raise it with --orbit-toast-offset (e.g. 4rem), on :root or in Toaster's className.
 * Hover or focus the stack to fan it out. variant="solid" turns the glass off.
 *
 * For a custom look, render the parts yourself: ToastProvider, ToastViewport,
 * ToastItem (one styled toast) and useToasts().
 *
 * Built on Base UI Toast.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/toast
 */

type ToastType = "default" | "success" | "error" | "warning" | "info" | "loading";

/** The one manager behind toast() and <Toaster />. */
const toastManager = ToastPrimitive.createToastManager();

export interface ToastOptions {
  /** Pass an existing id to replace that toast in place. */
  id?: string;
  description?: React.ReactNode;
  /** ms before it closes by itself; 0 keeps it open. Default 5000 (set on Toaster). */
  timeout?: number;
  /** "high" makes screen readers announce it right away. Default "low". */
  priority?: "low" | "high";
  /**
   * One button in the toast, e.g. Undo or Retry. Pressing it closes the toast, unless
   * onClick calls event.preventDefault() or changes this same toast (by its id).
   */
  action?: { label: React.ReactNode; onClick: (event: React.MouseEvent<HTMLButtonElement>) => void };
  onClose?: () => void;
}

function toAddOptions(title: React.ReactNode, type: ToastType, options: ToastOptions = {}) {
  const { action, ...rest } = options;
  return {
    ...rest,
    title,
    type,
    actionProps: action ? { children: action.label, onClick: action.onClick } : undefined,
  };
}

type PromiseMessage<V> = React.ReactNode | ((value: V) => React.ReactNode);

/** Show a toast. Returns its id, for toast.dismiss(id) or toast.update(id, ...). */
function toast(title: React.ReactNode, options?: ToastOptions) {
  return toastManager.add(toAddOptions(title, "default", options));
}

toast.success = (title: React.ReactNode, options?: ToastOptions) =>
  toastManager.add(toAddOptions(title, "success", options));
toast.error = (title: React.ReactNode, options?: ToastOptions) =>
  toastManager.add({ priority: "high", ...toAddOptions(title, "error", options) });
toast.warning = (title: React.ReactNode, options?: ToastOptions) =>
  toastManager.add(toAddOptions(title, "warning", options));
toast.info = (title: React.ReactNode, options?: ToastOptions) =>
  toastManager.add(toAddOptions(title, "info", options));
/** Close one toast, or all of them with no id. */
toast.dismiss = (id?: string) => toastManager.close(id);
/** Change a toast that is already showing. */
toast.update = (id: string, title: React.ReactNode, options?: ToastOptions & { type?: ToastType }) =>
  toastManager.update(id, toAddOptions(title, options?.type ?? "default", options));
/** A loading toast that turns into success or error when the promise settles. Returns the promise. */
toast.promise = <V,>(
  promise: Promise<V>,
  messages: { loading: React.ReactNode; success: PromiseMessage<V>; error: PromiseMessage<unknown> }
) =>
  toastManager.promise(promise, {
    loading: { title: messages.loading, type: "loading" },
    success: (value: V) => ({
      title: typeof messages.success === "function" ? messages.success(value) : messages.success,
      type: "success",
    }),
    error: (reason: unknown) => ({
      title: typeof messages.error === "function" ? messages.error(reason) : messages.error,
      type: "error",
      priority: "high",
    }),
  });

// ── Parts ──
/** Needed only around custom toast UI that calls useToasts(); <Toaster /> includes it. */
function ToastProvider({
  limit = 3,
  timeout = 5000,
  ...props
}: Omit<ToastPrimitive.Provider.Props, "toastManager">) {
  return <ToastPrimitive.Provider toastManager={toastManager} limit={limit} timeout={timeout} {...props} />;
}

/** The toasts that are showing, plus add/close/update. Use inside ToastProvider. */
const useToasts = ToastPrimitive.useToastManager;

const viewportVariants = cva(
  [
    "fixed z-[100] outline-none inset-x-3 md:inset-x-auto md:w-[22.5rem]",
    // Above the home indicator, or above a fixed BottomNavigation (it sets
    // --orbit-bottom-navigation-height, safe area included), plus the host's own offset.
    "bottom-[calc(max(var(--orbit-safe-bottom,env(safe-area-inset-bottom,0px)),var(--orbit-bottom-navigation-height,0px)_+_0.75rem)_+_var(--orbit-toast-offset,0px))]",
    "md:bottom-[calc(max(1.5rem,var(--orbit-bottom-navigation-height,0px)_+_0.75rem)_+_var(--orbit-toast-offset,0px))]",
  ].join(" "),
  {
    variants: {
      position: {
        "bottom-right": "md:right-6",
        "bottom-center": "md:left-1/2 md:-translate-x-1/2",
      },
    },
    defaultVariants: { position: "bottom-right" },
  }
);

export interface ToastViewportProps
  extends Omit<ToastPrimitive.Viewport.Props, "className">,
    VariantProps<typeof viewportVariants> {
  className?: string;
}

const ToastViewport = React.forwardRef<HTMLDivElement, ToastViewportProps>(
  ({ className, position, ...props }, ref) => (
    <ToastPrimitive.Portal>
      <ToastPrimitive.Viewport
        ref={ref}
        data-slot="toast-viewport"
        className={cn(viewportVariants({ position }), className)}
        {...props}
      />
    </ToastPrimitive.Portal>
  )
);
ToastViewport.displayName = "ToastViewport";

// Stacking follows Base UI's recipe: the newest sits in front, older ones peek
// out above it and fan out when the stack is hovered or focused.
const ROOT_STACK = [
  "[--gap:0.625rem] [--peek:0.625rem] [--scale:calc(max(0,1-(var(--toast-index)*0.06)))] [--shrink:calc(1-var(--scale))]",
  "[--height:var(--toast-frontmost-height,var(--toast-height))]",
  "[--offset-y:calc(var(--toast-offset-y)*-1+calc(var(--toast-index)*var(--gap)*-1)+var(--toast-swipe-movement-y))]",
  "absolute bottom-0 right-0 left-0 z-[calc(1000-var(--toast-index))] w-full origin-bottom select-none",
  "h-[var(--height)] data-[expanded]:h-[var(--toast-height)]",
  "[transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--peek))-(var(--shrink)*var(--height))))_scale(var(--scale))]",
  "data-[expanded]:[transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--offset-y)))]",
  "after:absolute after:left-0 after:top-full after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']",
  "data-[limited]:opacity-0 data-[ending-style]:opacity-0",
  "data-[starting-style]:[transform:translateY(150%)]",
  "[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(150%)]",
  "data-[ending-style]:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
  "data-[ending-style]:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
  "data-[ending-style]:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
  "data-[ending-style]:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
  "[transition:transform_0.5s_var(--orbit-ease-toast,cubic-bezier(0.22,1,0.36,1)),opacity_0.5s,height_0.15s]",
  "motion-reduce:[transition:opacity_0.2s]",
].join(" ");

const toastItemVariants = cva(
  [
    ROOT_STACK,
    "rounded-[calc(var(--orbit-radius)*1.25)] border border-[var(--orbit-border)] text-[var(--orbit-popover-foreground)]",
    "shadow-[0_12px_32px_-12px_color-mix(in_srgb,var(--orbit-shadow,#000)_30%,transparent),inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
  ].join(" "),
  {
    variants: {
      variant: {
        glass:
          "bg-[color-mix(in_srgb,var(--orbit-popover)_calc(var(--orbit-surface-opacity,0.92)*100%),transparent)] backdrop-blur-2xl backdrop-saturate-150",
        solid: "bg-[var(--orbit-popover)]",
      },
    },
    defaultVariants: { variant: "glass" },
  }
);

const ICON_TONE: Record<string, string> = {
  success: "text-[var(--orbit-success,#169a4f)]",
  error: "text-[var(--orbit-destructive)]",
  warning: "text-[var(--orbit-warning,#b76e00)]",
  info: "text-[var(--orbit-info,var(--orbit-primary))]",
  loading: "text-[var(--orbit-muted-foreground)]",
};

function TypeIcon({ type, centered }: { type?: string; centered?: boolean }) {
  const Icon =
    type === "success"
      ? CircleCheck
      : type === "error"
        ? CircleX
        : type === "warning"
          ? TriangleAlert
          : type === "info"
            ? Info
            : type === "loading"
              ? LoaderCircle
              : null;
  if (!Icon) return null;
  return (
    <Icon
      aria-hidden
      data-slot="toast-icon"
      className={cn(
        "size-5 shrink-0",
        // Next to a title and description it lines up with the title; alone it is centred with the row.
        !centered && "mt-0.5",
        ICON_TONE[type ?? ""],
        type === "loading" && "animate-spin motion-reduce:animate-none"
      )}
    />
  );
}

export interface ToastItemProps
  extends Omit<ToastPrimitive.Root.Props, "className" | "children">,
    VariantProps<typeof toastItemVariants> {
  className?: string;
  /** Label of the X button, for screen readers. Default: "Close" */
  closeLabel?: string;
}

/** One toast with icon, title, description, action and close. */
const ToastItem = React.forwardRef<HTMLDivElement, ToastItemProps>(
  ({ className, variant, toast: item, closeLabel = "Close", swipeDirection, ...props }, ref) => {
    // A toast with only a title centres its content against the icon and the close button.
    // With a description, everything stays aligned to the first line.
    const single = item.description == null || item.description === "";
    const { close, update } = useToasts();
    // Runs after the action's own onClick.
    const closeAfterAction = (event: React.MouseEvent<HTMLButtonElement>) => {
      if (event.defaultPrevented) return;
      // Stays open when onClick replaced this toast's content (same id), e.g. with "Restored".
      let replaced = false;
      update(item.id, (now) => {
        replaced = now.updateKey !== item.updateKey || now.actionProps !== item.actionProps;
        return {};
      });
      if (!replaced) close(item.id);
    };
    return (
      <ToastPrimitive.Root
        ref={ref}
        toast={item}
        data-slot="toast"
        swipeDirection={swipeDirection ?? ["down", "right"]}
        className={cn(toastItemVariants({ variant }), className)}
        {...props}
      >
        <ToastPrimitive.Content
          data-slot="toast-content"
          data-single-line={single ? "" : undefined}
          className={cn(
            "flex gap-3 overflow-hidden p-3.5 pr-2.5 transition-opacity duration-200 data-[behind]:opacity-0 data-[expanded]:opacity-100",
            single ? "items-center" : "items-start"
          )}
        >
          <TypeIcon type={item.type} centered={single} />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <ToastPrimitive.Title data-slot="toast-title" className="text-sm font-semibold leading-5" />
            <ToastPrimitive.Description
              data-slot="toast-description"
              className="text-sm leading-5 text-[var(--orbit-muted-foreground)]"
            />
          </div>
          {item.actionProps && (
            <ToastPrimitive.Action
              data-slot="toast-action"
              onClick={closeAfterAction}
              className={cn(
                // 36px to look at, 44px to touch on phones
                "relative after:absolute after:inset-x-0 after:-inset-y-1 after:content-[''] md:after:hidden",
                "inline-flex h-9 shrink-0 items-center rounded-[calc(var(--orbit-radius)*0.8)] px-3 text-sm font-medium cursor-[var(--orbit-cursor,pointer)]",
                "bg-[var(--orbit-foreground)] text-[var(--orbit-background)] outline-none active:scale-[0.97]",
                "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--orbit-background)]"
              )}
            />
          )}
          <ToastPrimitive.Close
            aria-label={closeLabel}
            data-slot="toast-close"
            className={cn(
              "relative after:absolute after:-inset-1 after:content-[''] md:after:hidden",
              "-my-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full outline-none cursor-[var(--orbit-cursor,pointer)]",
              "text-[var(--orbit-muted-foreground)] hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)] hover:text-[var(--orbit-foreground)]",
              "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]"
            )}
          >
            <X className="size-4" aria-hidden />
          </ToastPrimitive.Close>
        </ToastPrimitive.Content>
      </ToastPrimitive.Root>
    );
  }
);
ToastItem.displayName = "ToastItem";

function ToastList({ variant, closeLabel }: Pick<ToastItemProps, "variant" | "closeLabel">) {
  const { toasts } = useToasts();
  return (
    <>
      {toasts.map((item) => (
        <ToastItem key={item.id} toast={item} variant={variant} closeLabel={closeLabel} />
      ))}
    </>
  );
}

export interface ToasterProps
  extends VariantProps<typeof viewportVariants>,
    VariantProps<typeof toastItemVariants> {
  /** How many toasts show at once. Default 3. */
  limit?: number;
  /** Default ms before a toast closes; 0 keeps them open. Default 5000. */
  timeout?: number;
  closeLabel?: string;
  className?: string;
}

/** Renders the toasts. Put it once near the root of your app. */
function Toaster({ limit, timeout, position, variant, closeLabel, className }: ToasterProps) {
  return (
    <ToastProvider limit={limit} timeout={timeout}>
      <ToastViewport position={position} className={className}>
        <ToastList variant={variant} closeLabel={closeLabel} />
      </ToastViewport>
    </ToastProvider>
  );
}

export { toast, toastManager, Toaster, ToastProvider, ToastViewport, ToastItem, useToasts };
