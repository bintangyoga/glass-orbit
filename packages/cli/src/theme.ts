/**
 * glass-orbit Theme System
 * 
 * Users can create their own themes by providing a theme config.
 * The theme is converted to CSS variables and injected into the project.
 */

import { THEME_END_MARKER } from "./utils/theme-block";

export interface OrbitThemeColors {
  /** Base background color */
  background: string;
  /** Foreground / text color */
  foreground: string;

  /** Card background */
  card: string;
  /** Card foreground */
  "card-foreground": string;

  /** Popover background */
  popover: string;
  /** Popover foreground */
  "popover-foreground": string;

  /** Primary action color (used for buttons, links) */
  primary: string;
  /** Primary foreground */
  "primary-foreground": string;

  /** Secondary color */
  secondary: string;
  /** Secondary foreground */
  "secondary-foreground": string;

  /** Muted / subtle background */
  muted: string;
  /** Muted foreground */
  "muted-foreground": string;

  /** Accent / highlight color */
  accent: string;
  /** Accent foreground */
  "accent-foreground": string;

  /** Destructive / error color */
  destructive: string;
  /** Destructive foreground */
  "destructive-foreground": string;

  /** Border color */
  border: string;
  /** Input border color */
  input: string;
  /** Ring / focus color */
  ring: string;
}

export interface OrbitGradientConfig {
  /** Gradient color — the main color used for the glass/gradient effect */
  gradient: string;
  /** Gradient highlight — lighter version for reflections */
  "gradient-highlight": string;
  /** Gradient shadow — darker version for depth */
  "gradient-shadow": string;
  /** Gradient opacity (0-1) */
  "gradient-opacity": number;
  /** Glow intensity (0-1) */
  "glow-intensity": number;
}

export interface OrbitDepthConfig {
  /** Top highlight color */
  "highlight": string;
  /** Highlight opacity (0-1) */
  "highlight-opacity": number;
  /** Inner shadow darkness (0-1) */
  "inner-shadow": number;
  /** Inner gradient direction: 'to-bottom' | 'to-top' | 'none' */
  "inner-gradient-direction": string;
  /** Color of drop shadows under glass surfaces (default #000000) */
  shadow?: string;
  /** Backdrop behind dialogs and sheets (default rgb(0 0 0 / 0.5)) */
  overlay?: string;
  /** How solid sheets, dialogs and menus are, 0-1 (default 0.92). Lower shows more of the page through the glass. */
  "surface-opacity"?: number;
  /** Border color of dialogs and sheets (default: the border color) */
  "dialog-border"?: string;
  /** Top highlight opacity of dialogs and sheets, 0-1 (default: highlight-opacity) */
  "dialog-highlight-opacity"?: number;
  /** Illustration panel fill (default: the background color) */
  "illustration-surface"?: string;
  /** Illustration soft fill, such as rows and shelves (default: 9% foreground on background) */
  "illustration-muted"?: string;
  /** Illustration outlines (default: 18% foreground on background) */
  "illustration-line"?: string;
  /** Illustration small marks such as dashes and text lines (default: 45% foreground on background) */
  "illustration-ink"?: string;
  /** Fill of fields such as Input and Select (default: 1% foreground on background in light, 7% in dark) */
  field?: string;
  /** Border of fields (default: 36% foreground on input in light, 18% in dark) */
  "field-border"?: string;
  /** Fill of disabled fields (default: 7% foreground on background in light, 2.5% in dark) */
  "field-disabled"?: string;
  /** Border of disabled fields (default: the border color) */
  "field-disabled-border"?: string;
  /** Fill of read-only fields (default: the fill of disabled fields) */
  "field-readonly"?: string;
  /** How much foreground the border of a field takes on hover (default: "20%", "0%" turns it off) */
  "field-hover"?: string;
  /** Strength of the drop shadow under cards and the App Shell's floating and inset cards (default: "0%", none; "25%" is a soft one) */
  "card-shadow"?: string;
}

