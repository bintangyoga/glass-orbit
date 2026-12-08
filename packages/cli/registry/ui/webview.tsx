"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit web view helpers
 *
 * For apps shown inside a native web view (iOS WKWebView, Android WebView,
 * Capacitor, React Native, Flutter), an in-app browser (Instagram, TikTok,
 * LINE...) or an installed PWA. Mount <WebViewSetup /> once near the root:
 * it keeps these on <html>, and Dialog and DropdownMenu read them.
 *
 *   --orbit-safe-top/right/bottom/left  notch, status bar and home indicator
 *   --orbit-viewport-height             visible height, minus the keyboard
 *   --orbit-keyboard-inset              how much of the bottom the keyboard covers
 *   data-orbit-webview="ios|android|other"   only inside a web view
 *   data-orbit-standalone               only in an installed PWA
 *   data-orbit-keyboard="open"          while the on-screen keyboard is up
 *
 * Needs the `webview` styles (added by `glass-orbit add webview`) and
 * viewport-fit=cover in the viewport meta tag, or the safe area reads as 0.
 *
 * <WebViewSetup />
 * <StatusBarSpacer />          (or <SafeArea position="top" | "bottom" />)
 *
 * @see https://orbitdesign.vercel.app/docs/web-view
 */

const isBrowser = typeof window !== "undefined";

// ─────────────────────────────────────────────────────────────
// Detection
// ─────────────────────────────────────────────────────────────

export type WebViewPlatform = "ios" | "android" | "other";
/** browser: Safari, Chrome and co. standalone: installed PWA. webview: a native app's web view. in-app-browser: a social app's built-in browser. */
export type WebViewKind = "browser" | "standalone" | "webview" | "in-app-browser";
export type WebViewBridge = "capacitor" | "react-native" | "flutter" | "cordova" | "telegram";

export interface WebViewInfo {
  platform: WebViewPlatform;
  kind: WebViewKind;
  /** True for a native web view or an in-app browser (not a normal browser, not a PWA) */
  isWebView: boolean;
  /** True when opened from the home screen as an installed web app */
  isStandalone: boolean;
  /** The app hosting an in-app browser, when the user agent names it */
  app?: string;
  /** A native bridge found on window */
  bridge?: WebViewBridge;
}

