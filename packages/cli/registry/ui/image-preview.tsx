"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { ChevronLeft, ChevronRight, Download, ImageOff, RotateCw, X, ZoomIn, ZoomOut } from "lucide-react";
import Lightbox, { type ControllerRef, type Plugin, type Slide, type SlotStyles } from "yet-another-react-lightbox";
import Inline from "yet-another-react-lightbox/plugins/inline";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import { cn } from "@/lib/utils";
import { Spinner } from "./spinner";

/**
 * glass-orbit ImagePreview
 *
 * Opens one image or a gallery over the whole screen, to look at it up close.
 *
 * <ImagePreview images={[{ src: "/mug.jpg", alt: "Green mug", title: "Stoneware mug" }]}>
 *   <ImagePreviewTrigger index={0} className="size-24 rounded-xl" />
 *   <ImagePreviewContent />
 * </ImagePreview>
 *
 * Mobile first: swipe to the next image, pinch or double tap to zoom, pull down to
 * close. From 768px up there are arrows and a toolbar with zoom, the mouse wheel zooms,
 * and a click beside the image closes. Keys: arrows, + and -, 0, Escape.
 *
 * Without a trigger, open it yourself with `open`, `onOpenChange`, `index` and
 * `onIndexChange`, for example from ImageUpload's onPreview.
 *
 * <ImagePreviewContent> alone draws everything. Give it children to choose the parts:
 *
 * <ImagePreviewContent>
 *   <ImagePreviewHeader><ImagePreviewCounter /><ImagePreviewClose /></ImagePreviewHeader>
 *   <ImagePreviewStage />
 *   <ImagePreviewFooter><ImagePreviewCaption /></ImagePreviewFooter>
 * </ImagePreviewContent>
 *
 * The dialog around it is Base UI (focus, Escape, scroll lock, also inside a Dialog).
 * Swiping and zooming come from yet-another-react-lightbox, installed with this component.
 * Needs the `motion` styles (added by `glass-orbit add image-preview`).
 *
 * @see https://orbit.bintangyoga.dev/docs/components/image-preview
 */

export interface ImagePreviewItem {
  src: string;
  /** What the image shows, for screen readers. */
  alt?: string;
  /** A small version: used in the thumbnails, and blurred while the image loads. */
  thumbnail?: string;
  /** Size of the image in pixels. */
  width?: number;
  height?: number;
  /** Other sizes of the same image. */
  srcSet?: { src: string; width: number; height: number }[];
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** What the download button gets. Default: src */
  downloadUrl?: string;
  /** File name for the download. Browsers ignore it for files on another domain. */
  downloadName?: string;
}

export interface ImagePreviewLabels {
  /** Name of the dialog. */
  dialog: string;
  open: (alt: string | undefined, position: number) => string;
  close: string;
  previous: string;
  next: string;
  zoomIn: string;
  zoomOut: string;
  resetZoom: string;
  download: string;
  loading: string;
  failed: string;
  retry: string;
  thumbnails: string;
  goTo: (position: number, total: number) => string;
}

const DEFAULT_LABELS: ImagePreviewLabels = {
  dialog: "Image preview",
  open: (alt, position) => (alt ? `View ${alt}` : `View image ${position}`),
  close: "Close",
  previous: "Previous image",
  next: "Next image",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  resetZoom: "Reset zoom",
  download: "Download",
  loading: "Loading image",
  failed: "This image didn't load",
  retry: "Try again",
  thumbnails: "Images",
  goTo: (position, total) => `Image ${position} of ${total}`,
};

type WithClassName<P> = Omit<P, "className"> & { className?: string };
type ImageStatus = "loading" | "error";
/** The part of the library's zoom ref that is used here. */
interface ZoomApi {
  zoom: number;
  minZoom: number;
  maxZoom: number;
  disabled: boolean;
  zoomIn: () => void;
  zoomOut: () => void;
  changeZoom: (zoom: number) => void;
}

/** How a pull ends: far enough, or a quick flick down. Distance in px, time in ms. */
export function shouldCloseOnPull(distance: number, time: number, height: number) {
  return distance > Math.min(110, height * 0.2) || (distance > 24 && distance / Math.max(1, time) > 0.5);
}

/** Keeps an index inside the list. */
export function clampIndex(index: number, total: number) {
  return Math.max(0, Math.min(total - 1, Math.trunc(index) || 0));
}

interface ImagePreviewContextValue {
  images: ImagePreviewItem[];
  index: number;
  setIndex: (index: number) => void;
  loop: boolean;
  labels: ImagePreviewLabels;
  close: () => void;
  status: ImageStatus | undefined;
  report: (src: string, status: ImageStatus | null) => void;
  zoom: ZoomApi | null;
  setZoom: React.Dispatch<React.SetStateAction<ZoomApi | null>>;
  controllerRef: React.RefObject<ControllerRef | null>;
  popupRef: React.RefObject<HTMLDivElement | null>;
  backdropRef: React.RefObject<HTMLDivElement | null>;
  stageRef: React.RefObject<HTMLDivElement | null>;
}
const ImagePreviewContext = React.createContext<ImagePreviewContextValue | null>(null);
function useImagePreview() {
  const context = React.useContext(ImagePreviewContext);
  if (!context) throw new Error("ImagePreview parts must be inside <ImagePreview>");
  return context;
}

// ── Root ──
export interface ImagePreviewProps extends Omit<DialogPrimitive.Root.Props, "children" | "modal"> {
  images: ImagePreviewItem[];
  /** Which image shows, from 0. */
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** After the last image comes the first one again. Default: false */
  loop?: boolean;
  /** Words on screen and for screen readers. */
  labels?: Partial<ImagePreviewLabels>;
  children?: React.ReactNode;
}

