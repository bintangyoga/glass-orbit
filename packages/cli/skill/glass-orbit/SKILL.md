---
name: glass-orbit
description: Build and change UI with glass-orbit, the glass-style, mobile-first React component library (Base UI, CVA and Tailwind CSS) that the glass-orbit CLI copies into this project. Use it when adding, composing, theming or fixing glass-orbit components (Button, Card, Dialog, Select, Table, Toast, DatePicker, illustrations and the rest), when the project has a glass-orbit.json file or a components/glass-orbit folder, or when asked to build screens, forms, sheets or empty states in an app that uses glass-orbit.
metadata:
  version: "0.26.0"
  generated-by: glass-orbit
---

# glass-orbit

glass-orbit is a set of React components with a glass look, built mobile first: overlays are bottom sheets on phones and modals or menus from 768px up, with the same code. The CLI copies each component's source into this project, so the code is the project's own and can be edited. Components are built on Base UI, CVA and Tailwind CSS, and every colour comes from `--orbit-*` CSS variables.

This skill was generated from glass-orbit 0.26.0. Its files are rewritten when the skill is updated, so keep project notes elsewhere.

## Before you write UI

1. Read `glass-orbit.json` at the project root (`orbit-ui.json` in older projects). `aliases.components` is where components live and how to import them, `aliases.utils` is the `cn()` helper, `tailwind.css` is the global CSS file with the theme.
2. Look in the components folder for what is already there, and import from it with the project's alias. The examples in this skill use the default alias, `@/components/glass-orbit/<file>`: swap it for the project's own.
3. When a component is missing, add it with the CLI rather than writing it by hand. It also adds the parts it depends on, installs npm packages and appends the CSS it needs:

   ```bash
   npx glass-orbit add dialog select
   npx glass-orbit list          # every component, with a one-line description
   ```

4. To update a component the project already has, run `npx glass-orbit@latest add <name> --overwrite`. It replaces the file, local edits included, so check `git diff` afterwards and put back any changes the project made on purpose.
5. Read the component's reference file (table below) before using it: it has every example and prop from the docs.

## Rules that keep it looking right

- **Mobile first.** Build for a phone first. Dialog, DropdownMenu, Select, Popover, DatePicker and ColorPicker switch form at 768px by themselves (sheet on phones; modal, menu or popover on desktop). Use the `layout` prop only to force one form (`"sheet"`, or the desktop form). Table stacks rows into cards on phones; Pagination shows "2 / 8" on phones.
- **Compose the parts.** Components are small parts, like shadcn/ui: `Card`, `CardHeader`, `CardTitle`, `CardContent`, `CardFooter`. Every part takes `className` (merged with `cn()`) and carries a `data-slot` to style it by.
- **Render prop, not asChild.** Base UI parts take `render` to become another element: `<DialogTrigger render={<Button />}>Open</DialogTrigger>`, `<Button render={<a href="/x" />}>Link</Button>`.
- **Colours from variables only.** Use `var(--orbit-primary)`, `var(--orbit-muted-foreground)`, `var(--orbit-border)` and the rest; no hex colours or Tailwind palette colours in components. To rebrand, set `--orbit-brand` after the theme block, or run `npx glass-orbit theme apply <file>.json`. Light and dark both come from the theme.
- **Glass is built in.** Buttons have a glass gradient and shine and surfaces are frosted glass with a thin border. Do not add shadows or gradients of your own on top. For an opaque surface use the component's own option (most take `variant="solid"`, BottomNavigation takes `glass={false}`).
- **Touch first.** Keep tap targets at least 44px tall on phones, and text fields at 16px text so iOS does not zoom. Give icon-only buttons an `aria-label`, and give every `DialogContent` a `DialogTitle`.
- **Motion.** Animations use the `--orbit-ease-*` and `--orbit-duration-*` variables and respect reduced motion; reuse them for anything you animate next to a component.
- **Web views and PWAs.** Add the `webview` item and mount `<WebViewSetup />` once near the root; sheets then respect the safe area and the on-screen keyboard. See the Web View guide.
- **Leave the CSS blocks alone.** The theme block and the blocks that `add` appends to the global CSS start with a marker comment the CLI looks for. Override variables after them instead of editing them.

## Components

65 items. Add any of them with `npx glass-orbit add <name>`.