const IN_APP_BROWSERS: [RegExp, string][] = [
  [/Instagram/i, "instagram"],
  [/FBAN|FBAV|FB_IAB|FBIOS|FB4A/, "facebook"],
  [/musical_ly|BytedanceWebview|TikTok|trill_/i, "tiktok"],
  [/\bLine\//, "line"],
  [/MicroMessenger/i, "wechat"],
  [/LinkedInApp/i, "linkedin"],
  [/Snapchat/i, "snapchat"],
  [/Pinterest/i, "pinterest"],
  [/Twitter/i, "twitter"],
  [/Telegram/i, "telegram"],
  [/\bGSA\//, "google"],
];

type BridgeWindow = {
  Capacitor?: { isNativePlatform?: () => boolean };
  ReactNativeWebView?: unknown;
  flutter_inappwebview?: unknown;
  cordova?: unknown;
  Telegram?: { WebApp?: { initData?: string } };
};

function detectBridge(win: BridgeWindow): WebViewBridge | undefined {
  if (win.Capacitor?.isNativePlatform?.()) return "capacitor";
  if (win.ReactNativeWebView) return "react-native";
  if (win.flutter_inappwebview) return "flutter";
  if (win.cordova) return "cordova";
  if (win.Telegram?.WebApp?.initData) return "telegram";
  return undefined;
}

/**
 * Works out where the page runs from the user agent (and, in the browser,
 * from native bridges on window and the display mode). Pass a user agent to
 * test a string; the window checks are skipped then.
 */
export function detectWebView(userAgent?: string): WebViewInfo {
  const useGlobals = userAgent === undefined && isBrowser;
  const ua = userAgent ?? (isBrowser ? navigator.userAgent : "");

  // iPadOS reports a Mac user agent; touch support gives it away.
  const iPadOS = useGlobals && /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  const platform: WebViewPlatform =
    /iPhone|iPad|iPod/.test(ua) || iPadOS ? "ios" : /Android/.test(ua) ? "android" : "other";

  const bridge = useGlobals ? detectBridge(window as unknown as BridgeWindow) : undefined;
  const app = IN_APP_BROWSERS.find(([pattern]) => pattern.test(ua))?.[1];

  const isStandalone =
    useGlobals &&
    (window.matchMedia?.("(display-mode: standalone)").matches ||
      window.matchMedia?.("(display-mode: fullscreen)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true);

  // WKWebView leaves "Safari/" out of its user agent; Safari, Chrome and Firefox on iOS keep it.
  const iosWebView = platform === "ios" && /AppleWebKit/.test(ua) && !/Safari\//.test(ua);
  // Android WebView adds "; wv)", older ones show "Version/x.y" next to Chrome.
  const androidWebView =
    platform === "android" &&
    (/; wv\)/.test(ua) || (/Version\/[\d.]+/.test(ua) && /Chrome\//.test(ua) && !/SamsungBrowser/.test(ua)));

  let kind: WebViewKind = "browser";
  if (app) kind = "in-app-browser";
  else if (bridge || iosWebView || androidWebView) kind = "webview";
  else if (isStandalone) kind = "standalone";

  return {
    platform,
    kind,
    isWebView: kind === "webview" || kind === "in-app-browser",
    isStandalone: kind === "standalone",
    app,
    bridge,
  };
}

/** Where the page runs. Null on the server and during the first render, so hydration matches. */
export function useWebView(): WebViewInfo | null {
  const [info, setInfo] = React.useState<WebViewInfo | null>(null);
  React.useEffect(() => setInfo(detectWebView()), []);
  return info;
}

// ─────────────────────────────────────────────────────────────
// Safe area (notch, status bar, home indicator)
// ─────────────────────────────────────────────────────────────

export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

const SIDES = ["top", "right", "bottom", "left"] as const;
const ZERO: Insets = { top: 0, right: 0, bottom: 0, left: 0 };
const SAFE_AREA_EVENT = "orbit:safe-area";

/**
 * Sets the safe area from native code, in CSS pixels. For Android web views
 * that report env(safe-area-inset-*) as 0 even when the app draws edge to
 * edge. Pass null to go back to the browser's own values.
 *
 *   window.orbitSetSafeArea = setSafeAreaInsets;
 *   // Android: webView.evaluateJavascript("orbitSetSafeArea({top: 32, bottom: 24})", null)
 */
export function setSafeAreaInsets(insets: Partial<Insets> | null) {
  if (!isBrowser) return;
  const style = document.documentElement.style;
  for (const side of SIDES) {
    const value = insets?.[side];
    if (typeof value === "number") style.setProperty(`--orbit-native-safe-${side}`, `${value}px`);
    else style.removeProperty(`--orbit-native-safe-${side}`);
  }
  window.dispatchEvent(new Event(SAFE_AREA_EVENT));
}

function readSafeArea(): Insets {
  const probe = document.createElement("div");
  probe.style.cssText =
    "position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none;" +
    SIDES.map(
      (side) =>
        `padding-${side}:var(--orbit-safe-${side},var(--orbit-native-safe-${side},env(safe-area-inset-${side},0px)));`
    ).join("");
  document.body.appendChild(probe);
  const computed = getComputedStyle(probe);
  const insets = {
    top: parseFloat(computed.paddingTop) || 0,
    right: parseFloat(computed.paddingRight) || 0,
    bottom: parseFloat(computed.paddingBottom) || 0,
    left: parseFloat(computed.paddingLeft) || 0,
  };
  probe.remove();
  return insets;
}

/** The safe area insets in pixels. Updates on rotation and when native code sets them. All 0 on the server. */
export function useSafeArea(): Insets {
  const [insets, setInsets] = React.useState<Insets>(ZERO);

  React.useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const next = readSafeArea();
        setInsets((prev) => (SIDES.every((side) => prev[side] === next[side]) ? prev : next));
      });
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);
    window.addEventListener(SAFE_AREA_EVENT, update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
      window.removeEventListener(SAFE_AREA_EVENT, update);
    };
  }, []);

  return insets;
}

// ─────────────────────────────────────────────────────────────
// Viewport height and on-screen keyboard
// ─────────────────────────────────────────────────────────────

export interface ViewportState {
  /** Visible width in pixels */
  width: number;
  /** Visible height in pixels, without the keyboard */
  height: number;
  /** Pixels of the layout the keyboard covers (iOS and Chrome; 0 where the web view resizes instead) */
  keyboardInset: number;
  /** True while the on-screen keyboard is up */
  keyboardOpen: boolean;
}