function ImagePreview({
  images,
  index: indexProp,
  defaultIndex = 0,
  onIndexChange,
  loop = false,
  labels: labelsProp,
  actionsRef: actionsRefProp,
  children,
  ...props
}: ImagePreviewProps) {
  const ownActionsRef = React.useRef<DialogPrimitive.Root.Actions | null>(null);
  const actionsRef = actionsRefProp ?? ownActionsRef;
  const close = React.useCallback(() => actionsRef.current?.close(), [actionsRef]);

  const [ownIndex, setOwnIndex] = React.useState(defaultIndex);
  const index = clampIndex(indexProp ?? ownIndex, images.length);
  const setIndex = (next: number) => {
    if (next === index) return;
    setOwnIndex(next);
    onIndexChange?.(next);
  };

  const [statuses, setStatuses] = React.useState<Record<string, ImageStatus>>({});
  const report = React.useCallback((src: string, status: ImageStatus | null) => {
    setStatuses(({ [src]: _old, ...rest }) => (status ? { ...rest, [src]: status } : rest));
  }, []);
  const [zoom, setZoom] = React.useState<ZoomApi | null>(null);
  const controllerRef = React.useRef<ControllerRef | null>(null);
  const popupRef = React.useRef<HTMLDivElement | null>(null);
  const backdropRef = React.useRef<HTMLDivElement | null>(null);
  const stageRef = React.useRef<HTMLDivElement | null>(null);

  return (
    <ImagePreviewContext.Provider
      value={{
        images,
        index,
        setIndex,
        loop,
        labels: { ...DEFAULT_LABELS, ...labelsProp },
        close,
        status: images[index] && statuses[images[index].src],
        report,
        zoom,
        setZoom,
        controllerRef,
        popupRef,
        backdropRef,
        stageRef,
      }}
    >
      <DialogPrimitive.Root actionsRef={actionsRef} {...props}>
        {children}
      </DialogPrimitive.Root>
    </ImagePreviewContext.Provider>
  );
}
ImagePreview.displayName = "ImagePreview";

// ── Trigger ──
export interface ImagePreviewTriggerProps extends WithClassName<DialogPrimitive.Trigger.Props> {
  /** The image it opens, from 0. */
  index?: number;
}

/** Opens the preview at `index`. Without children it shows that image, cropped to its box. */
const ImagePreviewTrigger = React.forwardRef<HTMLButtonElement, ImagePreviewTriggerProps>(
  ({ index = 0, className, children, onClick, render, ...props }, ref) => {
    const { images, setIndex, labels } = useImagePreview();
    const image = images[index];
    const plain = children == null && render == null;
    return (
      <DialogPrimitive.Trigger
        ref={ref}
        data-slot="image-preview-trigger"
        aria-label={plain ? labels.open(image?.alt, index + 1) : undefined}
        render={render}
        onClick={(event) => {
          setIndex(index);
          onClick?.(event);
        }}
        className={cn(
          plain && [
            "relative block overflow-hidden rounded-[var(--orbit-radius)] bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)]",
            "cursor-[var(--orbit-cursor,zoom-in)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--orbit-background)]",
          ],
          className
        )}
        {...props}
      >
        {plain ? (
          <img src={image?.thumbnail ?? image?.src} alt="" loading="lazy" draggable={false} className="size-full object-cover" />
        ) : (
          children
        )}
      </DialogPrimitive.Trigger>
    );
  }
);
ImagePreviewTrigger.displayName = "ImagePreviewTrigger";

// ── Surfaces ──
// The controls float over any photo, so they are a little more solid than other glass.
const controlSurface = [
  "border border-[var(--orbit-border)] text-[var(--orbit-popover-foreground)]",
  "bg-[color-mix(in_srgb,var(--orbit-popover)_76%,transparent)] backdrop-blur-xl",
  "shadow-[0_4px_16px_-4px_color-mix(in_srgb,var(--orbit-shadow,#000)_22%,transparent)]",
  "[[data-orbit-glass=off]_&]:bg-[var(--orbit-popover)] [[data-orbit-glass=off]_&]:backdrop-blur-none",
].join(" ");

const controlButton = [
  "inline-flex shrink-0 items-center justify-center rounded-full outline-none [&_svg]:size-5 md:[&_svg]:size-[18px]",
  "cursor-[var(--orbit-cursor,pointer)] transition-[background-color,transform,opacity] active:scale-95 [-webkit-tap-highlight-color:transparent]",
  "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
  "disabled:pointer-events-none disabled:text-[color-mix(in_srgb,currentColor_35%,transparent)]",
  "aria-disabled:pointer-events-none aria-disabled:text-[color-mix(in_srgb,currentColor_35%,transparent)]",
].join(" ");

/** A round glass button; inside the toolbar's pill (from md up) it has no surface of its own. */
const roundControl = cn(controlButton, controlSurface, "size-11 hover:bg-[var(--orbit-popover)] md:size-10");
const pillControl = cn(
  roundControl,
  "md:size-8 md:border-transparent md:bg-transparent md:shadow-none md:backdrop-blur-none md:hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_8%,transparent)]",
  "md:[[data-orbit-glass=off]_&]:bg-transparent"
);
const ToolbarContext = React.createContext(false);

/** Gone while someone pulls the image down. */
const chrome = "transition-opacity duration-150 group-data-[pulling]/preview:opacity-0 motion-reduce:transition-none";
/** Gone while the image is zoomed too; `invisible` also takes it out of the tab order. */
const restingChrome = cn(
  chrome,
  "transition-[opacity,visibility] group-data-[zoomed]/preview:invisible group-data-[zoomed]/preview:opacity-0"
);