| Add | What it is | Main exports | Reference |
| --- | --- | --- | --- |
| `accordion` | A list of headers that open and close, on a glass card or plain on the page | `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionTitle`, `AccordionHint`, `AccordionPanel`, … | [accordion.md](references/components/accordion.md) |
| `alert` | A message in the page: info, success, warning or error, with an optional action | `Alert`, `AlertTitle`, `AlertDescription`, `AlertAction`, `alertVariants` | [alert.md](references/components/alert.md) |
| `app-shell` | Dashboard frame: sidebar with submenus that folds to icons on desktop, a drawer on mobile | `AppShell`, `AppShellBody`, `AppShellHeader`, `AppShellMain`, `Sidebar`, `SidebarCollapseButton`, … | [app-shell.md](references/components/app-shell.md) |
| `avatar` | A photo, then initials, then an icon, with a status mark and groups | `Avatar`, `AvatarImage`, `AvatarFallback`, `AvatarStatus`, `AvatarGroup`, `AvatarGroupCount`, … | [avatar.md](references/components/avatar.md) |
| `badge` | Small glass status label | `Badge`, `badgeVariants` | [badge.md](references/components/badge.md) |
| `bottom-navigation` | Tab bar at the bottom of the phone screen, safe-area aware, hidden on desktop | `BottomNavigation`, `BottomNavigationItem`, `BottomNavigationIcon`, `BottomNavigationLabel`, `BottomNavigationBadge`, `BottomNavigationSpacer`, … | [bottom-navigation.md](references/components/bottom-navigation.md) |
| `breadcrumb` | A trail of links that folds its middle into a menu, one back link on phones | `Breadcrumb`, `BreadcrumbItem`, `foldLevels` | [breadcrumb.md](references/components/breadcrumb.md) |
| `bulk-action-bar` | Actions for selected table rows: bottom bar on mobile, floating pill on desktop | `BulkActionBar`, `focusFirstAvailable` | [bulk-action-bar.md](references/components/bulk-action-bar.md) |
| `button` | Glass gradient button with a render prop | `Button`, `buttonVariants` | [button.md](references/components/button.md) |
| `calendar` | Month grid for one day or a range, with keyboard support and Intl names, no date library | `PLACEHOLDER_MONTH`, `Calendar`, `RangeCalendar`, `startOfDay`, `addDays`, `addMonths`, … | [calendar.md](references/components/calendar.md) |
| `card` | Glass surface with header, content and footer parts | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, … | [card.md](references/components/card.md) |
| `chart` | SVG area, line and bar charts, bar list, sparkline and gauge, no chart library | `AreaChart`, `LineChart`, `BarChart`, `BarList`, `Sparkline`, `Gauge`, … | [chart.md](references/components/chart.md) |
| `checkbox` | Checkbox and checkbox group, with an indeterminate state | `Checkbox`, `CheckboxGroup`, `checkboxVariants` | [checkbox.md](references/components/checkbox.md) |
| `chip` | Filter chips with a check mark and count, removable chips, and a row that scrolls on phones | `ChipGroup`, `Chip`, `ChipList`, `RemovableChip`, `hiddenSides`, `focusAfterRemove`, … | [chip.md](references/components/chip.md) |
| `choice-grid` | Pick one option from cards with an icon, a title and a short example, two columns on phones | `ChoiceGrid`, `ChoiceGridItem` | [choice-grid.md](references/components/choice-grid.md) |
| `collapsible` | One trigger and one panel, for showing more inside a card or a form | `Collapsible`, `CollapsibleTrigger`, `CollapsiblePanel`, `collapsibleTriggerVariants` | [collapsible.md](references/components/collapsible.md) |
| `color-picker` | Glass colour picker: area, hue, hex/RGB, eyedropper, swatches; sheet on mobile | `ColorPicker`, `ColorPickerTrigger`, `ColorPickerSwatchTrigger`, `ColorPickerContent`, `ColorPickerArea`, `ColorPickerHue`, … | [color-picker.md](references/components/color-picker.md) |
| `combobox` | Select with a search box for long lists: sheet on mobile, list on desktop | `Combobox`, `ComboboxContent`, `ComboboxEmpty`, `ComboboxGroup`, `ComboboxGroupLabel`, `ComboboxItem`, … | [combobox.md](references/components/combobox.md) |
| `comparison-list` | Ranked rows with a bar and the earlier period's value, each row tappable | `ComparisonList` | [comparison-list.md](references/components/comparison-list.md) |
| `confirm-dialog` | Asks before something happens: bottom sheet on mobile, small modal on desktop, waits for a Promise | `ConfirmDialog`, `ConfirmDialogTrigger`, `ConfirmDialogContent`, `ConfirmDialogHeader`, `ConfirmDialogIcon`, `ConfirmDialogTitle`, … | [confirm-dialog.md](references/components/confirm-dialog.md) |
| `currency-input` | Money field: thousands grouped as you type (Rp 1.250.000), value kept as a whole number | `CurrencyInput`, `groupSeparator`, `formatCurrencyNumber`, `parseCurrencyInput`, `readCurrencyEdit`, `decimalMarks`, … | [currency-input.md](references/components/currency-input.md) |
| `date-picker` | Date field with a calendar sheet on mobile, panel on desktop | `DatePicker`, `DatePickerTrigger`, `DatePickerContent`, `DatePickerCalendar`, `DatePickerPresets`, `DatePickerPreset`, … | [date-picker.md](references/components/date-picker.md) |
| `date-range-picker` | Period field: quick picks and two months in a panel on desktop, one month in a sheet on mobile, saved with Apply | `DateRangePicker`, `DateRangePickerTrigger`, `DateRangePickerContent`, `DateRangePickerPresets`, `DateRangePickerPreset`, `DateRangePickerCalendar`, … | [date-range-picker.md](references/components/date-range-picker.md) |
| `description-list` | Labels with their values, in rows, side by side or as totals, with copy buttons | `DescriptionList`, `DescriptionItem`, `DescriptionTerm`, `DescriptionDetails`, `descriptionListVariants` | [description-list.md](references/components/description-list.md) |
| `dialog` | Bottom sheet on mobile, modal or side drawer on desktop, swipe down to close | `DialogCloseContext`, `Dialog`, `DialogTrigger`, `DialogPortal`, `DialogOverlay`, `DialogContent`, … | [dialog.md](references/components/dialog.md) |
| `dropdown-menu` | Action sheet on mobile, anchored menu on desktop | `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup`, … | [dropdown-menu.md](references/components/dropdown-menu.md) |
| `empty-state` | What an empty list or a search with no results shows, with an illustration and actions | `EmptyState` | [empty-state.md](references/components/empty-state.md) |
| `field` | Label, hint and error linked to a control for screen readers | `Field`, `FieldContent`, `FieldItem`, `FieldSet`, `FieldLegend`, `FieldLabel`, … | [field.md](references/components/field.md) |
| `file-upload` | Upload files of any type with progress, cancel and retry, built from parts and a headless hook | `FileUpload`, `FileUploadDropzone`, `FileUploadTrigger`, `FileUploadList`, `FileUploadError`, `FileUploadItem`, … | [file-upload.md](references/components/file-upload.md) |
| `help-hint` | A small ? next to a label that opens one or two sentences, on phones too | `HelpHint`, `HelpHintTrigger`, `HelpHintContent` | [help-hint.md](references/components/help-hint.md) |
| `illustration` | 32 recolourable spot illustrations with mini spots, 5 more scenes each, keywords and search, for empty states, dialogs and status | `Illustration`, `illustrationAccents`, `illustrationScenes`, `illustrations`, `searchIllustrations`, `illustrationToSvg`, … | [illustrations.md](references/illustrations.md) |
| `image-preview` | Look at an image or gallery full screen: swipe, pinch and pull down to close on phones, arrows and zoom on desktop | `ImagePreview`, `ImagePreviewTrigger`, `ImagePreviewContent`, `ImagePreviewHandle`, `ImagePreviewHeader`, `ImagePreviewCounter`, … | [image-preview.md](references/components/image-preview.md) |
| `image-upload` | Photos with preview, remove and reorder: tap to pick on mobile, drop and drag on desktop | `ImageUpload`, `acceptsFile`, `validateImageFiles`, `moveItem`, `createImageItems`, `rejectionMessages` | [image-upload.md](references/components/image-upload.md) |
| `input` | Text field sized for touch, no zoom on iOS | `Input`, `inputVariants` | [input.md](references/components/input.md) |
| `input-group` | Text, icons and buttons inside one field, with a ready-made search, password and copy field | `InputGroup`, `InputGroupAddon`, `InputGroupText`, `InputGroupButton`, `InputGroupInput`, `SearchField`, … | [input-group.md](references/components/input-group.md) |
| `list` | Rows with media, a title and actions, each a link, a button or plain | `List`, `ListGroup`, `ListLabel`, `Item`, `ItemMedia`, `ItemContent`, … | [list.md](references/components/list.md) |
| `month-picker` | Month and year field with a sheet on mobile, panel on desktop, and MonthGrid for on a page | `MonthGrid`, `MonthPicker`, `MonthPickerTrigger`, `MonthPickerContent`, `MonthPickerGrid`, `MonthPickerFooter`, … | [month-picker.md](references/components/month-picker.md) |
| `multi-select` | Choose several from a searchable list, shown as chips: sheet on mobile, list on desktop | `MultiSelect`, `MultiSelectContent`, `MultiSelectEmpty`, `MultiSelectField`, `MultiSelectGroup`, `MultiSelectGroupLabel`, … | [multi-select.md](references/components/multi-select.md) |
| `number-field` | A number with minus and plus buttons and a unit, for quantities, weights and percentages | `NumberField`, `NumberFieldDecrement`, `NumberFieldInput`, `NumberFieldUnit`, `NumberFieldIncrement`, `hasDecimals` | [number-field.md](references/components/number-field.md) |
| `otp-field` | One box per digit for sign-in and 2FA codes, paste and autofill | `OTPField` | [otp-field.md](references/components/otp-field.md) |
| `page-header` | Breadcrumb, title with status, description and actions at the top of a page | `PageHeader`, `PageHeaderContent`, `PageHeaderTitle`, `PageHeaderDescription`, `PageHeaderActions` | [page-header.md](references/components/page-header.md) |
| `pagination` | Page links with touch-sized buttons and a page range helper | `Pagination`, `PaginationContent`, `PaginationItem`, `PaginationLink`, `PaginationPrevious`, `PaginationNext`, … | [pagination.md](references/components/pagination.md) |
| `popover` | Bottom sheet on mobile, glass panel by its trigger on desktop | `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverHeader`, `PopoverTitle`, `PopoverDescription`, … | [popover.md](references/components/popover.md) |
| `print` | Print layouts at real size: code cards, packing slips and shipping labels, with a preview | `MM_TO_PX`, `PrintArea`, `PrintAvoidBreak`, `PrintGrid`, `PrintPage`, `resolvePageSize`, … | [print.md](references/components/print.md) |
| `progress` | Progress bar and ring built from parts, with an indeterminate state and size and tone options | `Progress`, `ProgressTrack`, `ProgressIndicator`, `ProgressLabel`, `ProgressValue`, `ProgressCircle` | [progress.md](references/components/progress.md) |
| `radio-group` | Pick one option, with arrow-key navigation | `RadioGroup`, `RadioGroupItem`, `radioVariants` | [radio-group.md](references/components/radio-group.md) |
| `responsive-sheet` | Old name for dialog, kept so existing imports work | `ResponsiveSheet`, `ResponsiveSheetTrigger`, `ResponsiveSheetContent`, `ResponsiveSheetHeader`, `ResponsiveSheetFooter`, `ResponsiveSheetTitle`, … | [responsive-sheet.md](references/components/responsive-sheet.md) |
| `select` | Pick one option: sheet with big rows on mobile, list on desktop | `Select`, `SelectGroup`, `SelectValue`, `SelectTrigger`, `SelectContent`, `SelectItem`, … | [select.md](references/components/select.md) |
| `separator` | A thin line, horizontal or vertical, with optional text in it | `Separator` | [separator.md](references/components/separator.md) |
| `skeleton` | Loading placeholders with a soft shimmer, still with reduced motion | `Skeleton`, `SkeletonText`, `skeletonVariants` | [skeleton.md](references/components/skeleton.md) |
| `spinner` | The ring from Button on its own, with a label, a delay and a centred layout | `Spinner`, `spinnerVariants` | [spinner.md](references/components/spinner.md) |
| `stat-card` | One number with its change since the period before, two to a row on mobile | `StatCard`, `StatCardGrid`, `percentChange`, `formatPercentChange`, `estimateValueWidth` | [stat-card.md](references/components/stat-card.md) |
| `stepper` | Steps of a long form: a row on desktop, step 2 of 4 with a progress bar on phones | `Stepper`, `StepperList`, `StepperItem`, `StepperTitle`, `StepperDescription`, `StepperPanel`, … | [stepper.md](references/components/stepper.md) |
| `switch` | On/off toggle sized for touch, with a sliding thumb | `Switch`, `switchVariants` | [switch.md](references/components/switch.md) |
| `table` | Composable table that folds rows, stacks into cards or scrolls on mobile | `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, … | [table.md](references/components/table.md) |
| `tabs` | Swipeable glass segmented tabs | `Tabs`, `TabsList`, `TabsTrigger`, `TabsCount`, `TabsContent`, `tabsListVariants` | [tabs.md](references/components/tabs.md) |
| `tag-input` | Text field that collects free words as tags: Enter or a comma adds, pasted lists are split | `TagInput`, `splitTags`, `addTags` | [tag-input.md](references/components/tag-input.md) |
| `textarea` | Multi-line text field, no zoom on iOS, optional auto-resize | `Textarea`, `textareaVariants` | [textarea.md](references/components/textarea.md) |
| `time-field` | A time typed as 0930, with an optional list; the phone's own time picker on phones. The value is always HH:mm. | `TimeField`, `TimeFieldInput`, `TimeFieldList`, `parseTime`, `isTimeInRange`, `timeOptions`, … | [time-field.md](references/components/time-field.md) |
| `timeline` | Step-by-step history of an order or a code, with done, current, upcoming and failed steps | `Timeline`, `TimelineDescription`, `TimelineItem`, `TimelineTime`, `TimelineTitle` | [timeline.md](references/components/timeline.md) |
| `toast` | toast() from anywhere, stacked glass notifications | `Toaster`, `ToastProvider`, `ToastViewport`, `ToastItem`, `toast`, `toastManager`, … | [toast.md](references/components/toast.md) |
| `toggle-group` | Buttons joined in one strip: icons, text or both, one choice or several | `ToggleGroup`, `ToggleGroupItem`, `toggleGroupVariants`, `toggleGroupItemVariants` | [toggle-group.md](references/components/toggle-group.md) |
| `tooltip` | Glass hint for icon buttons: hover, focus, or press and hold on touch | `Tooltip`, `TooltipProvider`, `TooltipTrigger`, `TooltipContent`, `TooltipShortcut` | [tooltip.md](references/components/tooltip.md) |
| `video-player` | A video with glass controls: timeline, subtitles, speed, picture in picture and full screen, on Video.js 10 | `VideoPlayer`, `VideoPlayerControls`, `VideoPlayerPlayButton`, `VideoPlayerMuteButton`, `VideoPlayerVolume`, `VideoPlayerTime`, … | [video-player.md](references/components/video-player.md) |
| `webview` | Safe area, keyboard-aware viewport height, web view detection, status bar and scroll lock helpers | `WebViewSetup`, `SafeArea`, `StatusBarSpacer`, `detectWebView`, `useWebView`, `setSafeAreaInsets`, … | [web-view.md](references/web-view.md) |

## Guides

| Guide | Read it for |
| --- | --- |
| [Introduction](references/introduction.md) | Glass Orbit is a collection of glass-style React components you copy into your app. Built mobile first, fully customizable with your own themes. |
| [Installation](references/installation.md) | Add Glass Orbit to a React app with Tailwind CSS. The CLI copies each component into your project, so you own the code. |
| [Web View](references/web-view.md) | Helpers for apps shown inside a native web view, an in-app browser like Instagram or TikTok, or an installed PWA: safe areas for the notch and status bar, a screen height that follows the keyboard, web view detection, theme color and a scroll lock that holds on iOS. |
| [Theming](references/theming.md) | Glass Orbit uses CSS variables for full color customization. Rebrand with one variable, or create your own theme with a JSON file. |
| [Motion](references/motion.md) | Glass Orbit moves calmly by default. Switch to the bouncy preset for a small overshoot that settles, or tune each animation with CSS variables. Closing always stays quick. |
| [Icons](references/icons.md) | Glass Orbit has no icon set of its own. For animated icons, use iconimotion: icons that draw in and move a little on hover, with pure CSS. They take the colour of the text around them, so they fit every glass-orbit component in light and dark mode. |
| [Illustrations](references/illustrations.md) | 32 illustrations for empty states, dialogs, onboarding and status moments, each with a mini spot for small places and more scenes of the same subject. Each one can move, and you control when and how fast. Search, pick an accent, then copy the SVG or download it. |
| [Haptics test](references/haptics.md) | Check if your phone vibrates, and why not. Built for the haptic prop on the charts. |

## Styles and helpers

These come along with the components that need them; you rarely add them yourself.

- `utils`: cn() class merging helper
- `motion`: Keyframes for sheets, modals and menus

## Keeping this skill current

`npx glass-orbit skill` installs or updates this skill to the CLI's version, and `npx glass-orbit add` updates it when it is older than the CLI. `npx glass-orbit skill remove` takes it out and stops `add` from putting it back. Docs: https://orbit.bintangyoga.dev/docs/ai-agents