const SERVER_VIEWPORT: ViewportState = { width: 0, height: 0, keyboardInset: 0, keyboardOpen: false };
const KEYBOARD_MIN = 120;

function isEditable(element: Element | null): boolean {
  if (!element) return false;
  if (element instanceof HTMLTextAreaElement) return !element.readOnly;
  if (element instanceof HTMLInputElement) {
    return !element.readOnly && !/^(button|checkbox|color|file|hidden|image|radio|range|reset|submit)$/.test(element.type);
  }
  return (element as HTMLElement).isContentEditable === true;
}

// One shared listener for every hook and <WebViewSetup />.
const viewportStore = (() => {
  let snapshot: ViewportState = SERVER_VIEWPORT;
  const listeners = new Set<() => void>();
  // Tallest layout height seen per orientation, to notice web views that shrink for the keyboard.
  const tallest: Record<string, number> = {};
  let timers: number[] = [];

  const read = (): ViewportState => {
    const vv = window.visualViewport;
    const layoutHeight = window.innerHeight;
    const zoomed = !!vv && vv.scale > 1.05;
    const height = vv && !zoomed ? vv.height : layoutHeight;
    const width = vv && !zoomed ? vv.width : window.innerWidth;
    const keyboardInset =
      vv && !zoomed ? Math.max(0, Math.round(layoutHeight - vv.height - vv.offsetTop)) : 0;

    const orientation = window.innerWidth > window.innerHeight ? "landscape" : "portrait";
    const focused = isEditable(document.activeElement);
    if (!focused) tallest[orientation] = Math.max(tallest[orientation] ?? 0, layoutHeight);
    const shrunk = (tallest[orientation] ?? layoutHeight) - layoutHeight;

    return {
      width: Math.round(width),
      height: Math.round(height),
      keyboardInset: keyboardInset >= KEYBOARD_MIN ? keyboardInset : 0,
      keyboardOpen: focused && (keyboardInset >= KEYBOARD_MIN || shrunk >= KEYBOARD_MIN),
    };
  };

  // Keeps the same object while nothing changed, as useSyncExternalStore needs.
  const sync = (): boolean => {
    const next = read();
    const changed =
      next.width !== snapshot.width ||
      next.height !== snapshot.height ||
      next.keyboardInset !== snapshot.keyboardInset ||
      next.keyboardOpen !== snapshot.keyboardOpen;
    if (changed) snapshot = next;
    return changed;
  };

  const update = () => {
    if (sync()) listeners.forEach((listener) => listener());
  };

  // The keyboard animates in, so look again a few times after focus moves.
  const settle = () => {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [50, 300, 600].map((ms) => window.setTimeout(update, ms));
  };

  const subscribe = (listener: () => void) => {
    if (listeners.size === 0) {
      sync();
      window.visualViewport?.addEventListener("resize", update);
      window.visualViewport?.addEventListener("scroll", update);
      window.addEventListener("resize", update);
      window.addEventListener("orientationchange", settle);
      document.addEventListener("focusin", settle);
      document.addEventListener("focusout", settle);
    }
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) {
        window.visualViewport?.removeEventListener("resize", update);
        window.visualViewport?.removeEventListener("scroll", update);
        window.removeEventListener("resize", update);
        window.removeEventListener("orientationchange", settle);
        document.removeEventListener("focusin", settle);
        document.removeEventListener("focusout", settle);
        timers.forEach((id) => window.clearTimeout(id));
      }
    };
  };

  return {
    subscribe,
    getSnapshot: () => {
      if (listeners.size === 0) sync();
      return snapshot;
    },
    getServerSnapshot: () => SERVER_VIEWPORT,
  };
})();

/** Visible size and keyboard state, kept up to date. Zeros on the server. */
export function useViewport(): ViewportState {
  return React.useSyncExternalStore(
    viewportStore.subscribe,
    viewportStore.getSnapshot,
    viewportStore.getServerSnapshot
  );
}

/** True while the on-screen keyboard is up. */
export function useKeyboardOpen(): boolean {
  return useViewport().keyboardOpen;
}

// ─────────────────────────────────────────────────────────────
// Setup: CSS variables and data attributes on <html>
// ─────────────────────────────────────────────────────────────

export interface WebViewSetupProps {
  /** Keep the focused field in view when the keyboard opens, also inside a scrolling sheet. Default: true */
  keepFocusedInView?: boolean;
  /** Mark <html> with data-orbit-webview and data-orbit-standalone. Default: true */
  markDocument?: boolean;
}