// ── Pull down to close ──
type Pull = { id: number; x: number; y: number; time: number; distance: number; active: boolean };

function usePullToClose(enabled: boolean, /** The whole element is the grab area, so a mouse may drag it too */ handle = false) {
  const { stageRef, popupRef, backdropRef, zoom, close } = useImagePreview();
  const pull = React.useRef<Pull | null>(null);
  const pointers = React.useRef(new Set<number>());
  if (!enabled) return {};
  const zoomed = (zoom?.zoom ?? 1) > 1;

  const settle = (closing: boolean) => {
    const { distance = 0 } = pull.current ?? {};
    pull.current = null;
    const [stage, backdrop, popup] = [stageRef.current, backdropRef.current, popupRef.current];
    if (!stage || !popup) return;
    if (closing) {
      stage.style.transition = "transform 180ms ease-in, opacity 180ms ease-in";
      stage.style.transform = `translate3d(0, ${distance + popup.offsetHeight * 0.25}px, 0) scale(0.8)`;
      stage.style.opacity = "0";
      if (backdrop) {
        // The closing fade starts from where the pull left it
        backdrop.style.animation = "none";
        backdrop.style.transition = "opacity 180ms ease-in";
        backdrop.style.opacity = "0";
      }
      close();
    } else {
      const spring = "var(--orbit-duration-snap, 240ms) var(--orbit-ease-snap, cubic-bezier(0.32, 0.72, 0, 1))";
      stage.style.transition = `transform ${spring}`;
      stage.style.transform = "none";
      if (backdrop) {
        backdrop.style.transition = "opacity 240ms";
        backdrop.style.opacity = "1";
      }
      delete popup.dataset.pulling;
    }
    // Also puts everything back when the app keeps the preview open
    window.setTimeout(() => {
      if (pull.current) return;
      Object.assign(stage.style, { transition: "", transform: "", opacity: "" });
      if (backdrop) Object.assign(backdrop.style, { animation: "", transition: "", opacity: "" });
      delete popup.dataset.pulling;
    }, 450);
  };

  const onPointerDownCapture = (event: React.PointerEvent) => {
    if (event.button !== 0 || (event.pointerType === "mouse" && !handle)) return;
    pointers.current.add(event.pointerId);
    if (pointers.current.size > 1 || zoomed) {
      // A second finger means a pinch
      if (pull.current?.active) settle(false);
      pull.current = null;
      return;
    }
    if (handle) event.currentTarget.setPointerCapture(event.pointerId);
    pull.current = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp, distance: 0, active: false };
  };

  const onPointerMoveCapture = (event: React.PointerEvent) => {
    const state = pull.current;
    if (!state || state.id !== event.pointerId) return;
    const dx = event.clientX - state.x;
    const dy = event.clientY - state.y;
    if (!state.active) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return;
      if (dy < Math.abs(dx)) {
        // Sideways is a swipe to the next image, which the library handles
        pull.current = null;
        return;
      }
      state.active = true;
      state.y = event.clientY;
      if (popupRef.current) popupRef.current.dataset.pulling = "";
      return;
    }
    event.stopPropagation();
    state.distance = Math.max(0, dy);
    if (stageRef.current) {
      stageRef.current.style.transition = "none";
      stageRef.current.style.transform = `translate3d(0, ${state.distance}px, 0) scale(${Math.max(0.78, 1 - state.distance / 1200)})`;
    }
    if (backdropRef.current) {
      backdropRef.current.style.transition = "none";
      backdropRef.current.style.opacity = `${Math.max(0.35, 1 - state.distance / 500)}`;
    }
  };

  const onPointerEnd = (event: React.PointerEvent) => {
    pointers.current.delete(event.pointerId);
    const state = pull.current;
    if (!state || state.id !== event.pointerId) return;
    if (!state.active) {
      pull.current = null;
      return;
    }
    const height = popupRef.current?.offsetHeight ?? 800;
    settle(event.type !== "pointercancel" && shouldCloseOnPull(state.distance, event.timeStamp - state.time, height));
  };

  return { onPointerDownCapture, onPointerMoveCapture, onPointerUpCapture: onPointerEnd, onPointerCancelCapture: onPointerEnd };
}

// ── Content ──
export interface ImagePreviewContentProps extends WithClassName<DialogPrimitive.Popup.Props> {
  /** Solid surfaces instead of glass when false. */
  glass?: boolean;
  /** Pull the image down to close it on touch screens. Default: true */
  pullToClose?: boolean;
  /** Parts of the default arrangement; they do nothing when you pass children. */
  showHandle?: boolean;
  showCounter?: boolean;
  showThumbnails?: boolean;
  /** Default: false */
  showDownload?: boolean;
  /** How far people can zoom: 4 is 400% of the size it opens at. Default: 4 */
  maxZoom?: number;
}

