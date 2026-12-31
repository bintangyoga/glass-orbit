/** The docs navigation: groups in the left sidebar, the breadcrumb and the previous/next links. */
export interface NavItem {
  title: string;
  href: string;
}

export interface NavGroup {
  /** Empty for the first group, which shows without a heading. */
  title: string;
  items: NavItem[];
}

const component = (title: string, slug: string): NavItem => ({
  title,
  href: `/docs/components/${slug}`,
});

export const navGroups: NavGroup[] = [
  {
    title: "",
    items: [{ title: "Introduction", href: "/docs" }],
  },
  {
    title: "Get Started",
    items: [
      { title: "Installation", href: "/docs/installation" },
      { title: "Web View", href: "/docs/web-view" },
      { title: "Haptics test", href: "/docs/haptics" },
      { title: "AI Agents", href: "/docs/ai-agents" },
    ],
  },
  {
    title: "Customization",
    items: [
      { title: "Theming", href: "/docs/theming" },
      { title: "Motion", href: "/docs/motion" },
      { title: "Icons", href: "/docs/icons" },
      { title: "Illustrations", href: "/docs/illustrations" },
    ],
  },
  {
    title: "Forms",
    items: [
      component("Checkbox", "checkbox"),
      component("Chip", "chip"),
      component("Color Picker", "color-picker"),
      component("Combobox", "combobox"),
      component("Currency Input", "currency-input"),
      component("Date Picker", "date-picker"),
      component("Date Range Picker", "date-range-picker"),
      component("Field", "field"),
      component("File Upload", "file-upload"),
      component("Image Upload", "image-upload"),
      component("Input", "input"),
      component("Input Group", "input-group"),
      component("Month Picker", "month-picker"),
      component("Multi Select", "multi-select"),
      component("Number Field", "number-field"),
      component("OTP Field", "otp-field"),
      component("Radio Group", "radio-group"),
      component("Select", "select"),
      component("Switch", "switch"),
      component("Tag Input", "tag-input"),
      component("Textarea", "textarea"),
      component("Time Field", "time-field"),
      component("Toggle Group", "toggle-group"),
    ],
  },
  {
    title: "Components",
    items: [
      component("Accordion", "accordion"),
      component("Alert", "alert"),
      component("App Shell", "app-shell"),
      component("Avatar", "avatar"),
      component("Badge", "badge"),
      component("Bottom Navigation", "bottom-navigation"),
      component("Breadcrumb", "breadcrumb"),
      component("Bulk Action Bar", "bulk-action-bar"),
      component("Button", "button"),
      component("Calendar", "calendar"),
      component("Card", "card"),
      component("Chart", "chart"),
      component("Choice Grid", "choice-grid"),
      component("Collapsible", "collapsible"),
      component("Comparison List", "comparison-list"),
      component("Description List", "description-list"),
      component("Empty State", "empty-state"),
      component("List", "list"),
      component("Page Header", "page-header"),
      component("Pagination", "pagination"),
      component("Print", "print"),
      component("Progress", "progress"),
      component("Separator", "separator"),
      component("Skeleton", "skeleton"),
      component("Spinner", "spinner"),
      component("Stat Card", "stat-card"),
      component("Stepper", "stepper"),
      component("Table", "table"),
      component("Tabs", "tabs"),
      component("Timeline", "timeline"),
      component("Video Player", "video-player"),
    ],
  },
  {
    title: "Overlays",
    items: [
      component("Confirm Dialog", "confirm-dialog"),
      component("Dialog", "dialog"),
      component("Dropdown Menu", "dropdown-menu"),
      component("Help Hint", "help-hint"),
      component("Image Preview", "image-preview"),
      component("Popover", "popover"),
      component("Responsive Sheet", "responsive-sheet"),
      component("Toast", "toast"),
      component("Tooltip", "tooltip"),
    ],
  },
];

const flat = navGroups.flatMap((group) => group.items.map((item) => ({ ...item, group: group.title })));

/** Drops a trailing slash so "/docs/" and "/docs" match. */
export function normalizePath(pathname: string) {
  return pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
}

/** Where a page sits in the navigation: its group, and the pages before and after it. */
export function findNav(pathname: string) {
  const path = normalizePath(pathname);
  const index = flat.findIndex((item) => item.href === path);
  if (index === -1) return undefined;
  return {
    item: flat[index],
    group: flat[index].group,
    prev: index > 0 ? flat[index - 1] : undefined,
    next: index < flat.length - 1 ? flat[index + 1] : undefined,
  };
}