/** Renders nothing. Mount it once near the root of the app. */
export function WebViewSetup({ keepFocusedInView = true, markDocument = true }: WebViewSetupProps) {
  const viewport = useViewport();

  React.useEffect(() => {
    if (!markDocument) return;
    const info = detectWebView();
    const root = document.documentElement;
    if (info.isWebView) root.dataset.orbitWebview = info.platform;
    if (info.isStandalone) root.dataset.orbitStandalone = "";
    return () => {
      delete root.dataset.orbitWebview;
      delete root.dataset.orbitStandalone;
    };
  }, [markDocument]);

  React.useEffect(() => {
    const root = document.documentElement;
    if (viewport.height) root.style.setProperty("--orbit-viewport-height", `${viewport.height}px`);
    root.style.setProperty("--orbit-keyboard-inset", `${viewport.keyboardInset}px`);
    if (viewport.keyboardOpen) root.dataset.orbitKeyboard = "open";
    else delete root.dataset.orbitKeyboard;
  }, [viewport.height, viewport.keyboardInset, viewport.keyboardOpen]);

  React.useEffect(
    () => () => {
      const root = document.documentElement;
      root.style.removeProperty("--orbit-viewport-height");
      root.style.removeProperty("--orbit-keyboard-inset");
      delete root.dataset.orbitKeyboard;
    },
    []
  );

  React.useEffect(() => {
    if (!keepFocusedInView || !viewport.keyboardOpen) return;
    const element = document.activeElement;
    if (!isEditable(element)) return;
    // Wait a frame so a sheet that moved above the keyboard has its new size.
    const frame = requestAnimationFrame(() =>
      (element as HTMLElement).scrollIntoView({ block: "nearest", behavior: "smooth" })
    );
    return () => cancelAnimationFrame(frame);
  }, [keepFocusedInView, viewport.keyboardOpen, viewport.height]);

  return null;
}

// ─────────────────────────────────────────────────────────────
// Status bar
// ─────────────────────────────────────────────────────────────

export interface SafeAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  /** top: the status bar and notch. bottom: the home indicator. */
  position: "top" | "bottom";
  /** glass: blurred like the navbar. solid: the background color. transparent: space only. Default: transparent */
  variant?: "glass" | "solid" | "transparent";
  /** Stick to its edge while the page scrolls. Default: false */
  sticky?: boolean;
}

const SAFE_AREA_HEIGHT = {
  top: "var(--orbit-safe-top, env(safe-area-inset-top, 0px))",
  bottom: "var(--orbit-safe-bottom, env(safe-area-inset-bottom, 0px))",
};

/**
 * A block as tall as the top or bottom safe area, 0px where there is none.
 * Put it above a header or below a tab bar so content clears the notch and
 * home indicator.
 */
export const SafeArea = React.forwardRef<HTMLDivElement, SafeAreaProps>(
  ({ className, position, variant = "transparent", sticky = false, style, ...props }, ref) => (
    <div
      ref={ref}
      aria-hidden
      data-slot="safe-area"
      data-position={position}
      className={cn(
        "block w-full shrink-0",
        sticky && "sticky z-50",
        sticky && (position === "top" ? "top-0" : "bottom-0"),
        variant === "glass" &&
          "bg-[color-mix(in_srgb,var(--orbit-background)_75%,transparent)] backdrop-blur-xl backdrop-saturate-150",
        variant === "solid" && "bg-[var(--orbit-background)]",
        className
      )}
      style={{ height: SAFE_AREA_HEIGHT[position], ...style }}
      {...props}
    />
  )
);
SafeArea.displayName = "SafeArea";

export type StatusBarSpacerProps = Omit<SafeAreaProps, "position">;

/**
 * Fills the status bar area so content does not scroll under the clock and
 * battery: a top SafeArea, glass and sticky by default.
 */
export const StatusBarSpacer = React.forwardRef<HTMLDivElement, StatusBarSpacerProps>(
  ({ variant = "glass", sticky = true, ...props }, ref) => (
    <SafeArea ref={ref} position="top" variant={variant} sticky={sticky} data-slot="status-bar" {...props} />
  )
);
StatusBarSpacer.displayName = "StatusBarSpacer";

/**
 * Sets the browser's theme color (the status bar in Android Chrome, PWAs and
 * Safari's tab bar) and returns a function that puts the old one back.
 * A native web view's status bar is set by the app itself, not by this.
 */