const ImagePreviewContent = React.forwardRef<HTMLDivElement, ImagePreviewContentProps>(
  (
    {
      className,
      children,
      glass = true,
      pullToClose = true,
      showHandle = true,
      showCounter = true,
      showThumbnails = true,
      showDownload = false,
      maxZoom,
      onKeyDown,
      ...props
    },
    forwardedRef
  ) => {
    const { images, labels, zoom, popupRef, backdropRef, stageRef } = useImagePreview();
    const ref = React.useCallback(
      (node: HTMLDivElement | null) => {
        popupRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef, popupRef]
    );
    const zoomed = (zoom?.zoom ?? 1) > 1;
    const viewport = () => stageRef.current?.querySelector<HTMLElement>(".yarl__container") ?? null;

    // The focused thumbnail goes away while zoomed: move focus to the image, so the keys keep working
    React.useEffect(() => {
      if (!zoomed) return;
      const active = document.activeElement;
      if (active instanceof HTMLElement && active.closest("[data-slot=image-preview-footer]")) {
        stageRef.current?.querySelector<HTMLElement>(".yarl__container")?.focus();
      }
    }, [zoomed, stageRef]);

    /** The library listens on the image only; from any other part the same keys are passed on to it. */
    const passKeysOn = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, select, [contenteditable]")) return;
      const box = viewport();
      if (event.key === "0") zoom?.changeZoom(1);
      else if (event.key === "=") zoom?.zoomIn();
      else if (/^(Arrow(Left|Right|Up|Down)|[+-])$/.test(event.key) && box && !box.contains(target)) {
        event.preventDefault();
        box.dispatchEvent(new KeyboardEvent("keydown", { key: event.key, bubbles: true, cancelable: true }));
      }
    };

    return (
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop
          ref={backdropRef}
          // Base UI leaves a nested dialog's backdrop out, but this one hides what is under it
          forceRender
          data-slot="image-preview-backdrop"
          data-orbit-glass={glass ? undefined : "off"}
          className={cn(
            "orbit-overlay fixed inset-0 z-50 bg-[color-mix(in_srgb,var(--orbit-background)_82%,transparent)] backdrop-blur-xl",
            "data-[orbit-glass=off]:bg-[var(--orbit-background)] data-[orbit-glass=off]:backdrop-blur-none",
            "[[data-orbit-glass=off]_&]:bg-[var(--orbit-background)] [[data-orbit-glass=off]_&]:backdrop-blur-none"
          )}
        />
        <DialogPrimitive.Popup
          ref={ref}
          aria-label={labels.dialog}
          data-slot="image-preview-content"
          data-orbit-glass={glass ? undefined : "off"}
          data-zoomed={zoomed ? "" : undefined}
          initialFocus={() => viewport() ?? true}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            passKeysOn(event);
          }}
          className={cn(
            "orbit-overlay group/preview fixed inset-x-0 top-0 z-50 flex h-[var(--orbit-viewport-height,100dvh)] flex-col overflow-hidden overscroll-none",
            "text-[var(--orbit-foreground)] outline-none",
            className
          )}
          {...props}
        >
          {children ?? (
            <>
              {showHandle && <ImagePreviewHandle pullToClose={pullToClose} />}
              <ImagePreviewHeader>
                {showCounter && <ImagePreviewCounter />}
                <ImagePreviewToolbar>
                  <ImagePreviewZoomControls />
                  {showDownload && (
                    <>
                      <ImagePreviewToolbarSeparator />
                      <ImagePreviewDownload />
                    </>
                  )}
                </ImagePreviewToolbar>
                <ImagePreviewClose />
              </ImagePreviewHeader>
              <ImagePreviewStage pullToClose={pullToClose} maxZoom={maxZoom} />
              <ImagePreviewPrevious />
              <ImagePreviewNext />
              <ImagePreviewFooter>
                <ImagePreviewCaption />
                {showThumbnails && images.length > 1 && <ImagePreviewThumbnails />}
              </ImagePreviewFooter>
              <ImagePreviewZoomReset />
            </>
          )}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    );
  }
);
ImagePreviewContent.displayName = "ImagePreviewContent";

// ── Handle: shows on phones that the image can be pulled down ──
const ImagePreviewHandle = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<"div"> & { pullToClose?: boolean }>(
  ({ className, children, pullToClose = true, ...props }, ref) => {
    const pull = usePullToClose(pullToClose, true);
    return (
      <div
        ref={ref}
        aria-hidden
        data-slot="image-preview-handle"
        {...pull}
        className={cn(
          "relative z-10 -mb-5 flex h-11 shrink-0 touch-none items-start justify-center pt-2 md:hidden",
          "mt-[var(--orbit-safe-top,env(safe-area-inset-top,0px))]",
          "group-data-[zoomed]/preview:invisible",
          className
        )}
        {...props}
      >
        {children ?? <div className="h-1.5 w-12 rounded-full bg-[color-mix(in_srgb,var(--orbit-foreground)_35%,transparent)]" />}
      </div>
    );
  }
);
ImagePreviewHandle.displayName = "ImagePreviewHandle";

