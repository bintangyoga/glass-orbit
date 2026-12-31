export const SITE_NAME = "Glass Orbit";

/** Public URL of the docs, used for canonical links, Open Graph and the sitemap. */
export const SITE_URL = (
  import.meta.env.VITE_SITE_URL || "https://orbit.bintangyoga.dev"
).replace(/\/$/, "");

export const OG_IMAGE = "/og.png";

export interface PageMeta {
  path: string;
  title: string;
  description: string;
}

export const pages: PageMeta[] = [
  {
    path: "/",
    title: "Glass Orbit — Glassmorphic React Components",
    description:
      "Beautiful glassmorphic React components with gradient depth effects. Mobile first, fully customizable themes, copy-paste like shadcn/ui.",
  },
  {
    path: "/docs",
    title: "Introduction — Glass Orbit",
    description:
      "Glass Orbit is a collection of glassmorphic React components you copy into your app. Glass gradient effects, JSON themes, dark mode, built on Base UI and Tailwind CSS.",
  },
  {
    path: "/docs/installation",
    title: "Installation — Glass Orbit",
    description:
      "Set up Glass Orbit in a React app with Tailwind CSS: create the app, run npx glass-orbit init, add components, plus a minimal example app you can copy.",
  },
  {
    path: "/docs/ai-agents",
    title: "AI Agents — Glass Orbit",
    description:
      "Glass Orbit is agent ready: every release ships an Agent Skill that teaches Claude Code and other coding agents the components, theming and mobile-first rules, and npx glass-orbit init adds it to your repo.",
  },
  {
    path: "/docs/theming",
    title: "Theming — Glass Orbit",
    description:
      "Rebrand Glass Orbit with one CSS variable, or customize every color, gradient, depth and radius with a JSON theme file. Includes presets.",
  },
  {
    path: "/docs/motion",
    title: "Motion — Glass Orbit",
    description:
      "Make Glass Orbit sheets, modals, menus, tabs and buttons slightly bouncy with one attribute, or tune each animation with CSS variables. Calm by default.",
  },
  {
    path: "/docs/icons",
    title: "Icons — Glass Orbit",
    description:
      "Use iconimotion animated icons with Glass Orbit: install from npm, put icons in buttons, badges and the bottom navigation, and match your theme in light and dark mode.",
  },
  {
    path: "/docs/illustrations",
    title: "Illustrations — Glass Orbit",
    description:
      "32 recolourable spot illustrations for empty states, dialogs, onboarding and status, each with a mini spot for small places. Search, pick an accent, copy the SVG or download it.",
  },
  {
    path: "/docs/components/button",
    title: "Button — Glass Orbit",
    description:
      "A Liquid Glass pill button for React with default, secondary, outline, ghost, destructive and glass variants, label and icon-only sizes.",
  },
  {
    path: "/docs/components/responsive-sheet",
    title: "ResponsiveSheet is now Dialog — Glass Orbit",
    description:
      "ResponsiveSheet is the old name for the Glass Orbit Dialog: one component that is a bottom sheet on mobile and a centered modal on desktop.",
  },
  {
    path: "/docs/components/badge",
    title: "Badge — Glass Orbit",
    description: "A small glass label for status, counts and tags in React, with default, secondary, outline, destructive and glass variants.",
  },
  {
    path: "/docs/components/card",
    title: "Card — Glass Orbit",
    description: "A glassmorphic React card with header, title, description, action, content and footer parts. Mobile first padding, link cards with the render prop.",
  },
  {
    path: "/docs/components/dialog",
    title: "Dialog — Glass Orbit",
    description: "A mobile first React dialog: a bottom sheet you swipe down to close on phones, a centered modal on desktop. Built on Base UI Dialog.",
  },
  {
    path: "/docs/components/dropdown-menu",
    title: "Dropdown Menu — Glass Orbit",
    description: "A React dropdown menu that becomes an action sheet on phones and a menu next to its button on desktop. Built on Base UI Menu.",
  },
  {
    path: "/docs/components/input",
    title: "Input — Glass Orbit",
    description: "A glass text input for React, 44px tall with 16px text on phones so iOS does not zoom, with error and disabled states.",
  },
  {
    path: "/docs/components/tabs",
    title: "Tabs — Glass Orbit",
    description: "Glass segmented and underline tabs for React. Full width and swipeable on phones with 44px tap targets. Built on Base UI Tabs.",
  },
  {
    path: "/docs/components/calendar",
    title: "Calendar — Glass Orbit",
    description: "A React month calendar with full keyboard support, min and max dates and month names from Intl. No date library, 44px days on phones.",
  },
  {
    path: "/docs/components/color-picker",
    title: "Color Picker — Glass Orbit",
    description: "A glass React color picker with a saturation area, hue slider, hex and RGB fields, eyedropper and swatches. A bottom sheet on phones, keyboard accessible.",
  },
  {
    path: "/docs/components/date-picker",
    title: "Date Picker — Glass Orbit",
    description: "A mobile first React date picker: a bottom sheet calendar on phones, a glass panel on desktop, with presets and Apply/Cancel.",
  },
  {
    path: "/docs/components/field",
    title: "Field — Glass Orbit",
    description: "A React form field that links label, hint and error to its control for screen readers. Built on Base UI Field.",
  },
  {
    path: "/docs/components/pagination",
    title: "Pagination — Glass Orbit",
    description: "Composable React pagination with 44px tap targets on phones, link support and a page range helper.",
  },
  {
    path: "/docs/components/popover",
    title: "Popover — Glass Orbit",
    description: "A React popover that is a bottom sheet on phones and a glass panel next to its trigger on desktop. Built on Base UI Popover.",
  },
  {
    path: "/docs/components/select",
    title: "Select — Glass Orbit",
    description: "A React select that opens a sheet with big rows on phones and a glass list on desktop, with item descriptions. Built on Base UI Select.",
  },
  {
    path: "/docs/components/table",
    title: "Table — Glass Orbit",
    description: "Composable glass table parts for React. Scrolls sideways or stacks rows into cards on phones, with sortable headers.",
  },
  {
    path: "/docs/components/toast",
    title: "Toast — Glass Orbit",
    description: "Call toast() from anywhere in React: stacked glass notifications, full width on phones, with actions and promises. Built on Base UI Toast.",
  },
  {
    path: "/docs/components/switch",
    title: "Switch — Glass Orbit",
    description: "A glass React switch for on/off settings, 48×28px on phones with the whole row as the tap target. Built on Base UI Switch.",
  },
  {
    path: "/docs/components/checkbox",
    title: "Checkbox — Glass Orbit",
    description: "A React checkbox and checkbox group with an indeterminate state, 22px boxes and 44px rows on phones. Built on Base UI Checkbox.",
  },
  {
    path: "/docs/components/radio-group",
    title: "Radio Group — Glass Orbit",
    description: "A React radio group for picking one option, with arrow-key navigation and 44px rows on phones. Built on Base UI Radio Group.",
  },
  {
    path: "/docs/components/textarea",
    title: "Textarea — Glass Orbit",
    description: "A glass React textarea with 16px text on phones so iOS does not zoom, error states and optional auto-resize.",
  },
  {
    path: "/docs/components/bottom-navigation",
    title: "Bottom Navigation — Glass Orbit",
    description: "A glass React bottom navigation bar for phones: safe-area aware, badges, a floating variant, and hidden on desktop where a sidebar takes over.",
  },
  {
    path: "/docs/components/skeleton",
    title: "Skeleton — Glass Orbit",
    description: "React skeleton loading placeholders with a soft glass shimmer, a text helper, and no motion when the device asks for reduced motion.",
  },
  {
    path: "/docs/components/app-shell",
    title: "App Shell — Glass Orbit",
    description: "A glass React dashboard shell: a sidebar with submenus and actions that folds to icons on desktop, a drawer on phones, a sticky top bar and safe-area padding.",
  },
  {
    path: "/docs/components/stat-card",
    title: "Stat Card — Glass Orbit",
    description: "A glass React stat card for dashboards: one number with its change since the period before, spelled out for screen readers, two to a row on phones.",
  },
  {
    path: "/docs/components/currency-input",
    title: "Currency Input — Glass Orbit",
    description: "A React money input that groups thousands as you type (Rp 1.250.000), keeps the value as a whole number and opens the numeric keypad on phones.",
  },
  {
    path: "/docs/components/empty-state",
    title: "Empty State — Glass Orbit",
    description: "A React empty state with glass-orbit illustrations, a title, a description and actions that stack on phones. For empty lists and searches with no results.",
  },
  {
    path: "/docs/components/file-upload",
    title: "File Upload — Glass Orbit",
    description: "A composable React file upload: dropzone, list, progress, cancel and retry, built from parts and a headless hook. Any file type, a full-width button on phones and a dropzone on desktop.",
  },
  {
    path: "/docs/components/progress",
    title: "Progress — Glass Orbit",
    description: "A composable React progress bar and ring on Base UI Progress: a value or indeterminate, three sizes, success and danger tones, with label and value parts.",
  },
  {
    path: "/docs/components/image-upload",
    title: "Image Upload — Glass Orbit",
    description: "A React image upload for product photos: instant previews, remove and reorder with buttons on phones or drag and drop on desktop, the first photo as cover.",
  },
  {
    path: "/docs/components/image-preview",
    title: "Image Preview — Glass Orbit",
    description: "A React image preview and gallery: full screen, with swipe, pinch zoom and pull down to close on phones, arrows, wheel zoom and thumbnails on desktop. Glass, light and dark.",
  },
  {
    path: "/docs/components/combobox",
    title: "Combobox — Glass Orbit",
    description: "A glass React combobox: a select with a search box for long lists, a bottom sheet on phones and a list on desktop. Built on Base UI Combobox.",
  },
  {
    path: "/docs/components/choice-grid",
    title: "Choice Grid — Glass Orbit",
    description: "A glass React choice grid: pick one option from cards with an icon, a title and a short example, two columns on phones. A radio group with arrow-key navigation.",
  },
  {
    path: "/docs/components/comparison-list",
    title: "Comparison List — Glass Orbit",
    description: "A glass React ranked list that compares a period with the one before: a value, a bar, and the earlier value in words. Rows can be tapped to filter something.",
  },
  {
    path: "/docs/components/alert",
    title: "Alert — Glass Orbit",
    description: "A glass React alert for info, success, warning and error messages, with an action that goes under the text on phones. Errors are announced to screen readers at once.",
  },
  {
    path: "/docs/components/otp-field",
    title: "OTP Field — Glass Orbit",
    description: "One box per digit for sign-in and two-step verification codes. Paste and SMS autofill fill every box; 52px boxes on phones, 40 x 44px on desktop.",
  },
  {
    path: "/docs/components/chart",
    title: "Chart — Glass Orbit",
    description: "SVG charts without a chart library: area, line and bar charts, a bar list, a sparkline and a gauge. Tap for values on phones, hidden data table for screen readers.",
  },
  {
    path: "/docs/components/timeline",
    title: "Timeline — Glass Orbit",
    description: "A React timeline for order and status history: done, current, upcoming and failed steps, told in words for screen readers as well as colour.",
  },
  {
    path: "/docs/components/bulk-action-bar",
    title: "Bulk Action Bar — Glass Orbit",
    description: "A glass React bulk action bar for selected table rows: a bottom bar on phones, a floating pill on desktop, with the count read out to screen readers.",
  },
  {
    path: "/docs/components/print",
    title: "Print — Glass Orbit",
    description: "React print layouts at real size: packing slips, shipping labels and code cards on A4, with an on-screen preview and a one-call print of just that area.",
  },
  {
    path: "/docs/components/tooltip",
    title: "Tooltip — Glass Orbit",
    description: "A glass React tooltip for icon buttons: hover or focus on desktop, press and hold on phones. Built on Base UI Tooltip.",
  },
  {
    path: "/docs/components/video-player",
    title: "Video Player — Glass Orbit",
    description: "A glass React video player on Video.js 10: big play button and a settings sheet on phones, one bar on desktop, with subtitles, speed, picture in picture and full screen.",
  },
  {
    path: "/docs/web-view",
    title: "Web View — Glass Orbit",
    description: "React helpers for apps in a web view or in-app browser: safe area for the notch and status bar, keyboard-aware viewport height, web view detection and an iOS scroll lock.",
  },
  {
    path: "/docs/components/confirm-dialog",
    title: "Confirm Dialog — Glass Orbit",
    description:
      "A React confirm dialog for deleting, sending or paying: a bottom sheet with full-width buttons on phones, a small modal on desktop, with a loading state while your Promise runs.",
  },
  {
    path: "/docs/components/help-hint",
    title: "Help Hint — Glass Orbit",
    description:
      "A small question mark next to a label that opens a short explanation. Works by press, so it also works on phones, where tooltips do not.",
  },
  {
    path: "/docs/components/input-group",
    title: "Input Group — Glass Orbit",
    description:
      "Put text, icons and buttons inside one React input, with ready-made SearchField, PasswordField and CopyField. Labels, hints and errors come from Field.",
  },
  {
    path: "/docs/components/description-list",
    title: "Description List — Glass Orbit",
    description:
      "Show the details of an order or a customer: labels with their values in rows, two side by side or as totals, with copy buttons and a dash for empty values.",
  },
  {
    path: "/docs/components/list",
    title: "List — Glass Orbit",
    description:
      "Mobile first rows for orders, customers and settings: an icon, picture or avatar, a title, a description, a value and actions. A row can be a link, a button or plain.",
  },
  {
    path: "/docs/components/breadcrumb",
    title: "Breadcrumb — Glass Orbit",
    description:
      "A React breadcrumb that folds long trails into a menu on desktop and becomes one back link on phones.",
  },
  {
    path: "/docs/components/page-header",
    title: "Page Header — Glass Orbit",
    description:
      "The top of an admin page: breadcrumb, title with a status badge, a description and actions that move under the text on phones.",
  },
  {
    path: "/docs/components/accordion",
    title: "Accordion — Glass Orbit",
    description:
      "A React accordion for questions, filters and settings: glass, solid or plain, one or several open, with a smooth height animation. Built on Base UI.",
  },
  {
    path: "/docs/components/collapsible",
    title: "Collapsible — Glass Orbit",
    description:
      "One trigger that shows or hides more content inside a card or a form, with a label for each state. Built on Base UI Collapsible.",
  },
  {
    path: "/docs/components/date-range-picker",
    title: "Date Range Picker — Glass Orbit",
    description:
      "Pick a period for a report: quick picks and two months on desktop, one month in a bottom sheet on phones. Nothing is saved until Apply.",
  },
  {
    path: "/docs/components/month-picker",
    title: "Month Picker — Glass Orbit",
    description:
      "A React field for a month and year, with a bottom sheet on phones and a panel on desktop, and a MonthGrid to place on a page.",
  },
  {
    path: "/docs/components/time-field",
    title: "Time Field — Glass Orbit",
    description:
      "A time field you type as 0930, with an optional list of times on desktop and the device's own time picker on phones. The value is always HH:mm.",
  },
  {
    path: "/docs/components/number-field",
    title: "Number Field — Glass Orbit",
    description:
      "A React number field with large minus and plus buttons, a unit, limits and decimals in the user's language. For quantities, weights and percentages.",
  },
  {
    path: "/docs/components/toggle-group",
    title: "Toggle Group — Glass Orbit",
    description:
      "Buttons joined in one strip for switching a view or picking options: icons, text or both, one choice or several.",
  },
  {
    path: "/docs/components/chip",
    title: "Chip — Glass Orbit",
    description:
      "Filter chips with a check mark and count, removable chips for active filters, and one row that scrolls sideways on phones.",
  },
  {
    path: "/docs/components/multi-select",
    title: "Multi Select — Glass Orbit",
    description:
      "Choose several options from a searchable list, shown as chips: a bottom sheet with Clear all and Done on phones, a list on desktop.",
  },
  {
    path: "/docs/components/tag-input",
    title: "Tag Input — Glass Orbit",
    description:
      "A React text field that collects free words as tags: Enter or a comma adds one, pasted lists are split and duplicates are flagged.",
  },
  {
    path: "/docs/components/stepper",
    title: "Stepper — Glass Orbit",
    description:
      "Split a long form into steps: a row of steps on desktop, \"Step 2 of 4\" with a progress bar and fixed Back and Next buttons on phones.",
  },
  {
    path: "/docs/components/avatar",
    title: "Avatar — Glass Orbit",
    description:
      "A React avatar that shows a photo, then initials, then an icon, with a tint from the name, a status mark and groups.",
  },
  {
    path: "/docs/components/separator",
    title: "Separator — Glass Orbit",
    description:
      "A thin line between content, horizontal or vertical, with optional text that screen readers can read.",
  },
  {
    path: "/docs/components/spinner",
    title: "Spinner — Glass Orbit",
    description:
      "A small loading ring with a label for screen readers, a delay so quick loads do not flash, and a centred layout for whole areas.",
  },
  {
    path: "/docs/haptics",
    title: "Haptics test — Glass Orbit",
    description: "Test phone vibration in the browser: see if navigator.vibrate works, buzz on tap and on drag, and find out why a phone does not vibrate.",
  },
];

export const notFoundMeta: PageMeta = {
  path: "/404",
  title: "Page not found — Glass Orbit",
  description: "This page does not exist. Browse the Glass Orbit docs instead.",
};

export function getPageMeta(path: string): PageMeta {
  const clean = path.replace(/[?#].*$/, "").replace(/\/$/, "") || "/";
  return pages.find((p) => p.path === clean) ?? notFoundMeta;
}

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** The <head> tags for one page, as an HTML string. */
export function renderHead(meta: PageMeta): string {
  const isNotFound = meta === notFoundMeta;
  const url = `${SITE_URL}${meta.path === "/" ? "/" : meta.path}`;
  const image = `${SITE_URL}${OG_IMAGE}`;
  const tags = [
    `<title>${escape(meta.title)}</title>`,
    `<meta name="description" content="${escape(meta.description)}" />`,
    isNotFound
      ? `<meta name="robots" content="noindex" />`
      : `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${escape(meta.title)}" />`,
    `<meta property="og:description" content="${escape(meta.description)}" />`,
    isNotFound ? "" : `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escape(meta.title)}" />`,
    `<meta name="twitter:description" content="${escape(meta.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
  ];
  return tags.filter(Boolean).join("\n    ");
}