export interface OrbitTheme {
  name: string;
  /**
   * Brand color. When set, primary, ring, accent and the gradient colors are
   * derived from it in CSS, so a host app can rebrand by changing one variable
   * (--orbit-brand) or this one field.
   */
  brand?: string;
  colors: OrbitThemeColors;
  gradient: OrbitGradientConfig;
  depth: OrbitDepthConfig;
  radius?: string;
}

// ──────────────────────────────────────────────
// Default Theme: "Glass Orbit Dark"
// ──────────────────────────────────────────────
export const orbitDark: OrbitTheme = {
  name: "glass-orbit-dark",
  brand: "#0090fe",
  colors: {
    background: "#0a0a0f",
    foreground: "#fafafa",
    card: "#0f0f18",
    "card-foreground": "#fafafa",
    popover: "#0f0f18",
    "popover-foreground": "#fafafa",
    primary: "#3087ed",
    "primary-foreground": "#ffffff",
    secondary: "#1a1a2e",
    "secondary-foreground": "#fafafa",
    muted: "#16162a",
    "muted-foreground": "#8888aa",
    accent: "#3dc3fb",
    "accent-foreground": "#ffffff",
    destructive: "#ef4444",
    "destructive-foreground": "#ffffff",
    border: "#1e1e3a",
    input: "#1e1e3a",
    ring: "#3087ed",
  },
  gradient: {
    gradient: "#3087ed",
    "gradient-highlight": "#3dc3fb",
    "gradient-shadow": "#015ecb",
    "gradient-opacity": 0.6,
    "glow-intensity": 0.3,
  },
  depth: {
    highlight: "#ffffff",
    "highlight-opacity": 0.08,
    "inner-shadow": 0.3,
    "inner-gradient-direction": "to-bottom",
    shadow: "#000000",
    overlay: "rgb(0 0 0 / 0.6)",
    "surface-opacity": 0.85,
    "dialog-border": "#3a3a66",
    "dialog-highlight-opacity": 0.18,
    "illustration-surface": "#1e1e34",
    "illustration-muted": "#32325a",
    "illustration-line": "#565688",
    "illustration-ink": "#a8a8d0",
  },
  radius: "0.5rem",
};

// ──────────────────────────────────────────────
// Default Theme: "Glass Orbit Light"
// ──────────────────────────────────────────────
export const orbitLight: OrbitTheme = {
  name: "glass-orbit-light",
  brand: "#0090fe",
  colors: {
    background: "#ffffff",
    foreground: "#0a0a0f",
    card: "#f8f8fa",
    "card-foreground": "#0a0a0f",
    popover: "#ffffff",
    "popover-foreground": "#0a0a0f",
    primary: "#0090fe",
    "primary-foreground": "#ffffff",
    secondary: "#f0f0f5",
    "secondary-foreground": "#0a0a0f",
    muted: "#f0f0f5",
    "muted-foreground": "#6b6b80",
    accent: "#3dc3fb",
    "accent-foreground": "#0a0a0f",
    destructive: "#ef4444",
    "destructive-foreground": "#ffffff",
    border: "#e0e0ea",
    input: "#e0e0ea",
    ring: "#0090fe",
  },
  gradient: {
    gradient: "#0090fe",
    "gradient-highlight": "#3dc3fb",
    "gradient-shadow": "#015ecb",
    "gradient-opacity": 0.5,
    "glow-intensity": 0.2,
  },
  depth: {
    highlight: "#ffffff",
    "highlight-opacity": 0.7,
    "inner-shadow": 0.1,
    "inner-gradient-direction": "to-bottom",
    shadow: "#0a0a1f",
    overlay: "rgb(10 10 31 / 0.35)",
    "surface-opacity": 0.94,
  },
  radius: "0.5rem",
};

// ──────────────────────────────────────────────
// Brand → derived colors
// ──────────────────────────────────────────────

/**
 * Variables computed from --orbit-brand. They are written as CSS expressions,
 * so overriding --orbit-brand alone (in :root) recolors both light and dark mode.
 */