// ── Header: counter on the left, buttons on the right ──
const ImagePreviewHeader = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<"div">>(
  ({ className, children, ...props }, ref) => (
    <>
      {/* Keeps the phone's clock readable on top of a zoomed image */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[var(--orbit-safe-top,env(safe-area-inset-top,0px))] bg-[color-mix(in_srgb,var(--orbit-background)_70%,transparent)] opacity-0 transition-opacity group-data-[zoomed]/preview:opacity-100 md:hidden"
      />
      <div
        ref={ref}
        data-slot="image-preview-header"
        className={cn(
          "pointer-events-none relative z-10 flex shrink-0 items-center justify-end gap-2.5 px-4 [&>*]:pointer-events-auto",
          // Under the handle when there is one, otherwise clear of the status bar by itself
          "pt-[calc(var(--orbit-safe-top,env(safe-area-inset-top,0px))+0.75rem)] [[data-slot=image-preview-handle]~&]:pt-0",
          "md:px-5 md:pt-5 md:[[data-slot=image-preview-handle]~&]:pt-5",
          chrome,
          className
        )}
        {...props}
      >
        {children}
      </div>
    </>
  )
);
ImagePreviewHeader.displayName = "ImagePreviewHeader";

/** "2 / 5". Nothing for a single image. */
const ImagePreviewCounter = React.forwardRef<HTMLSpanElement, React.ComponentPropsWithoutRef<"span">>(
  ({ className, children, ...props }, ref) => {
    const { images, index } = useImagePreview();
    if (images.length < 2) return null;
    return (
      <span
        ref={ref}
        data-slot="image-preview-counter"
        className={cn(
          controlSurface,
          "mr-auto inline-flex h-9 items-center rounded-full px-4 text-sm font-semibold tabular-nums md:h-10",
          className
        )}
        {...props}
      >
        {children ?? `${index + 1} / ${images.length}`}
      </span>
    );
  }
);
ImagePreviewCounter.displayName = "ImagePreviewCounter";

/** Round buttons beside each other on phones, one pill from md up. */
const ImagePreviewToolbar = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<"div">>(
  ({ className, children, ...props }, ref) => (
    <ToolbarContext.Provider value={true}>
      <div
        ref={ref}
        data-slot="image-preview-toolbar"
        className={cn(
          "flex items-center gap-2.5 empty:hidden md:h-10 md:gap-1 md:rounded-full md:px-1.5",
          "md:border md:border-[var(--orbit-border)] md:text-[var(--orbit-popover-foreground)]",
          "md:bg-[color-mix(in_srgb,var(--orbit-popover)_76%,transparent)] md:backdrop-blur-xl",
          "md:shadow-[0_4px_16px_-4px_color-mix(in_srgb,var(--orbit-shadow,#000)_22%,transparent)]",
          "md:[[data-orbit-glass=off]_&]:bg-[var(--orbit-popover)] md:[[data-orbit-glass=off]_&]:backdrop-blur-none",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </ToolbarContext.Provider>
  )
);
ImagePreviewToolbar.displayName = "ImagePreviewToolbar";

const ImagePreviewToolbarSeparator = ({ className, ...props }: React.ComponentPropsWithoutRef<"span">) => (
  <span
    aria-hidden
    data-slot="image-preview-toolbar-separator"
    className={cn("mx-1 hidden h-5 w-px bg-[color-mix(in_srgb,var(--orbit-foreground)_16%,transparent)] md:block", className)}
    {...props}
  />
);
ImagePreviewToolbarSeparator.displayName = "ImagePreviewToolbarSeparator";

/** Zoom out, the level (press it to go back to 100%) and zoom in. From md up; phones pinch. */
const ImagePreviewZoomControls = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<"div">>(
  ({ className, ...props }, ref) => {
    const { zoom, status, labels } = useImagePreview();
    const level = zoom?.zoom ?? 1;
    const off = !zoom || zoom.disabled || status != null;
    return (
      <div ref={ref} data-slot="image-preview-zoom" className={cn("hidden items-center gap-1 md:flex", className)} {...props}>
        <button
          type="button"
          aria-label={labels.zoomOut}
          disabled={off || level <= zoom.minZoom}
          onClick={() => zoom?.zoomOut()}
          className={pillControl}
        >
          <ZoomOut aria-hidden />
        </button>
        <button
          type="button"
          disabled={off || level === 1}
          onClick={() => zoom?.changeZoom(1)}
          className="min-w-12 rounded-full text-center text-[13px] font-semibold tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]"
        >
          {Math.round(level * 100)}%<span className="sr-only">, {labels.resetZoom}</span>
        </button>
        <button
          type="button"
          aria-label={labels.zoomIn}
          disabled={off || level >= zoom.maxZoom}
          onClick={() => zoom?.zoomIn()}
          className={pillControl}
        >
          <ZoomIn aria-hidden />
        </button>
      </div>
    );
  }
);
ImagePreviewZoomControls.displayName = "ImagePreviewZoomControls";

/** Downloads the image that shows. A link, so it also works with "save as". */
const ImagePreviewDownload = React.forwardRef<HTMLAnchorElement, React.ComponentPropsWithoutRef<"a">>(
  ({ className, children, ...props }, ref) => {
    const { images, index, status, labels } = useImagePreview();
    const inToolbar = React.useContext(ToolbarContext);
    const image = images[index];
    if (!image) return null;
    const ready = status == null;
    return (
      <a
        ref={ref}
        data-slot="image-preview-download"
        aria-label={labels.download}
        role={ready ? undefined : "link"}
        aria-disabled={ready ? undefined : true}
        href={ready ? (image.downloadUrl ?? image.src) : undefined}
        download={image.downloadName ?? ""}
        // A file on another domain opens instead of downloading: not in place of the app
        target="_blank"
        rel="noopener noreferrer"
        className={cn(inToolbar ? pillControl : roundControl, className)}
        {...props}
      >
        {children ?? <Download aria-hidden />}
      </a>
    );
  }
);
ImagePreviewDownload.displayName = "ImagePreviewDownload";

const ImagePreviewClose = React.forwardRef<HTMLButtonElement, WithClassName<DialogPrimitive.Close.Props>>(
  ({ className, children, ...props }, ref) => {
    const { labels } = useImagePreview();
    return (
      <DialogPrimitive.Close
        ref={ref}
        data-slot="image-preview-close"
        aria-label={labels.close}
        className={cn(roundControl, className)}
        {...props}
      >
        {children ?? <X aria-hidden />}
      </DialogPrimitive.Close>
    );
  }
);
ImagePreviewClose.displayName = "ImagePreviewClose";

// ── Previous and next: arrows from md up. Phones swipe; screen readers still find the buttons ──
function arrow(direction: "previous" | "next") {
  const Icon = direction === "previous" ? ChevronLeft : ChevronRight;
  const Arrow = React.forwardRef<HTMLButtonElement, React.ComponentPropsWithoutRef<"button">>(
    ({ className, children, onClick, ...props }, ref) => {
      const { images, index, loop, labels, controllerRef } = useImagePreview();
      if (images.length < 2) return null;
      const end = !loop && index === (direction === "previous" ? 0 : images.length - 1);
      return (
        <button
          ref={ref}
          type="button"
          data-slot={`image-preview-${direction}`}
          aria-label={labels[direction]}
          // Not `disabled`: that would drop the focus when the last image is reached
          aria-disabled={end || undefined}
          onClick={(event) => {
            onClick?.(event);
            if (end || event.defaultPrevented) return;
            if (direction === "previous") controllerRef.current?.prev();
            else controllerRef.current?.next();
          }}
          className={cn(
            roundControl,
            chrome,
            // Centred with margins: the press effect takes the transform
            "z-10 max-md:sr-only md:absolute md:inset-y-0 md:my-auto md:size-12 md:[&_svg]:size-6",
            direction === "previous" ? "md:left-5" : "md:right-5",
            className
          )}
          {...props}
        >
          {children ?? <Icon aria-hidden />}
        </button>
      );
    }
  );
  Arrow.displayName = direction === "previous" ? "ImagePreviewPrevious" : "ImagePreviewNext";
  return Arrow;
}
const ImagePreviewPrevious = arrow("previous");
const ImagePreviewNext = arrow("next");

// ── Stage: the image itself ──
const SlideContext = React.createContext<{ image: ImagePreviewItem; retry: () => void } | null>(null);

/** While a slide shows this, its image is not there yet; the toolbar goes by it too. */
function SlideStatus({ status }: { status: ImageStatus }) {
  const { labels, report } = useImagePreview();
  const slide = React.useContext(SlideContext);
  const src = slide?.image.src;
  React.useEffect(() => {
    if (!src) return;
    report(src, status);
    return () => report(src, null);
  }, [src, status, report]);
  const { thumbnail, width, height } = slide?.image ?? {};
  // The blurred thumbnail is cut to the shape of the image; without a size, the thumbnail tells it
  const [thumbnailRatio, setThumbnailRatio] = React.useState<number>();
  const ratio = width && height ? width / height : thumbnailRatio;
  if (!slide) return null;

  if (status === "error") {
    return (
      <div
        role="alert"
        data-slot="image-preview-error"
        className="absolute inset-0 m-auto flex h-72 max-h-full w-[calc(100%-2rem)] max-w-xl flex-col items-center justify-center gap-3 rounded-2xl bg-[color-mix(in_srgb,var(--orbit-foreground)_5%,transparent)] p-4 text-center"
      >
        <ImageOff aria-hidden className="size-9 text-[var(--orbit-muted-foreground)]" strokeWidth={1.6} />
        <p className="text-[15px] font-semibold">{labels.failed}</p>
        <button
          type="button"
          onClick={slide.retry}
          className={cn(controlButton, controlSurface, "mt-1 h-11 gap-2 px-5 text-sm font-semibold md:h-10 [&_svg]:!size-4")}
        >
          <RotateCw aria-hidden />
          {labels.retry}
        </button>
      </div>
    );
  }
  return (
    <div
      data-slot="image-preview-loading"
      className="absolute inset-0 flex items-center justify-center [container-type:size]"
    >
      {thumbnail && (
        <img
          src={thumbnail}
          alt=""
          draggable={false}
          onLoad={({ currentTarget: { naturalWidth, naturalHeight } }) =>
            setThumbnailRatio(naturalWidth / Math.max(1, naturalHeight))
          }
          style={{ aspectRatio: ratio, width: ratio && `min(100cqw, ${ratio * 100}cqh)`, maxWidth: width, opacity: ratio ? 0.8 : 0 }}
          className="absolute inset-0 m-auto object-cover blur-xl [clip-path:inset(0)] md:[clip-path:inset(0_round_calc(var(--orbit-radius)*1.5))]"
        />
      )}
      <span className={cn(controlSurface, "relative inline-flex size-14 items-center justify-center rounded-full")}>
        <Spinner label={labels.loading} hideLabel tone="current" delay={300} />
      </span>
    </div>
  );
}

export interface ImagePreviewStageProps extends React.ComponentPropsWithoutRef<"div"> {
  pullToClose?: boolean;
  /** A click beside the image closes the preview, with a mouse. Default: true */
  closeOnBackdropClick?: boolean;
  /** How far people can zoom: 4 is 400% of the size it opens at. Default: 4 */
  maxZoom?: number;
}

/** The toolbar here is ImagePreviewToolbar, so the library's own one goes. */
const NoToolbar: Plugin = ({ remove }) => remove("toolbar");
const PLUGINS = [Inline, Zoom, NoToolbar];
const nothing = () => null;

/** Not the library's black box, and a zoomed image may fill the screen. */
const STYLES: SlotStyles = {
  // Inline always asks for pan-y, which gives a pull down to the browser: this takes it back
  container: { overflow: "visible", backgroundColor: "transparent", "--yarl__controller_touch_action": "none" },
  slide: { overflow: "visible" },
};
/** Steps of 1.6 (160%, 256%, 400%); with these stops a double tap goes to about 250% of a limit of 4. */
const ZOOM = { zoomInMultiplier: 1.6, doubleClickMaxStops: 1.5, scrollToZoom: true };
const slideImage = [
  "md:rounded-[calc(var(--orbit-radius)*1.5)] md:shadow-[0_16px_48px_-16px_color-mix(in_srgb,var(--orbit-shadow,#000)_35%,transparent)]",
  "group-data-[pulling]/preview:rounded-2xl group-data-[zoomed]/preview:!rounded-none",
].join(" ");

const ImagePreviewStage = React.forwardRef<HTMLDivElement, ImagePreviewStageProps>(
  ({ className, pullToClose = true, closeOnBackdropClick = true, maxZoom = 4, onClick, ...props }, forwardedRef) => {
    const { images, index, setIndex, loop, labels, zoom, setZoom, controllerRef, stageRef, close } = useImagePreview();
    const ref = React.useCallback(
      (node: HTMLDivElement | null) => {
        stageRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef, stageRef]
    );
    const pull = usePullToClose(pullToClose);
    const tap = React.useRef<{ time: number; x: number; y: number } | null>(null);
    const down = React.useRef<{ mouse: boolean; x: number; y: number } | null>(null);
    const [attempts, setAttempts] = React.useState<Record<string, number>>({});

    // A new `slides` array stops the library's animation, so an `images` written inline
    // (new on every render) only counts as new when something in it changed.
    const key = JSON.stringify(images.map(({ src, alt, width, height, srcSet }) => ({ src, alt, width, height, srcSet })));
    const slides = React.useMemo(() => JSON.parse(key) as Slide[], [key]);

    // The library counts its limit in the image's own pixels, so its answer to a known limit
    // tells how many of those fit in one on the screen
    const src = images[index]?.src ?? "";
    const [pixels, setPixels] = React.useState<Record<string, number>>({});
    const pixelRatio = pixels[src] ? maxZoom / pixels[src] : 1000;
    const zoomRef = React.useCallback(
      (api: ZoomApi | null) => {
        setZoom(api);
        if (!api || api.disabled) return;
        const found = api.maxZoom > 1 ? api.maxZoom / pixelRatio : 0;
        setPixels((old) => (Math.abs((old[src] ?? 0) - found) <= found * 0.01 ? old : { ...old, [src]: found }));
      },
      [setZoom, pixelRatio, src]
    );

    /** A double tap or click on a zoomed image goes back; the library only zooms further in. */
    const zoomBack = (event: React.PointerEvent) => {
      const last = tap.current;
      tap.current = { time: event.timeStamp, x: event.clientX, y: event.clientY };
      if (!zoom || zoom.zoom <= 1 || !last || !event.isPrimary || event.button !== 0) return;
      const near = Math.hypot(event.clientX - last.x, event.clientY - last.y) < 24;
      if (!near || event.timeStamp - last.time > 300) return;
      tap.current = null;
      event.stopPropagation();
      zoom.changeZoom(1);
    };

    return (
      <div
        ref={ref}
        data-slot="image-preview-stage"
        {...props}
        {...pull}
        onPointerDownCapture={(event) => {
          pull.onPointerDownCapture?.(event);
          zoomBack(event);
        }}
        onPointerDown={(event) => {
          down.current = { mouse: event.pointerType === "mouse", x: event.clientX, y: event.clientY };
          props.onPointerDown?.(event);
        }}
        onClick={(event) => {
          onClick?.(event);
          const start = down.current;
          const beside = (event.target as HTMLElement).matches(".yarl__slide, .yarl__slide_wrapper, .yarl__container");
          const still = start && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 6;
          if (closeOnBackdropClick && start?.mouse && still && beside && (zoom?.zoom ?? 1) <= 1) close();
        }}
        className={cn(
          "relative my-3 min-h-0 flex-1 md:mx-24 md:my-5",
          "group-data-[zoomed]/preview:cursor-grab group-data-[zoomed]/preview:active:cursor-grabbing",
          // The box of the loading and error states covers the slide instead of sitting in its middle
          "[&_[class*=placeholder]]:inset-0 [&_[class*=placeholder]]:leading-normal [&_[class*=placeholder]]:[transform:none]",
          className
        )}
      >
        <Lightbox
          open
          plugins={PLUGINS}
          slides={slides}
          index={index}
          inline={{ className: "h-full w-full" }}
          carousel={{ finite: !loop || images.length < 2, padding: 0, spacing: "30%", preload: 1, imageProps: { className: slideImage } }}
          styles={STYLES}
          controller={{ ref: controllerRef, closeOnEscape: false }}
          animation={{ fade: 200, swipe: 320, navigation: 280, zoom: 260 }}
          zoom={{ ref: zoomRef, maxZoomPixelRatio: pixelRatio, ...ZOOM }}
          on={{ view: ({ index: next }) => setIndex(next) }}
          labels={{ "Photo gallery": labels.thumbnails, "{index} of {total}": labels.goTo(index + 1, images.length) }}
          render={{
            buttonPrev: nothing,
            buttonNext: nothing,
            iconLoading: () => <SlideStatus status="loading" />,
            iconError: () => <SlideStatus status="error" />,
            slideContainer: ({ slide, children }) => {
              const src = "src" in slide ? slide.src : "";
              const image = images.find((item) => item.src === src) ?? { src };
              const retry = () => setAttempts((old) => ({ ...old, [src]: (old[src] ?? 0) + 1 }));
              return (
                <SlideContext.Provider key={attempts[src] ?? 0} value={{ image, retry }}>
                  {children}
                </SlideContext.Provider>
              );
            },
          }}
        />
      </div>
    );
  }
);
ImagePreviewStage.displayName = "ImagePreviewStage";

// ── Footer ──
const ImagePreviewFooter = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<"div">>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="image-preview-footer"
      className={cn(
        "relative z-10 flex shrink-0 flex-col gap-4 pb-[max(1.5rem,calc(var(--orbit-safe-bottom,env(safe-area-inset-bottom,0px))+0.75rem))]",
        "md:items-center md:pb-4",
        restingChrome,
        className
      )}
      {...props}
    />
  )
);
ImagePreviewFooter.displayName = "ImagePreviewFooter";

/** Title and description of the image that shows. */
const ImagePreviewCaption = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<"div">>(
  ({ className, children, ...props }, ref) => {
    const { images, index } = useImagePreview();
    // When only some images have one, its room stays, so the image does not jump
    if (children == null && !images.some((image) => image.title != null || image.description != null)) return null;
    const image = images[index];
    const twoLines = images.some((item) => item.title != null && item.description != null);
    return (
      <div
        ref={ref}
        data-slot="image-preview-caption"
        className={cn("w-full px-5 md:max-w-2xl md:text-center", twoLines ? "min-h-11" : "min-h-6", className)}
        {...props}
      >
        {children ?? (
          <>
            {image?.title != null && <p className="line-clamp-2 text-base font-semibold leading-6">{image.title}</p>}
            {image?.description != null && (
              <p className="line-clamp-3 text-sm leading-5 text-[var(--orbit-muted-foreground)]">{image.description}</p>
            )}
          </>
        )}
      </div>
    );
  }
);
ImagePreviewCaption.displayName = "ImagePreviewCaption";

/** A row of small images; it scrolls sideways when they do not fit. */
const ImagePreviewThumbnails = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<"div">>(
  ({ className, ...props }, ref) => {
    const { images, index, setIndex, labels, controllerRef } = useImagePreview();
    const rowRef = React.useRef<HTMLDivElement | null>(null);

    // Keep the current one in the middle of the row
    React.useEffect(() => {
      const row = rowRef.current;
      const current = row?.children[index] as HTMLElement | undefined;
      if (!row || !current) return;
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const left = current.offsetLeft - (row.clientWidth - current.offsetWidth) / 2;
      row.scrollTo?.({ left, behavior: calm ? "auto" : "smooth" });
    }, [index]);

    const go = (next: number) => {
      // The neighbour slides in; one further away shows at once
      if (next === index + 1) controllerRef.current?.next();
      else if (next === index - 1) controllerRef.current?.prev();
      else setIndex(next);
    };

    return (
      <div
        ref={ref}
        role="group"
        aria-label={labels.thumbnails}
        data-slot="image-preview-thumbnails"
        className={cn(
          "max-w-full md:rounded-2xl md:border md:border-[var(--orbit-border)]",
          "md:bg-[color-mix(in_srgb,var(--orbit-popover)_76%,transparent)] md:backdrop-blur-xl",
          "md:[[data-orbit-glass=off]_&]:bg-[var(--orbit-popover)] md:[[data-orbit-glass=off]_&]:backdrop-blur-none",
          className
        )}
        {...props}
      >
        <div
          ref={rowRef}
          className="relative flex touch-pan-x gap-2 overflow-x-auto overscroll-x-contain px-5 py-1 [scrollbar-width:none] md:max-w-[min(40rem,calc(100vw-8rem))] md:p-2 [&::-webkit-scrollbar]:hidden"
        >
          {images.map((image, position) => (
            <button
              key={`${position}-${image.src}`}
              type="button"
              aria-label={[labels.goTo(position + 1, images.length), image.alt].filter(Boolean).join(": ")}
              aria-current={position === index ? "true" : undefined}
              onClick={() => go(position)}
              className={cn(
                "size-[52px] shrink-0 overflow-hidden rounded-[10px] bg-[color-mix(in_srgb,var(--orbit-foreground)_8%,transparent)] outline-none transition-opacity md:size-12 md:rounded-lg",
                "cursor-[var(--orbit-cursor,pointer)] ring-offset-2 ring-offset-[var(--orbit-background)] focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
                position === index
                  ? "shadow-[0_0_0_2px_var(--orbit-background),0_0_0_4px_var(--orbit-primary)]"
                  : "opacity-60 hover:opacity-100"
              )}
            >
              <img
                src={image.thumbnail ?? image.src}
                alt=""
                loading="lazy"
                draggable={false}
                // An empty tile instead of the browser's broken image icon
                onError={(event) => (event.currentTarget.style.visibility = "hidden")}
                onLoad={(event) => (event.currentTarget.style.visibility = "")}
                className="size-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>
    );
  }
);
ImagePreviewThumbnails.displayName = "ImagePreviewThumbnails";

/** On phones, while zoomed: shows how far, and a tap goes back. */
const ImagePreviewZoomReset = React.forwardRef<HTMLButtonElement, React.ComponentPropsWithoutRef<"button">>(
  ({ className, children, onClick, ...props }, ref) => {
    const { zoom, labels } = useImagePreview();
    if (!zoom || zoom.zoom <= 1) return null;
    return (
      <button
        ref={ref}
        type="button"
        data-slot="image-preview-zoom-reset"
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) zoom.changeZoom(1);
        }}
        className={cn(
          controlButton,
          controlSurface,
          "absolute bottom-[max(2.5rem,calc(var(--orbit-safe-bottom,env(safe-area-inset-bottom,0px))+1rem))] z-10 h-11 gap-2 px-4 text-sm font-semibold tabular-nums inset-x-0 mx-auto w-fit md:hidden",
          className
        )}
        {...props}
      >
        {children ?? (
          <>
            {Math.round(zoom.zoom * 10) / 10}x<span className="sr-only">, {labels.resetZoom}</span>
            <ZoomOut aria-hidden />
          </>
        )}
      </button>
    );
  }
);
ImagePreviewZoomReset.displayName = "ImagePreviewZoomReset";

export {
  ImagePreview,
  ImagePreviewTrigger,
  ImagePreviewContent,
  ImagePreviewHandle,
  ImagePreviewHeader,
  ImagePreviewCounter,
  ImagePreviewToolbar,
  ImagePreviewToolbarSeparator,
  ImagePreviewZoomControls,
  ImagePreviewDownload,
  ImagePreviewClose,
  ImagePreviewPrevious,
  ImagePreviewNext,
  ImagePreviewStage,
  ImagePreviewFooter,
  ImagePreviewCaption,
  ImagePreviewThumbnails,
  ImagePreviewZoomReset,
};