export function setThemeColor(color: string): () => void {
  if (!isBrowser) return () => {};
  let metas = Array.from(document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'));
  let created: HTMLMetaElement | null = null;
  if (metas.length === 0) {
    created = document.createElement("meta");
    created.name = "theme-color";
    document.head.appendChild(created);
    metas = [created];
  }
  const previous = metas.map((meta) => meta.content);
  metas.forEach((meta) => (meta.content = color));
  return () => {
    if (created) created.remove();
    else metas.forEach((meta, index) => (meta.content = previous[index]));
  };
}

/** Sets the theme color while the component is mounted. Pass undefined to leave it alone. */
export function useThemeColor(color: string | undefined) {
  React.useEffect(() => (color ? setThemeColor(color) : undefined), [color]);
}

// ─────────────────────────────────────────────────────────────
// Scroll lock that also holds in iOS web views
// ─────────────────────────────────────────────────────────────

let lockCount = 0;
let restoreScroll: (() => void) | null = null;
const scrollAreas = new Set<HTMLElement>();
let touchStartY = 0;

function scrollParent(node: Element | null): HTMLElement | null {
  let current: Element | null = node;
  while (current && current !== document.body && current !== document.documentElement) {
    const { overflowY } = getComputedStyle(current);
    if (/(auto|scroll|overlay)/.test(overflowY) && current.scrollHeight > current.clientHeight) {
      return current as HTMLElement;
    }
    current = current.parentElement;
  }
  return null;
}

const onTouchStart = (event: TouchEvent) => {
  touchStartY = event.touches[0]?.clientY ?? 0;
};

// iOS can still drag the page, or bounce it, through an overlay. Allow a touch
// to scroll only an area inside an unlocked overlay, and only while that area
// has room to scroll in the finger's direction. (Same idea as antd-mobile and vant.)
const onTouchMove = (event: TouchEvent) => {
  if (!event.cancelable || event.touches.length > 1) return;
  const target = event.target as Element | null;
  const inside = Array.from(scrollAreas).some((area) => area.contains(target));
  const scroller = inside ? scrollParent(target) : null;
  if (!scroller) {
    event.preventDefault();
    return;
  }
  const deltaY = (event.touches[0]?.clientY ?? 0) - touchStartY;
  const atTop = scroller.scrollTop <= 0;
  const atBottom = Math.ceil(scroller.scrollTop + scroller.clientHeight) >= scroller.scrollHeight;
  if ((deltaY > 0 && atTop) || (deltaY < 0 && atBottom)) event.preventDefault();
};

/**
 * Stops the page behind an overlay from scrolling, including on iOS where
 * overflow: hidden alone is ignored: the body is pinned in place and touches
 * cannot drag or bounce it. Pass the overlay's element so scrolling inside it
 * still works. Nested locks are counted. Returns unlock.
 * Dialog and DropdownMenu already lock scrolling; use this for your own overlays.
 */
export function lockScroll(scrollArea?: HTMLElement | null): () => void {
  if (!isBrowser) return () => {};
  lockCount += 1;
  if (scrollArea) scrollAreas.add(scrollArea);
  if (lockCount === 1) {
    const { body, documentElement } = document;
    const scrollY = window.scrollY;
    const scrollbar = window.innerWidth - documentElement.clientWidth;
    const saved = body.getAttribute("style");
    Object.assign(body.style, {
      position: "fixed",
      top: `-${scrollY}px`,
      left: "0",
      right: "0",
      width: "100%",
      overflow: "hidden",
      paddingRight: scrollbar > 0 ? `${scrollbar}px` : body.style.paddingRight,
    });
    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("touchmove", onTouchMove, { passive: false });
    restoreScroll = () => {
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchmove", onTouchMove);
      if (saved === null) body.removeAttribute("style");
      else body.setAttribute("style", saved);
      window.scrollTo(0, scrollY);
    };
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (scrollArea) scrollAreas.delete(scrollArea);
    lockCount -= 1;
    if (lockCount === 0) {
      scrollAreas.clear();
      restoreScroll?.();
      restoreScroll = null;
    }
  };
}

/**
 * Locks page scrolling while `locked` is true. Pass a ref to the overlay
 * so it can still scroll.
 */
export function useScrollLock(locked = true, scrollArea?: React.RefObject<HTMLElement | null>) {
  React.useEffect(
    () => (locked ? lockScroll(scrollArea?.current) : undefined),
    [locked, scrollArea]
  );
}
