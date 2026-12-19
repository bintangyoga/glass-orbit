import { useSyncExternalStore } from "react";

/**
 * The Orbit panel's settings: motion, brand colour, radius, glass, dark mode and the phone
 * preview. One small store, kept in localStorage and applied to <html>, so every preview on every
 * docs page (and the Phone tab's iframe, which listens for storage events) follows it.
 * index.html applies the saved values before the first paint, with the same keys and rules.
 */

export type MotionPreset = "default" | "bouncy";
export type ControlId = "motion" | "brand" | "radius" | "shape" | "glass" | "dark" | "phone";
export type OrbitShape = "rounded" | "pill";

export const CONTROL_IDS: ControlId[] = ["motion", "brand", "radius", "shape", "glass", "dark", "phone"];

export const CONTROL_LABELS: Record<ControlId, string> = {
  motion: "Motion",
  brand: "Brand",
  radius: "Radius",
  shape: "Shape",
  glass: "Glass",
  dark: "Dark mode",
  phone: "Phone preview",
};

/** Radius choices in px, and the value each one sets on --orbit-radius. The theme default is 8. */
export const RADII = [4, 8, 12, 16] as const;
export const DEFAULT_RADIUS = 8;

export interface OrbitSettings {
  motion: MotionPreset;
  /** A hex colour, or null for the theme's own brand colour. */
  brand: string | null;
  radius: number;
  /** "pill" sets data-orbit-shape="pill" on <html>: buttons, fields, tabs and more turn fully round. */
  shape: OrbitShape;
  glass: boolean;
  dark: boolean;
  /** Preview cards open on their Phone tab. */
  phone: boolean;
  /** Controls shown in the toolbar, in order. */
  pinned: ControlId[];
  /** The order of all controls in the panel. */
  order: ControlId[];
}

const STORAGE_KEY = "glass-orbit-docs-orbit";
/** Shared with the navbar's old toggle and index.html: "dark" or "light". */
export const THEME_KEY = "glass-orbit-docs-theme";

export const DEFAULTS: OrbitSettings = {
  motion: "default",
  brand: null,
  radius: DEFAULT_RADIUS,
  shape: "rounded",
  glass: true,
  dark: false,
  phone: false,
  pinned: ["motion", "brand"],
  order: CONTROL_IDS,
};

const HEX = /^#[0-9a-fA-F]{6}$/;

/** Reads what is saved, dropping anything that is not valid, so old or edited values never break the page. */
function read(): OrbitSettings {
  const settings: OrbitSettings = { ...DEFAULTS };
  if (typeof window === "undefined") return settings;
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    if (saved.motion === "bouncy") settings.motion = "bouncy";
    if (typeof saved.brand === "string" && HEX.test(saved.brand)) settings.brand = saved.brand;
    if (RADII.includes(saved.radius)) settings.radius = saved.radius;
    if (saved.shape === "pill") settings.shape = "pill";
    if (saved.glass === false) settings.glass = false;
    if (saved.phone === true) settings.phone = true;
    const known = (list: unknown): ControlId[] =>
      Array.isArray(list) ? list.filter((id): id is ControlId => CONTROL_IDS.includes(id)) : [];
    if (Array.isArray(saved.pinned)) settings.pinned = [...new Set(known(saved.pinned))];
    const order = [...new Set(known(saved.order))];
    settings.order = [...order, ...CONTROL_IDS.filter((id) => !order.includes(id))];
    settings.dark = localStorage.getItem(THEME_KEY) === "dark";
  } catch {
    // Storage blocked or damaged: use the defaults.
  }
  return settings;
}

function apply(settings: OrbitSettings) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (settings.motion === "bouncy") root.setAttribute("data-orbit-motion", "bouncy");
  else root.removeAttribute("data-orbit-motion");
  if (settings.brand) root.style.setProperty("--orbit-brand", settings.brand);
  else root.style.removeProperty("--orbit-brand");
  if (settings.radius !== DEFAULT_RADIUS) root.style.setProperty("--orbit-radius", `${settings.radius / 16}rem`);
  else root.style.removeProperty("--orbit-radius");
  if (settings.shape === "pill") root.setAttribute("data-orbit-shape", "pill");
  else root.removeAttribute("data-orbit-shape");
  if (settings.glass) root.removeAttribute("data-orbit-glass");
  else root.setAttribute("data-orbit-glass", "off");
  root.classList.toggle("dark", settings.dark);
}

let current: OrbitSettings = DEFAULTS;
let started = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

/** Loads the saved settings, applies them and follows changes from other tabs and the Phone iframe. */
function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  current = read();
  apply(current);
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY && event.key !== THEME_KEY) return;
    current = read();
    apply(current);
    emit();
  });
}

export function setOrbit(patch: Partial<OrbitSettings>) {
  start();
  current = { ...current, ...patch };
  apply(current);
  try {
    const { dark, ...rest } = current;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rest));
    if (patch.dark !== undefined) localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  } catch {
    // Storage can be blocked (private mode); the settings still apply to this page.
  }
  emit();
}

/** Moves a control one place up or down in the panel order. */
export function moveControl(id: ControlId, by: -1 | 1) {
  const order = [...current.order];
  const from = order.indexOf(id);
  const to = from + by;
  if (from < 0 || to < 0 || to >= order.length) return;
  order.splice(to, 0, order.splice(from, 1)[0]);
  setOrbit({ order });
}

export function togglePinned(id: ControlId) {
  setOrbit({ pinned: current.pinned.includes(id) ? current.pinned.filter((p) => p !== id) : [...current.pinned, id] });
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * The current settings. The server render and the first client render use the defaults, so
 * hydration matches; the saved values arrive right after.
 */
export function useOrbit(): OrbitSettings {
  return useSyncExternalStore(subscribe, () => current, () => DEFAULTS);
}

/** Applies the saved settings as soon as the module loads in the browser (also in the Phone iframe). */
start();