export function brandDerivedVars(mode: "light" | "dark"): Record<string, string> {
  return {
    primary:
      mode === "dark"
        ? "color-mix(in oklab, var(--orbit-brand) 88%, white)"
        : "var(--orbit-brand)",
    ring: "var(--orbit-primary)",
    gradient: "var(--orbit-primary)",
    "gradient-highlight": "color-mix(in oklab, var(--orbit-brand) 55%, white)",
    "gradient-shadow": "color-mix(in oklab, var(--orbit-brand) 65%, black)",
    accent: "var(--orbit-gradient-highlight)",
  };
}

// ──────────────────────────────────────────────
// Theme → CSS Variables
// ──────────────────────────────────────────────
export function themeToCSS(
  theme: OrbitTheme,
  mode: "light" | "dark" = "light",
  /** Brand already set by the :root block (dark mode then inherits it) */
  inheritedBrand?: string
): string {
  const lines: string[] = [];
  const derived = theme.brand ? brandDerivedVars(mode) : {};

  lines.push(`  /* ── ${theme.name} ── */`);
  // Native scrollbars, date and file inputs follow this, so dark mode no longer shows light ones.
  lines.push(`  color-scheme: ${mode};`);

  if (theme.brand && theme.brand !== inheritedBrand) {
    lines.push(`  --orbit-brand: ${theme.brand};`);
  }

  // Colors
  for (const [key, value] of Object.entries(theme.colors)) {
    lines.push(`  --orbit-${key}: ${derived[key] ?? value};`);
  }

  // Gradient
  for (const [key, value] of Object.entries(theme.gradient)) {
    lines.push(`  --orbit-${key}: ${derived[key] ?? value};`);
  }

  // Depth
  for (const [key, value] of Object.entries(theme.depth)) {
    lines.push(`  --orbit-${key}: ${value};`);
  }

  // Radius
  if (theme.radius) {
    lines.push(`  --orbit-radius: ${theme.radius};`);
  }

  return lines.join("\n");
}

export function generateThemeCSS(dark: OrbitTheme, light: OrbitTheme): string {
  return `/* glass-orbit theme — generated by glass-orbit CLI */
/* Rebrand: set --orbit-brand (below, or in your own :root after this block), */
/* or "brand" in your theme JSON and run: npx glass-orbit theme apply <file> */

:root {
${themeToCSS(light, "light")}
}

.dark {
${themeToCSS(dark, "dark", light.brand)}
}
${THEME_END_MARKER}
`;
}

// ──────────────────────────────────────────────
// Tailwind plugin config generator
// ──────────────────────────────────────────────
export function generateTailwindConfig(): string {
  return `// glass-orbit Tailwind config extension
// Add this to your tailwind.config.ts/js

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        orbit: {
          background: "var(--orbit-background)",
          foreground: "var(--orbit-foreground)",
          card: {
            DEFAULT: "var(--orbit-card)",
            foreground: "var(--orbit-card-foreground)",
          },
          popover: {
            DEFAULT: "var(--orbit-popover)",
            foreground: "var(--orbit-popover-foreground)",
          },
          primary: {
            DEFAULT: "var(--orbit-primary)",
            foreground: "var(--orbit-primary-foreground)",
          },
          secondary: {
            DEFAULT: "var(--orbit-secondary)",
            foreground: "var(--orbit-secondary-foreground)",
          },
          muted: {
            DEFAULT: "var(--orbit-muted)",
            foreground: "var(--orbit-muted-foreground)",
          },
          accent: {
            DEFAULT: "var(--orbit-accent)",
            foreground: "var(--orbit-accent-foreground)",
          },
          destructive: {
            DEFAULT: "var(--orbit-destructive)",
            foreground: "var(--orbit-destructive-foreground)",
          },
          border: "var(--orbit-border)",
          input: "var(--orbit-input)",
          ring: "var(--orbit-ring)",
        },
      },
      borderRadius: {
        orbit: "var(--orbit-radius)",
      },
    },
  },
};
`;
}
