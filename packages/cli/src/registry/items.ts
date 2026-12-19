/**
 * glass-orbit registry index.
 *
 * Each entry points at real source files under packages/cli/registry, so the
 * components can be typechecked and previewed (the docs import them directly).
 * `glass-orbit add` copies those files into the user's project.
 */

export interface RegistryEntry {
  name: string;
  type: "registry:ui" | "registry:lib" | "registry:style" | "registry:hook";
  description: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: {
    /** Source file, relative to packages/cli/registry */
    source: string;
    /** Target path, relative to the components (or utils) directory */
    path: string;
    type: "registry:component" | "registry:lib" | "registry:style";
  }[];
  /** CSS file (relative to packages/cli/registry) appended once to the user's global CSS */
  css?: string;
}

export const registryEntries: RegistryEntry[] = [
  {
    name: "utils",
    type: "registry:lib",
    description: "cn() class merging helper",
    dependencies: ["clsx", "tailwind-merge"],
    files: [{ source: "lib/utils.ts", path: "utils.ts", type: "registry:lib" }],
  },
  {
    name: "motion",
    type: "registry:style",
    description: "Keyframes for sheets, modals and menus",
    files: [],
    css: "styles/motion.css",
  },
  {
    name: "webview",
    type: "registry:hook",
    description: "Safe area, keyboard-aware viewport height, web view detection, status bar and scroll lock helpers",
    registryDependencies: ["utils"],
    files: [{ source: "ui/webview.tsx", path: "webview.tsx", type: "registry:component" }],
    css: "styles/webview.css",
  },
  {
    name: "button",
    type: "registry:ui",
    description: "Glass gradient button with a render prop",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryDependencies: ["utils"],
    files: [{ source: "ui/button.tsx", path: "button.tsx", type: "registry:component" }],
  },
  {
    name: "alert",
    type: "registry:ui",
    description: "A message in the page: info, success, warning or error, with an optional action",
    dependencies: ["class-variance-authority",  "lucide-react"],
    registryDependencies: ["utils"],
    files: [{ source: "ui/alert.tsx", path: "alert.tsx", type: "registry:component" }],
  },
  {
    name: "badge",
    type: "registry:ui",
    description: "Small glass status label",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryDependencies: ["utils"],
    files: [{ source: "ui/badge.tsx", path: "badge.tsx", type: "registry:component" }],
  },
  {
    name: "card",
    type: "registry:ui",
    description: "Glass surface with header, content and footer parts",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryDependencies: ["utils"],
    files: [{ source: "ui/card.tsx", path: "card.tsx", type: "registry:component" }],
  },
  {
    name: "input",
    type: "registry:ui",
    description: "Text field sized for touch, no zoom on iOS",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryDependencies: ["utils"],
    files: [{ source: "ui/input.tsx", path: "input.tsx", type: "registry:component" }],
  },
  {
    name: "otp-field",
    type: "registry:ui",
    description: "One box per digit for sign-in and 2FA codes, paste and autofill",
    dependencies: ["@base-ui/react"],
    registryDependencies: ["utils"],
    files: [{ source: "ui/otp-field.tsx", path: "otp-field.tsx", type: "registry:component" }],
  },
  {
    name: "dialog",
    type: "registry:ui",
    description: "Bottom sheet on mobile, modal on desktop, swipe down to close",
    dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
    registryDependencies: ["utils", "motion"],
    files: [{ source: "ui/dialog.tsx", path: "dialog.tsx", type: "registry:component" }],
  },
  {
    name: "dropdown-menu",
    type: "registry:ui",
    description: "Action sheet on mobile, anchored menu on desktop",
    dependencies: ["@base-ui/react", "lucide-react"],
    registryDependencies: ["utils", "motion"],
    files: [
      { source: "ui/dropdown-menu.tsx", path: "dropdown-menu.tsx", type: "registry:component" },
    ],
  },
  {
    name: "tabs",
    type: "registry:ui",
    description: "Swipeable glass segmented tabs",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryDependencies: ["utils"],
    files: [{ source: "ui/tabs.tsx", path: "tabs.tsx", type: "registry:component" }],
  },
  {
    name: "field",
    type: "registry:ui",
    description: "Label, hint and error linked to a control for screen readers",
    dependencies: ["@base-ui/react"],
    registryDependencies: ["utils"],
    files: [{ source: "ui/field.tsx", path: "field.tsx", type: "registry:component" }],
  },
  {
    name: "switch",
    type: "registry:ui",
    description: "On/off toggle sized for touch, with a sliding thumb",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryDependencies: ["utils"],
    files: [{ source: "ui/switch.tsx", path: "switch.tsx", type: "registry:component" }],
  },
  {
    name: "checkbox",
    type: "registry:ui",
    description: "Checkbox and checkbox group, with an indeterminate state",
    dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
    registryDependencies: ["utils"],
    files: [{ source: "ui/checkbox.tsx", path: "checkbox.tsx", type: "registry:component" }],
  },
  {
    name: "radio-group",
    type: "registry:ui",
    description: "Pick one option, with arrow-key navigation",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryDependencies: ["utils"],
    files: [{ source: "ui/radio-group.tsx", path: "radio-group.tsx", type: "registry:component" }],
  },
  {
    name: "textarea",
    type: "registry:ui",
    description: "Multi-line text field, no zoom on iOS, optional auto-resize",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryDependencies: ["utils"],
    files: [{ source: "ui/textarea.tsx", path: "textarea.tsx", type: "registry:component" }],
  },
  {
    name: "popover",
    type: "registry:ui",
    description: "Bottom sheet on mobile, glass panel by its trigger on desktop",
    dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
    registryDependencies: ["utils", "motion"],
    files: [{ source: "ui/popover.tsx", path: "popover.tsx", type: "registry:component" }],
  },
  {
    name: "tooltip",
    type: "registry:ui",
    description: "Glass hint for icon buttons: hover, focus, or press and hold on touch",
    dependencies: ["@base-ui/react"],
    registryDependencies: ["utils", "motion"],
    files: [{ source: "ui/tooltip.tsx", path: "tooltip.tsx", type: "registry:component" }],
  },
  {
    name: "bottom-navigation",
    type: "registry:ui",
    description: "Tab bar at the bottom of the phone screen, safe-area aware, hidden on desktop",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryDependencies: ["utils"],
    files: [{ source: "ui/bottom-navigation.tsx", path: "bottom-navigation.tsx", type: "registry:component" }],
  },
  {
    name: "skeleton",
    type: "registry:ui",
    description: "Loading placeholders with a soft shimmer, still with reduced motion",
    dependencies: ["class-variance-authority"],
    registryDependencies: ["utils"],
    files: [{ source: "ui/skeleton.tsx", path: "skeleton.tsx", type: "registry:component" }],
    css: "styles/skeleton.css",
  },
  {
    name: "select",
    type: "registry:ui",
    description: "Pick one option: sheet with big rows on mobile, list on desktop",
    dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
    registryDependencies: ["utils", "motion"],
    files: [{ source: "ui/select.tsx", path: "select.tsx", type: "registry:component" }],
  },
  {
    name: "table",
    type: "registry:ui",
    description: "Composable table that folds rows, stacks into cards or scrolls on mobile",
    dependencies: ["class-variance-authority", "lucide-react"],
    registryDependencies: ["utils"],
    files: [{ source: "ui/table.tsx", path: "table.tsx", type: "registry:component" }],
  },
  {
    name: "pagination",
    type: "registry:ui",
    description: "Page links with touch-sized buttons and a page range helper",
    dependencies: ["@base-ui/react", "lucide-react"],
    registryDependencies: ["utils"],
    files: [{ source: "ui/pagination.tsx", path: "pagination.tsx", type: "registry:component" }],
  },
  {
    name: "toast",
    type: "registry:ui",
    description: "toast() from anywhere, stacked glass notifications",
    dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
    registryDependencies: ["utils"],
    files: [{ source: "ui/toast.tsx", path: "toast.tsx", type: "registry:component" }],
  },
  {
    name: "calendar",
    type: "registry:ui",
    description: "Month grid with keyboard support and Intl names, no date library",
    dependencies: ["lucide-react"],
    registryDependencies: ["utils"],
    files: [{ source: "ui/calendar.tsx", path: "calendar.tsx", type: "registry:component" }],
  },
  {
    name: "date-picker",
    type: "registry:ui",
    description: "Date field with a calendar sheet on mobile, panel on desktop",
    dependencies: ["class-variance-authority", "lucide-react"],
    registryDependencies: ["utils", "popover", "calendar"],
    files: [{ source: "ui/date-picker.tsx", path: "date-picker.tsx", type: "registry:component" }],
  },
  {
    name: "color-picker",
    type: "registry:ui",
    description: "Glass colour picker: area, hue, hex/RGB, eyedropper, swatches; sheet on mobile",
    dependencies: ["class-variance-authority", "lucide-react"],
    registryDependencies: ["utils", "popover"],
    files: [{ source: "ui/color-picker.tsx", path: "color-picker.tsx", type: "registry:component" }],
  },
  {
    name: "illustration",
    type: "registry:ui",
    description:
      "32 recolourable spot illustrations with mini spots, 5 more scenes each, keywords and search, for empty states, dialogs and status",
    dependencies: [],
    registryDependencies: ["utils"],
    files: [
      { source: "ui/illustration.tsx", path: "illustration.tsx", type: "registry:component" },
      { source: "ui/illustration-parts.tsx", path: "illustration-parts.tsx", type: "registry:component" },
      { source: "ui/illustration-scenes.tsx", path: "illustration-scenes.tsx", type: "registry:component" },
    ],
  },
  {
    name: "app-shell",
    type: "registry:ui",
    description: "Dashboard frame: sidebar rail that folds to icons on desktop, drawer from the left on mobile",
    dependencies: ["@base-ui/react", "lucide-react"],
    registryDependencies: ["utils", "motion"],
    files: [{ source: "ui/app-shell.tsx", path: "app-shell.tsx", type: "registry:component" }],
  },
  {
    name: "chart",
    type: "registry:ui",
    description: "SVG area, line and bar charts, bar list, sparkline and gauge, no chart library",
    dependencies: [],
    registryDependencies: ["utils"],
    files: [{ source: "ui/chart.tsx", path: "chart.tsx", type: "registry:component" }],
  },
  {
    name: "stat-card",
    type: "registry:ui",
    description: "One number with its change since the period before, two to a row on mobile",
    dependencies: ["lucide-react"],
    registryDependencies: ["utils", "card", "skeleton"],
    files: [{ source: "ui/stat-card.tsx", path: "stat-card.tsx", type: "registry:component" }],
  },
  {
    name: "currency-input",
    type: "registry:ui",
    description: "Money field: thousands grouped as you type (Rp 1.250.000), value kept as a whole number",
    dependencies: [],
    registryDependencies: ["utils", "input"],
    files: [{ source: "ui/currency-input.tsx", path: "currency-input.tsx", type: "registry:component" }],
  },
  {
    name: "empty-state",
    type: "registry:ui",
    description: "What an empty list or a search with no results shows, with an illustration and actions",
    dependencies: ["class-variance-authority"],
    registryDependencies: ["utils", "illustration"],
    files: [{ source: "ui/empty-state.tsx", path: "empty-state.tsx", type: "registry:component" }],
  },
  {
    name: "image-upload",
    type: "registry:ui",
    description: "Photos with preview, remove and reorder: tap to pick on mobile, drop and drag on desktop",
    dependencies: ["lucide-react"],
    registryDependencies: ["utils"],
    files: [{ source: "ui/image-upload.tsx", path: "image-upload.tsx", type: "registry:component" }],
  },
  {
    name: "combobox",
    type: "registry:ui",
    description: "Select with a search box for long lists: sheet on mobile, list on desktop",
    dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
    registryDependencies: ["utils", "motion"],
    files: [{ source: "ui/combobox.tsx", path: "combobox.tsx", type: "registry:component" }],
  },
  {
    name: "timeline",
    type: "registry:ui",
    description: "Step-by-step history of an order or a code, with done, current, upcoming and failed steps",
    dependencies: ["lucide-react"],
    registryDependencies: ["utils"],
    files: [{ source: "ui/timeline.tsx", path: "timeline.tsx", type: "registry:component" }],
  },
  {
    name: "bulk-action-bar",
    type: "registry:ui",
    description: "Actions for selected table rows: bottom bar on mobile, floating pill on desktop",
    dependencies: ["lucide-react"],
    registryDependencies: ["utils"],
    files: [{ source: "ui/bulk-action-bar.tsx", path: "bulk-action-bar.tsx", type: "registry:component" }],
  },
  {
    name: "print",
    type: "registry:ui",
    description: "Print layouts at real size: code cards, packing slips and shipping labels, with a preview",
    dependencies: [],
    registryDependencies: ["utils"],
    files: [{ source: "ui/print.tsx", path: "print.tsx", type: "registry:component" }],
    css: "styles/print.css",
  },
  {
    name: "responsive-sheet",
    type: "registry:ui",
    description: "Old name for dialog, kept so existing imports work",
    dependencies: [],
    registryDependencies: ["dialog"],
    files: [
      {
        source: "ui/responsive-sheet.tsx",
        path: "responsive-sheet.tsx",
        type: "registry:component",
      },
    ],
  },
];
