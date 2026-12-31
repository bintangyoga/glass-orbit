# Changelog

All notable changes to the `glass-orbit` CLI and its components are listed here.
Versions follow [Semantic Versioning](https://semver.org/) (before 1.0, a minor
version can contain breaking changes).

## Unreleased

### Upgrading from 0.26

1. Cards lose their shadow only in the files you update. Save your own edits first, then run
   `npx glass-orbit@latest add card app-shell --overwrite`, which also replaces your copies of
   `collapsible`, `popover`, `skeleton` and `tooltip`. Stat Card follows Card, no update needed.
2. To keep files you edited, add the CSS from
   https://orbit.bintangyoga.dev/docs/components/card#remove-shadow to your global CSS instead.
3. To keep the shadow after updating, set `--orbit-card-shadow: 25%` in `:root`.

### Changed

- Changed (GORB-41): Card, Stat Card, and the floating sidebar and inset page of App Shell have no drop shadow by default; the border sets them apart from the page. `--orbit-card-shadow` turns it on, for the whole app or one card, and `25%` is the shadow they had. The light line along the top of a glass card and the focus ring stay, and so do the shadows of dialogs, menus, popovers and the phone drawer.

## 0.26.0 (2026-12-31)

Two new components: Image Preview and Video Player.

### Upgrading from 0.25

1. Save your own edits first, then add what you need: `npx glass-orbit@latest add image-preview video-player`.
   For `onPreview`, also update Image Upload: `npx glass-orbit@latest add image-upload --overwrite`.
2. `video-player` needs the new Popover. If the CLI asks to overwrite `popover.tsx`, say yes: with the
   old one the player does not pass the type check, and its settings do not show in full screen.
   `video-player` also brings `button`, `radio-group`, `spinner` and `toggle-group`, and `image-preview`
   brings `spinner`. The CLI asks before it replaces a copy that is different; `--overwrite` does not ask.
3. Each new component installs one npm package: `yet-another-react-lightbox` for `image-preview` and
   `@videojs/react` (React 18 or 19) for `video-player`. `video-player` also adds a small block to your
   global CSS.
4. Nothing to do for the theme, and components you do not update stay as they are.

### New components

- New (GORB-38): Image Preview opens an image or a gallery over the whole screen. On phones people swipe between images, pinch or double tap to zoom, and pull down to close; from 768px up there are arrows, a zoom toolbar and the mouse wheel. It has thumbnails, a caption, an optional download button, and loading and failed states, all as parts you can arrange yourself. `glass-orbit add image-preview` also installs `yet-another-react-lightbox` (MIT), which does the swiping and zooming; no other component uses it.
- New (GORB-39): `video-player`, a video with glass controls on Video.js 10: timeline, volume, WebVTT subtitles, speed, picture in picture and full screen, with loading and failed states and 16:9, 9:16 and 1:1 shapes. A narrow player has a big play button and a settings sheet. `add video-player` installs `@videojs/react`; no other component uses it.

### New options

- New (GORB-38): `onPreview` on Image Upload makes each photo a button, to open it in Image Preview or anywhere else. Without it nothing changes.
- New (GORB-39): `PopoverContent` takes `container`, the element the panel is added to, so a popover also shows inside a full screen element.

## 0.25.0 (2026-12-27)

A fuller App Shell sidebar, grey read-only fields, and fixes to Currency Input, Combobox and Multi Select.

### Upgrading from 0.24

1. Save your own edits first, then update the components you use, for example
   `npx glass-orbit@latest add app-shell input currency-input combobox multi-select --overwrite`.
   `app-shell` now also adds `collapsible`, `popover`, `skeleton` and `tooltip`, and `--overwrite`
   replaces your copies of those too.
2. Nothing to do for the theme or your global CSS: `--orbit-field-readonly` and `--orbit-field-hover`
   are optional.
3. Look for these in your app:
   - Ctrl+B, or Cmd+B on a Mac, now folds the App Shell sidebar. If your app uses those keys itself,
     set `shortcut={false}` on `Sidebar`.
   - Currency Input reads the decimal mark of its locale as the start of decimals, which are not part
     of the value: "12,50" typed in an id-ID field is 12, and "1,250,000" typed by hand there is 1.
     Pasting "1,250,000" still gives 1250000.
   - Copy Field is always read-only, so it is now always grey.

### New options

- New (GORB-36): the App Shell sidebar has submenus (`SidebarSub`, `SidebarSubTrigger`, `SidebarSubContent`, `SidebarSubItem`), which open in a panel beside the icon while the sidebar is folded, an action on an item (`SidebarItemRow`, `SidebarItemAction`) or on a group's label (`SidebarGroupAction`), `SidebarItemSkeleton` while the menu loads, and `SidebarRail`, which folds the sidebar with a click on its edge.
- New (GORB-36): `Sidebar` in App Shell takes `variant` ("sidebar", "floating" or "inset") and `side` ("left" or "right"; the phone drawer comes from the same side). Without them it looks as before.

### Changed

- Changed (GORB-36): Ctrl+B, or Cmd+B on a Mac, folds the App Shell sidebar and opens the drawer on phones. `shortcut={false}` on `Sidebar` turns it off, another letter changes it. The collapse button now shows a Tooltip with the keys. `app-shell` brings `collapsible`, `popover`, `skeleton` and `tooltip` along.
- Changed (GORB-35): read-only fields are grey like disabled ones but keep their normal text and border, and the border of a field gets a little darker on hover (lighter in dark mode). This covers Input, Currency Input, Textarea, Select, Combobox, Multi Select, OTP Field, Input Group, Search Field, Password Field, Copy Field, Number Field, Time Field and Tag Input; the date, month, date range and color pickers have no read-only state and take the hover. `--orbit-field-readonly` and `--orbit-field-hover` change them, and `--orbit-field-hover: 0%` turns the hover off.

### Fixed

- Fixed (GORB-32): Currency Input no longer adds typed decimals to the amount. "12,50" (id-ID) or "12.50" (en-US) is 12, not 1250: the decimals show while people type and go when the field loses focus.
- Fixed (GORB-32): Combobox and Multi Select close when the sheet on phones is pulled down by its grab bar or title, like Dialog and Popover. `swipeToClose={false}` turns it off.

### Docs

- Changed (GORB-33): the cards orbiting on the landing page are nearly solid with a soft gloss, and the orbit lines pass behind them instead of across their text.

## 0.24.0 (2026-12-22)

23 new components, a side drawer for Dialog, and fixes to most of the others.

### Upgrading from 0.23

1. Save your own edits first, then update the components you use in one go, for example
   `npx glass-orbit@latest add button field input select dialog table --overwrite`. New components
   build on the new versions of older ones (`date-range-picker` needs the new `calendar`), so let
   the CLI overwrite those too when it asks.
2. Nothing to do for the theme or your global CSS: the new `--orbit-field*` variables are optional.
3. Look for these in your code:
   - A Combobox in a form posts the item's `value` or `id`, not the item as JSON, and Enter picks
     the first match while typing.
   - Fields are near white in the light theme. A `bg-*` or `border-*` colour class on a field no
     longer reaches dark mode; use `--orbit-field` and `--orbit-field-border`.
   - `columns` on `StatCardGrid` is now the most cards per row.
   - A Toast closes when its action is pressed; call `event.preventDefault()` in `onClick` to keep
     it open.
   - Print takes a custom size as given; add `orientation="portrait"` if a wide size has to be
     turned to portrait.

### Changed

- Changed (GORB-19): the active primary tab has the same top and bottom shine lines as the primary button.
- Changed (GORB-24): Combobox highlights the first match while typing, so Enter picks it (`autoHighlight={false}` turns it off), and a form gets the item's `value` or `id` instead of the whole item as JSON (`itemToStringValue` changes it).
- Changed (GORB-24): Print uses a custom `{ width, height }` as given. Before, a wide size was turned to portrait; set `orientation="portrait"` to keep that.
- Changed (GORB-24): pressing a Toast action closes it, unless `onClick` calls `event.preventDefault()`. Toast takes its desktop form at 768px instead of 640px.
- Changed (GORB-28): Input, Textarea, Select, Combobox, Date Picker, Color Picker, Currency Input and OTP Field are near white with a clearer border in the light theme, and grey with muted text while disabled instead of faded. `--orbit-field`, `--orbit-field-border`, `--orbit-field-disabled` and `--orbit-field-disabled-border` change the look. A `bg-*` or `border-*` colour class on a field no longer reaches dark mode: set `--orbit-field` or `--orbit-field-border` there.

### New options

- New (GORB-24): Table can be sorted and selected on phones with `layout="stack"` and `"collapse"`: `TableMobileToolbar`, `TableSelectAll`, `TableSortMenu` and `TableSortItem`. `table` now brings `dropdown-menu` along.
- New (GORB-25): Pagination: `pageCount` on `PaginationContent` shows previous, "2 / 8", next on phones, so it fits the screen.
- New (GORB-25): `indexLabel` names the label column of the Chart data table for screen readers, and `CardTitle` takes `render` to set the heading level of a Card.
- New (GORB-28): `Button` has `variant="link"`, and `Tabs` has `TabsCount`, a count after the label that shows "99+" above `max` and is read out in full.
- New (GORB-29): `Dialog` has `layout="drawer"`: a full-height panel on the right or left edge from 768px up, the same bottom sheet on phones. `size` sets 320, 420 or 600px, `--orbit-drawer-overlay` the dimming, and `modal={false}` leaves the page next to it usable.

### Fixed

- Fixed (GORB-24): Currency Input no longer reads pasted decimals as part of the number: "Rp 1.250.000,00" and "1,250,000.00" give 1250000. `parseCurrencyInput` follows the same rule.
- Fixed (GORB-24): Combobox searches more than the label with `itemToKeywords` (or a `keywords` field on the item), for example a SKU. The X empties only the search; "Clear selection" (`clearSelectionLabel`) removes the choice. The sheet on phones has a name and a close button.
- Fixed (GORB-24): Stat Card numbers no longer break in the middle; a long number gets smaller to stay on one line. `StatCardGrid` goes by its own width, so `columns` is now the most cards per row. The change pill reads at 4.5:1 in the light theme.
- Fixed (GORB-24): Table scrolls sideways with the keyboard while it is wider than its card, `TableSortButton` is 44px tall on phones, and checkbox cells are no longer squeezed on stacked rows.
- Fixed (GORB-24): Dropdown Menu arrow keys, Home, End and type-ahead work in the phone sheet, and a disabled radio group or link item there can no longer be used.
- Fixed (GORB-24): Radio Group options in a `FieldItem` have a 44px touch area on phones, and the "Side by side" example is side by side.
- Fixed (GORB-24): Bulk Action Bar shows every action on phones, on rows of 44px buttons, and returns focus to where it was when it closes.
- Fixed (GORB-24): Print content longer than one sheet runs on to further sheets instead of being cut off, and the preview shows all of it with a hint (`runOnHint`). `PrintGrid` with more cards than fit fills further sheets.
- Fixed (GORB-24): Dialog scrolls only its `DialogBody` when the header, body and footer are wrapped in a `<form>`. `closeLabel` sets the screen reader label of the close button.
- Fixed (GORB-24): Toast sits above a fixed Bottom Navigation by itself (`--orbit-toast-offset` for other bars), and its buttons have a 44px touch area on phones.
- Fixed (GORB-24): Badge status text has at least 4.5:1 contrast in the light theme.
- Fixed (GORB-24): App Shell `glass={false}` also makes the phone drawer solid, and `SidebarGroup` is named by its label.
- Fixed (GORB-25): Field: a tap anywhere on a horizontal row or `FieldItem`, the hint included, flips its checkbox, radio or switch. `FieldError` is read out when it appears, `FieldLabel required` says "required" (`requiredText`), and `disabled` no longer fades controls twice.
- Fixed (GORB-25): Checkbox and Switch have a 44px touch area on phones, with no change in look.
- Fixed (GORB-25): Image Upload follows a Field's label, hint, error, `invalid` and `disabled`, and says why files were not added when there is no `onReject` (`showRejected`, `labels.rejected`).
- Fixed (GORB-25): File Upload keeps keyboard focus after a file is removed, cancelled or retried, and `onUpload` accepts the result of `uploadFile` in TypeScript.
- Fixed (GORB-25): Choice Grid in a Field: the label names the group, each card keeps its own name, and tapping the label no longer picks the first card.
- Fixed (GORB-25): Popover sheets close when pulled down by the grab bar or header (`swipeToClose={false}` turns it off) and stay above the on-screen keyboard with `WebViewSetup`.
- Fixed (GORB-25): Calendar shows the new month when `value` changes from outside, and no longer causes a hydration mismatch.
- Fixed (GORB-25): Date Picker reads out its label with the chosen date, wraps quick picks (44px on phones) and follows the Field's state. New: `required` and `disabled`.
- Fixed (GORB-25): Color Picker reads out its label with the colour, has 44px swatch touch areas on phones and follows the Field's state. New: `labels`, and named swatches with `{ color, label }`.
- Fixed (GORB-25): Button rendered as a link can no longer be followed while `disabled`, `loading` shows its spinner with `asChild`, and `size="sm"` has a 44px touch area on phones.
- Fixed (GORB-25): a disabled tab in Tabs is faded and ignores the pointer.
- Fixed (GORB-25): the indeterminate Progress bar stays still with reduced motion.
- Fixed (GORB-31): with glass off, the File Upload dropzone and its button are solid, and the Progress track is as clear as with glass.
- Fixed (GORB-28): fields side by side stay level when one of them shows an error or a longer hint. An invalid Select, Combobox or date field has a red focus ring, like Input. The close button of Popover sheets is level with the title, RGB values in Color Picker are no longer cut off on phones, and the focus ring shows on the active blue tab.
- Fixed (GORB-28): `FieldError` text has at least 4.5:1 contrast on the page and on cards, and without text of its own it shows the browser's message instead of an empty line.

### New components

- New (GORB-20): `FileUpload` with composable parts (dropzone, trigger, list, item parts), `useFileUpload`, `uploadFile` and real upload progress; and `Progress` with `ProgressCircle`.
- New (GORB-28): `ConfirmDialog` asks before something happens: a bottom sheet with full-width buttons on phones, a small modal on desktop. The destructive tone starts on Cancel, and `onConfirm` may return a Promise.
- New (GORB-28): `HelpHint`, a small ? next to a label that opens one or two sentences, on phones too. `layout="responsive"` gives a sheet for longer help.
- New (GORB-28): `InputGroup`: text, icons and buttons inside one field, with `SearchField`, `PasswordField` and `CopyField` ready made.
- New (GORB-28): `DescriptionList`: labels with their values in rows, two pairs side by side or as totals, with copy buttons and a dash for empty values.
- New (GORB-28): `List`: rows with an icon, picture or avatar, a title, a description, a value and actions. A row can be a link, a button or plain.
- New (GORB-28): `Breadcrumb`, a trail that folds its middle into a menu from 768px up and is one back link on phones, and `PageHeader` with breadcrumb, title, status, description and actions.
- New (GORB-28): `Accordion` and `Collapsible` open and close with a smooth height; `--orbit-duration-accordion` sets the time.
- New (GORB-29): `DateRangePicker`, a field for a period with quick picks, two months on desktop and a bottom sheet on phones. Nothing is saved until Apply. `RangeCalendar` in `Calendar` is the same grid for on a page.
- New (GORB-29): `MonthPicker`, a field for a month and year, and `MonthGrid`, the same grid for on a page.
- New (GORB-29): `TimeField`, a time typed as 0930 with an optional list on desktop, and the device's own picker on phones and touch tablets. The value is always `HH:mm`.
- New (GORB-29): `NumberField`, a number with minus and plus buttons, a unit, limits, decimals per locale and a compact size for tables.
- New (GORB-29): `ToggleGroup`, buttons joined in one strip, with one choice or several.
- New (GORB-29): `Chip`: filter chips (`ChipGroup`, `Chip`) that scroll in one row on phones, and removable chips (`ChipList`, `RemovableChip`).
- New (GORB-29): `MultiSelect`, choose several from a searchable list; a sheet with Clear all and Done on phones.
- New (GORB-29): `TagInput`, a field for free words, with duplicates flagged and pasted lists split.
- New (GORB-29): `Stepper`, a long form in steps: a row on desktop; "Step 2 of 4" with a progress bar, and Back and Next at the bottom of the screen on phones.
- New (GORB-29): `Avatar` with `AvatarGroup`, `Separator` with optional text, and `Spinner`, the ring from Button on its own.

### Docs

- Docs (GORB-23): a Haptics test page (`/docs/haptics`) that shows whether a phone can vibrate, buzzes on tap and on drag, and explains why it might not.
- Docs (GORB-22): the File Upload demos (One file, Start it yourself, Glass off) now look and behave differently from the default demo.
- Docs (GORB-18): the Area chart demo on the Chart page uses `haptic`, so a phone can try it.
- Docs (GORB-25): the "Latest change" line no longer shows raw Markdown marks or the style that 0.15.1 undid. Date Picker no longer says dates can be typed, and Calendar no longer mentions ranges.

## 0.23.2 (2026-12-20)

Illustration motion fix.

- Fixed (GORB-16): an `Illustration` whose `animate` changes from `true` to `"hover"` or `"in-view"` no longer keeps moving while idle.

## 0.23.1 (2026-12-20)

Illustration cleanup.

- Fixed: `illustration.tsx` and `illustration-scenes.tsx` no longer carry an unused import and an unused helper, so a project with `noUnusedLocals` can copy them and still compile. No visual change.

## 0.23.0 (2026-12-20)

Chart haptics.

- New: `haptic` on LineChart, AreaChart and BarChart vibrates the phone briefly each time a finger drag moves to another point (Android; off by default).
- Fixed: `chart.tsx` no longer declares an unused `index` in its cartesian hook, so a project with `noUnusedLocals` can copy the file and still compile.

## 0.22.0 (2026-12-19)

Choice Grid and Comparison List.

- Fixed: on touch screens the chart tooltip now follows a finger that is held and
  dragged across AreaChart, LineChart and BarChart. A single tap works as before, the
  mouse still follows on hover, and a vertical swipe still scrolls the page.
- New: `choice-grid` (ChoiceGrid, ChoiceGridItem): pick one option from cards with an
  icon, a title and a short example, two columns on phones and `columns` (default 3)
  from 768px. A radio group built on Base UI, so arrow keys move the choice. The
  chosen card has a brand border, a tint and a check mark; `invalid` gives a red border
  and `glass={false}` makes the cards opaque.
- New: `comparison-list` (ComparisonList): a ranked list for one period against the
  one before, with a value, a bar and the earlier value in words ("Previous Rp520 · up
  Rp130"; set the words with `comparison`). With `onSelect` each row is a button
  (`aria-pressed`, `selectedId`), so the list can filter something beside it. BarList
  in Chart is unchanged.

## 0.21.2 (2026-12-19)

Tabs keep their width.

- Fixed: a tab no longer changes width when it becomes active. The active tab is
  semibold, which is wider, so its neighbours used to shift a few pixels and the
  sliding indicator was sized for the old width. A text label now reserves the
  semibold width.

## 0.21.1 (2026-12-19)

Fixes to the shape option.

- Fixed: `<CurrencyInput shape="pill">` lined its unit up as if the field were rounded.
- Changed: `shape` works by setting `--orbit-control-radius` on the component, and
  controls read it from their ancestors. So a Button inside something that sets
  `shape="pill"` (a Tabs list, Pagination, a Select list) or inside
  `data-orbit-shape="pill"` becomes a pill too; give it `shape="rounded"` to opt out.
  Badge and Checkbox use their own variables, so a shape set around them does not change them.

## 0.21.0 (2026-12-19)

Alert, OTP field and charts, and a primary active tab.

- New: `alert` (Alert, AlertTitle, AlertDescription, AlertAction): info, success,
  warning and destructive messages with an optional action, under the text on
  phones and on the right from 768px. Destructive is announced at once
  (`role="alert"`), the others politely. `glass={false}` gives an opaque
  surface. Success and warning read `--orbit-success` and `--orbit-warning`,
  with green and amber when the theme has none.
- New: `otp-field`, one box per character for sign-in and two-step verification
  codes, built on Base UI OTP Field. A code from SMS autofill, a password manager or
  the clipboard fills every box (`autocomplete="one-time-code"` on the first box),
  and phones get a number pad. Boxes share the width and are 52px tall on phones,
  40 x 44px from 768px. `groupSize` adds a dash between groups, Field gives the label
  and the error state, and `glass={false}` makes the boxes opaque.
- New: `chart`, SVG charts without a chart library: `AreaChart`, `LineChart`, `BarChart`,
  `BarList`, `Sparkline` and `Gauge`. Colours come from `--orbit-chart-1` to
  `--orbit-chart-5` (with fallbacks). Charts draw at the width of their container,
  thin out their axis labels and show the value axis from 480px of chart width. Tap
  a point for its value on phones (it stays until you tap elsewhere); the tooltip
  follows the mouse on desktop and the arrow keys move it. Every chart is a figure
  with a hidden data table for screen readers, and nothing needs a style element.
- New: Tabs `active` ("primary" by default, or "surface" for the previous raised
  neutral pill). The active tab of segmented Tabs is now filled with the primary
  colour. This changes the default look; pass `active="surface"` to keep the old one.
- New: `shape` ("rounded" or "pill") on Input, CurrencyInput, Select, Combobox,
  DatePicker, ColorPicker, Tabs, Pagination and Button (which already had it), on
  the list of Select, Combobox and DropdownMenu (their rows), and on Checkbox
  ("rounded" or "round") and Badge ("pill" or "rounded"). Set
  `data-orbit-shape="pill"` on `<html>` or a parent to change them all at once;
  a component's own `shape` wins. The Orbit panel in the docs has a Shape control.
  Without any of it nothing changes, except that Button no longer forces
  `shape="rounded"` by default, so it follows `--orbit-shape` too.
- New: CurrencyInput `currency` ("IDR", "USD", "EUR"...), `currencyPlacement`
  and `currencyDisplay`. The unit can also be any text with `prefix` and
  `suffix`, and the field now measures it, so a long unit never runs into the number.
- Fixed: the CurrencyInput prefix was hidden behind the field's new fill.

## 0.20.0 (2026-12-19)

The same field style across form components.

- Changed: the Input style (a fill that stands out from the page, a clearer
  border, text one size larger) now also applies to Textarea, Select,
  Combobox, DatePicker and ColorPicker, so form fields look alike.

## 0.19.0 (2026-12-19)

Input and Button polish.

- Changed: Input stands out from the page (a lighter fill in dark mode, a
  darker one in light mode, and a clearer border), with text one size larger
  and centred in the field.
- Changed: Button Secondary is nearly flat. Outline is flat with a softer
  border. Ghost has no background (it showed the sheen before). Destructive has
  the same shine lines and lift as Default.

## 0.18.0 (2026-12-19)

A loading state for Button.

- New: `loading` and `loadingText` on Button. `loading` shows a spinner before
  the label and ignores clicks, while the button keeps its colour and focus
  (it sets `aria-busy` and `aria-disabled`). `loadingText` swaps the label
  while loading. On an icon button the spinner replaces the icon. Reduced
  motion pulses the spinner instead of turning it.

## 0.17.0 (2026-12-18)

A sliding active item, and dark scrollbars. (#82, #81)

- New: the active item slides. In the Sidebar the highlight glides from the
  old item to the new one when `active` changes, and in BottomNavigation the
  pill behind the active icon does the same (it used to grow in place). Resizes
  and the rail folding only follow the item, with no animation, and reduced
  motion turns the slide off. No new props. A `SidebarItem` outside
  `SidebarContent` keeps its own active background.

- Fixed: in dark mode the browser's own scrollbars (and date and file inputs)
  stayed light, because the theme never set `color-scheme`. The generated
  theme now sets `color-scheme: light` on `:root` and `color-scheme: dark` on
  `.dark`, so apps get it from `glass-orbit init` and `theme apply`. An app
  that already has a theme block can add the same two lines by hand.

## 0.16.0 (2026-12-17)

Table rows that fold on phones. (#76)

- New: `layout="collapse"` on Table. Under 768px each row shows only its
  summary columns (`summaryColumns`, 0-based, default the first) and a
  chevron; tapping the row or the chevron opens the other cells under it with
  their labels, so a long list no longer runs far down the page. Controls in
  the row (a copy button, a checkbox) keep working and don't open it.
  `TableRow` takes `open`, `defaultOpen` and `onOpenChange`, `TableCell` takes
  `summary`, and `detailsLabels` names the chevron in your language.
- Collapsed rows stay on one line: several summary columns sit side by side
  with the chevron at the end, and each detail is one line too. A value too
  long for its line scrolls sideways inside its cell. `cellOverflow` on Table
  picks `"scroll"` (default for collapse), `"truncate"` or `"wrap"` (default
  for stack).
- Fixed: in `layout="stack"` the first cell kept its left padding on phones,
  a cell with a value and a button (a code with a copy button) split them
  apart and could overlap, and long values such as email addresses could make
  the page wider than the screen. Each cell's content is now wrapped in one
  span (`data-slot="table-cell-value"`, `display: contents` from 768px up)
  that wraps long words.
- Table tests added.
- Agent skill regenerated for 0.16.0.
- To get the new Table in an app, run
  `npx glass-orbit add table --overwrite`.

## 0.15.1 (2026-12-16)

Back to the clean look of 0.13.0. (#74)

- Undone: the volume and sheen style from 0.14.0 and 0.14.1 (#67, #69). The
  gradient rim, inner depth, 3D button volume, sheen bands and content fades
  are gone from every component, and the back-office components from 0.15.0
  (combobox, bulk action bar, app shell, stat card) are clean too.
- Removed: the `depth` registry item (`depth.css`), the Card `tint` prop and
  the StatCard tint example. A leftover `depth.css` import does nothing, and
  `<Card tint>` is no longer a prop.
- Kept: the dark modal glass rim (0.11.0) and the button's bottom sheen
  (0.12.0).
- Agent skill regenerated for 0.15.1.
- To update an app already on 0.14.x or 0.15.0, run
  `npx glass-orbit add <component> --overwrite` for the components you use.

## 0.15.0 (2026-12-16)

Glass Orbit is agent ready, and gets back-office components for admin
dashboards.

### Agent skill (#71)

- New: an Agent Skill that teaches Claude Code and other coding agents how to
  use glass-orbit: adding and importing components, the style and
  mobile-first rules, and every component with its examples, props, exports
  and packages, plus theming, motion, icons, illustrations and web view.
  It is generated from the registry, the CLI and the docs pages, and the
  package ships the one for its version.
- `init` adds it to `.claude/skills/glass-orbit`. `--no-skill` leaves it out
  and writes `"skill": false` to `glass-orbit.json`.
- `add` adds it to projects set up before this release and updates an older
  glass-orbit skill. It never downgrades, respects `"skill": false` and
  leaves a `SKILL.md` it didn't write alone.
- New command `glass-orbit skill` (`--path`, `--force`) and
  `glass-orbit skill remove`.
- Docs: new AI Agents page.

### Back-office components (#72)

- New: `app-shell` (sidebar layout with a drawer on phones and a collapsible
  rail from 768px), `stat-card` and `StatCardGrid` (a figure with its change
  in percent, spelled out for screen readers, with `invert` for figures where
  down is good), `currency-input` (thousands grouped for the locale as you
  type, `id-ID` by default, value is a whole number), `empty-state`,
  `image-upload` (cover photo, reorder by buttons or drag, size and type
  checks, progress and errors), `combobox` (searchable select, bottom sheet on
  phones), `timeline`, `bulk-action-bar` and `print` (A4, A5, A6 and 100×150mm
  label pages, preview on screen, prints only the chosen area; adds
  `print.css`).
- Every visible word has an English default and a prop to change it.
- Docs page for each, and component tests that run with Node's built-in test
  runner (`npm test`), plus a CI workflow for type checks, tests and the docs
  build.

## 0.14.1 (2026-12-15)

Smoother volume and sheen on buttons and cards. (#69)

- Button: the 1px shine lines at the top and bottom now follow the button's
  own radius and stop before the edge curves, so they no longer stick out on
  pill and round buttons. The default button's bottom edge is one clean shade
  instead of stacked bands, and the volume border is softer
  (84% instead of 72% mix with black).
- Depth: the rim keeps the plain border colour down the sides and only tints
  towards the bottom; rim strength now scales down as
  `--orbit-inner-shadow` rises (about 44% light, 36% dark). The bottom inner
  glow is gentler and the top highlight softer, so dark tinted cards no
  longer get a sharp bottom line. Every value is still an `--orbit-*`
  variable a theme can turn back up.

## 0.14.0 (2026-12-15)

Components get volume and sheen: a gradient rim, inner depth, a glass sheen
and 3D buttons and controls. (#67)

### Depth styles

- New registry style `depth.css` (item `depth`), added once by
  `glass-orbit add` and pulled in by 18 components. Every value is worked out
  from `--orbit-highlight-opacity` and `--orbit-inner-shadow`, so existing
  themes need nothing new. Variables such as `--orbit-rim-tint`,
  `--orbit-inner-depth`, `--orbit-sheen` and `--orbit-volume-glow` tune it;
  the full list is at the top of `depth.css`.
- `data-orbit-depth="flat"` on `<html>` or any component turns rim, depth,
  sheen and volume off and keeps the flat glass look. Focus rings stay. The
  sheen goes when the system asks for less transparency, and the rim becomes
  a plain border when it asks for more contrast.

### Components

- Card: gradient rim, inner depth and sheen. New `tint` prop colours a card,
  e.g. `<Card tint="#14b8a6">`.
- Popover, Select, Dropdown Menu, Toast, Dialog, Table, Input, Textarea and
  Badge: gradient rim on the border, tinted by status on Toast and Badge.
- Button default, secondary and destructive: 3D fill and border. Shadows are
  in em, so `sm`, default and `lg` keep the same proportions.
- Checkbox, Radio Group, Switch, segmented Tabs, Calendar days and
  Pagination: volume while active. Switch and Tabs tracks look sunken.
- Select list fades where it is cut off. The floating Bottom Navigation gets
  a scrim, rim and sheen.
- Rules in `AGENTS.md` ("Volume and sheen"), design in
  `design/volume-sheen.figcraft`. Run
  `npx glass-orbit add <component> --overwrite` to get it. (#67)

## 0.13.0 (2026-12-12)

Illustrations can move, and you control when and how (GORB-6). (#65)

### Illustration

- New props: `animate` (`true`, `"hover"` or `"in-view"`), `loop` (default
  `true`, `false` plays once), `paused` and `speed` (`1` is the normal pace).
  The picture floats gently, the orbit, planet and sparkles behind it drift,
  and each of the 32 illustrations and mini spots moves its own small parts.
  Every scene, and any new illustration, gets the gentle float with no extra
  work. The still picture without `animate` is unchanged.
- `data-state` on the `<svg>` reads `idle`, `playing` or `paused`. Moving
  parts carry `data-part` and `data-motion`, so you can restyle or stop one
  part with CSS. `--orbit-illustration-speed` sets the pace for every
  illustration, and `data-orbit-motion="off"` on any parent stops all motion.
  `prefers-reduced-motion` stops it too.
- `animate="hover"` listens on the nearest parent with
  `data-illustration-trigger`, or the illustration's parent, so a whole card
  can start it.
- With `animate` on, the motion styles sit inside the `<svg>`, so a
  downloaded SVG moves too (it always plays). Run `npx glass-orbit add illustration --overwrite` to get it. (#65)

## 0.12.0 (2026-12-11)

The Button sheen now shows on the bottom edge too. (#62)

### Button

- The sheen now shows on the bottom edge too, softer than the top one, on
  every variant: the inner gradient fades back in along the bottom, and the
  default and glass buttons get a second shine line on the bottom edge. A new
  variable sets it: `--orbit-button-sheen-bottom` (share of the top sheen,
  default `0.7`, `0` for top only). Design in `design/button-sheen.figcraft`.
  Run `npx glass-orbit add button --overwrite` to get it. (#62)

## 0.11.0 (2026-12-10)

A clearer Dialog in dark mode, and 5 more scenes for every illustration with a
brighter dark mode. (#59, #61)

### Dialog

- In dark mode the modal and the sheet get a brighter edge and a light
  line along the top, so they stand out from the page (GORB-5). Two new
  variables set it: `--orbit-dialog-border` (dark `#3a3a66`) and
  `--orbit-dialog-highlight-opacity` (dark `0.18`). Light mode and themes that
  don't set them look the same as before. Run `npx glass-orbit add dialog
  --overwrite` and `theme apply` again to get it. (#59)

### Illustrations

- Every illustration and mini spot gets 5 more scenes, the same
  subject in another moment (for example Folder: with files, stack of folders,
  searching, new folder, locked). Use `<Illustration name="folder" scene={2} />`;
  `illustrationScenes` lists the labels. Scenes recolour with the accent like
  the main drawing. The docs gallery has a "See 5 more scenes" button that opens
  every scene with its own Copy SVG and Download. (#61)
- In dark mode panels and outlines no longer blend into the page.
  Four new variables, set by the dark theme: `--orbit-illustration-surface`
  (`#1e1e34`), `--orbit-illustration-muted` (`#32325a`),
  `--orbit-illustration-line` (`#565688`) and `--orbit-illustration-ink`
  (`#a8a8d0`). Light mode looks the same as before. (#61)
- `add illustration` now copies three files: `illustration.tsx`,
  `illustration-parts.tsx` and `illustration-scenes.tsx`. Run
  `npx glass-orbit add illustration --overwrite` and `theme apply` again. (#61)

## 0.10.0 (2026-12-10)

Spot illustrations, a small size for Tabs, a Dialog that opens in place and
keeps long text inside, popovers that stay above or below their trigger, and
`add` that stops asking about `utils.ts`. The docs get grouped navigation and
the Satelit logo. (#50 to #57)

### Illustrations

- **New `illustration` component** (`npx glass-orbit add illustration`): 32
  original spot illustrations for empty states, dialogs, onboarding and status,
  such as no results, empty cart, no payments, inbox zero, maintenance and
  server error. One file, no other package.
- **Mini spots.** `variant="mini-spot"` gives a square version of each one with
  only the main object, so it still reads at 32 to 96px in list rows and toasts.
- **Recolour.** They follow `--orbit-primary` and `--orbit-gradient-highlight`
  by default, or `--orbit-illustration-accent` and
  `--orbit-illustration-accent-2` if you set them. `accent` takes a preset
  (blue, green, red, orange, grey, ocean, sunset, emerald, aurora) or any CSS
  colour. Surfaces and lines follow the theme, so light and dark both work.
- **Keywords and search.** Every illustration has 10 or more keywords, and
  `searchIllustrations()` finds them by any word.
- **Copy and download.** `illustrationToSvg()` and `downloadIllustration()` give
  a standalone SVG with the colours filled in.
- New **Illustrations** page (`/docs/illustrations`) under Customization: a
  gallery with search, an Illustration / Mini spot switch, accent chips with a
  custom colour, and Copy SVG and Download on every card. The search icon
  shows, and on phones each card has two 44px icon buttons. (#52, #55)

### Tabs: small size

- **`size="sm"` on Tabs or TabsList.** A compact control about 32px tall (24px
  tabs in a 3px track), with 12px text and tighter padding, for small switches
  inside a card such as Total / New on a chart. `size="md"` stays the default
  and looks as before. A size on TabsList wins over the one on Tabs. Its tabs
  are 24px tall on phones too, so keep the default for main navigation.
- **Focus ring only from the keyboard.** The ring on a tab still uses
  `:focus-visible` and stays hidden after a click or tap; the docs now say so.
- Design: `design/tabs-size-sm.figcraft`. (#54)

To update an app: `npx glass-orbit add tabs --overwrite`.

### `add` no longer asks to overwrite `utils.ts` after `init`

- **No question for files that would not change.** `add` used to ask whether to
  overwrite `src/lib/utils.ts` right after `init` had written that same file,
  and asked again for every component added later. Now, when a file already in
  your project is the same as the one `add` would write (line endings and
  trailing blank lines aside), `add` skips it without asking. This also covers
  adding a component again that you have not changed.
- **Your own `utils.ts` stays.** When `utils.ts` differs but already exports
  `cn` (reformatted by Prettier, extra helpers of your own, or a `cn` from
  another library), `add` keeps it and says so, even with `--overwrite`. It only
  asks when the file is missing `cn`.
- The overwrite question now shows the path relative to your project and says
  that the file is different. The Installation page no longer tells you to
  answer N. (#51)

### Dialog opens in place; popovers stay above or below

Fixes found in babytomato-dashboard (its PR #5), brought into the library.

- **Dialog no longer jumps when it opens on a wide screen.** In Tailwind v4 apps
  the centred modal appeared up and to the left, then jumped to the middle when
  the opening animation ended (and the same on closing). Tailwind v4's
  `-translate-x-1/2 -translate-y-1/2` set the separate `translate` property,
  which added to the `transform` in the `orbit-modal-in` / `orbit-modal-out`
  keyframes. Dialog now centres the modal with
  `[transform:translate(-50%,-50%)]`, which the keyframes replace, the same in
  Tailwind v3 and v4. The keyframes stay as they are, so your CSS needs no
  change: `npx glass-orbit add dialog --overwrite` is enough (also for
  `responsive-sheet`, which uses Dialog). If you changed the keyframes in your
  own CSS to drop the `translate(-50%, ...)` part (babytomato-dashboard did),
  put them back as in `registry/styles/motion.css`.
- **Popover and DatePicker open below their trigger, or above it, never beside
  it.** Base UI's default moved the panel round to the side when neither above
  nor below had room, so a date picker in a modal could open to the right of its
  field and outside the modal. `PopoverContent` now defaults to
  `collisionAvoidance={{ side: "flip", align: "shift", fallbackAxisSide: "none" }}`
  (open below, flip above when that fits better, slide along the trigger, and
  scroll inside when neither fits) and passes your own `collisionAvoidance` on
  (it was not passed before). DatePicker inherits it.
- **DatePicker quick picks can sit under the field.** `DatePickerPresets` stays
  optional and now works in either place: inside `DatePickerContent`, or under
  the trigger, where a tap saves at once (also with `confirm`). Use one place,
  not both. `DatePickerPreset date={null}` clears the date, for a "No end date"
  chip. The docs now show the picker without quick picks first, then both
  placements under "Quick picks", and a "Where it opens" section on the Popover
  and Date Picker pages.

To update an app: `npx glass-orbit add dialog popover date-picker --overwrite`.
(#53)

### Long text stays inside the Dialog

- **A long word no longer makes the Dialog wider.** An email address or link
  with no spaces (in a field, a description or your own text) stretched the
  modal past its edge and added a sideways scrollbar. Dialog content and
  `DialogBody` now have one column that shrinks to the dialog's width
  (`grid-cols-[minmax(0,1fr)]`), break long words anywhere
  (`[overflow-wrap:anywhere]`) and never scroll sideways. `Field` and
  `FieldGroup` shrink the same way, so inputs, selects and date pickers stay as
  wide as the dialog. The Dialog page has a new "Long text" example. (#56)

To update an app: `npx glass-orbit add dialog field --overwrite`.

### Docs: grouped navigation and the Satelit logo

Docs only; no component changed.

- **Grouped navigation.** The sidebar groups pages into Get Started,
  Customization, Forms, Components and Overlays, with a breadcrumb and
  previous/next links. Every page has "On this page", every example has
  Preview, Phone and Code tabs, and command blocks switch between npm, pnpm,
  yarn and bun. Installation walks through a minimal working app.
  (#50, GORB-1, GORB-2)
- **Satelit logo.** The navbar, landing page, favicon and app icons use the
  Satelit symbol, and the README opens with the full lockup, on GitHub and on
  npm from this release. (#57)

## 0.9.0 (2026-12-09)

Pointer cursor on every control, a lighter button shadow and a button focus ring
that fits dark mode, plus a docs page for icons. (#47, #48)

### Pointer cursor and a lighter button shadow

Design in `design/button-hover.figcraft`.

- **Pointer cursor on every control.** Buttons, tabs, bottom navigation items,
  pagination links, select and date picker triggers, select and menu items,
  calendar days, the dialog and toast close buttons, toast actions and color
  picker buttons now show the pointer on hover, like switch, checkbox and radio
  already did. Tailwind v4 dropped the pointer from buttons, so in v4 apps the
  button showed the arrow. Disabled controls show no pointer. For the arrow
  everywhere, set `--orbit-cursor: default` in `:root`; one control can take a
  `cursor-*` class.
- **Lighter shadow on the default button.** The lift under the button is
  shorter and fainter, at rest and on hover (light mode at rest: 1.6px down,
  4px blur, 22% instead of 3.2px, 8px, 32%), with no glow on the sides.
  `--orbit-glow-intensity: 0` gives a flat button with only the 1px contact
  shadow.
- **Button focus ring in dark mode.** The gap between the button and its
  keyboard focus ring now takes the page colour; it was white, which showed as
  a white band in dark mode. Same fix for the toast action button.
- **Press feedback on every button variant.** `active:scale-[0.98]` was on the
  default variant only; secondary, outline, ghost, destructive and glass now
  press in too (not with reduced motion).
- The table sort button and the popover close button also get the pointer.
- Docs: the Button page now shows the real `button` component (it showed a
  docs-only button before), with the `shape` prop and a "Hover, cursor and
  shadow" section; Theming describes `--orbit-cursor`.

To update an app: `npx glass-orbit add button --overwrite` (and the other
components above, or `npx glass-orbit add --all --overwrite`).

### Docs: icons with iconimotion

- New **Icons** page (`/docs/icons`): how to use
  [iconimotion](https://iconimotion.bintangyoga.dev) (MIT, checked with 2.1.0)
  with glass-orbit, in buttons, badges and the bottom navigation, with states
  (`active`, `trigger="mount"`, `trigger="loop"`), variants, the color picker,
  and two CSS lines that tie the duotone tint and the motion curve to the
  `--orbit-*` theme. iconimotion is not part of the CLI: nothing changes for
  `glass-orbit add`, and no component changed. (GORB-4)

## 0.8.0 (2026-12-09)

Seven new components: form controls (switch, checkbox, radio group and
textarea), bottom navigation, skeleton and tooltip. (#42, #44, #45)

### New: form controls

Design in `design/form-controls.figcraft`.

- **`switch`**: an on/off toggle, 48×28px on phones and 40×24px from 768px up
  (`size="sm"` is 32×18px). The thumb slides with the press motion, so
  `data-orbit-motion="bouncy"` gives it a small overshoot.
- **`checkbox`**: `Checkbox` and `CheckboxGroup`, with an indeterminate state
  and a parent checkbox that ticks or clears a whole group. 22px on phones,
  18px from 768px up.
- **`radio-group`**: `RadioGroup` and `RadioGroupItem`, 22px circles on phones,
  18px from 768px up, arrow keys between options.
- **`textarea`**: styled like Input, with 16px text on phones (no iOS zoom),
  error states and `autoResize` / `maxRows`.
- All four have `variant="glass" | "solid"` and are built on Base UI.

### New: bottom navigation, skeleton and tooltip

Design in `design/bottom-navigation-skeleton-tooltip.figcraft`.

- **`bottom-navigation`**: the tab bar at the bottom of a phone screen, for 3 to
  5 places. `BottomNavigationItem` (a button, or your link with `render`),
  `BottomNavigationIcon`, `BottomNavigationLabel`, `BottomNavigationBadge` (a
  count or a dot) and `BottomNavigationSpacer`. It pads itself for the home
  indicator and the notch (`--orbit-safe-*`, falling back to
  `env(safe-area-inset-*)`). `active` marks the current page with a pill that
  grows with the press motion. `variant="floating"` makes it a glass pill; from
  768px up it is hidden unless `desktop="visible"`.
- **`skeleton`**: `Skeleton` and `SkeletonText` loading placeholders with a soft
  shimmer (`animation="pulse"` or `"none"`), still with reduced motion. Adds its
  keyframes to your global CSS once.
- **`tooltip`**: a glass hint for icon buttons, on Base UI Tooltip. Hover (400ms)
  or keyboard focus on desktop; on phones, press and hold for half a second (the
  press then does not count as a tap) and it hides 1.5s after you let go.
  `touch="off"` turns that off. `TooltipProvider` and `TooltipShortcut` included.
- All three take `glass={false}` for a solid look, and follow
  `data-orbit-glass="off"` on a parent.

### Changed

- **Field** gets `orientation="horizontal"` (control beside its label, the whole
  row as a 44px tap target on phones) and new parts `FieldContent`, `FieldSet`,
  `FieldLegend` and `FieldItem` for groups of choices. Existing fields look the
  same. To get them in a project, run `npx glass-orbit add field --overwrite`
  (this replaces your `field.tsx`, so copy over any edits you made to it).

## 0.7.0 (2026-12-09)

A Dialog header that stays put while the content scrolls, with a soft fade at
the edges. (#37, #38, #39, #40)

### New

- **Dialog: `DialogBody` keeps the header in place.** Put long content in
  `<DialogBody>` and only that part scrolls; the header, footer, drag handle and
  close button stay where they are, on the phone sheet and on the desktop modal.
  As the body scrolls, its content fades out just below the header and just
  above the footer's buttons instead of being cut off. Dialogs without a
  `DialogBody` scroll as one, as before. The docs page has a "Header that stays
  put" example. Design in `design/dialog-fixed-header.figcraft`.
  To get it in an existing project, run
  `npx glass-orbit add dialog --overwrite` (this replaces your `dialog.tsx`, so
  copy over any edits you made to it).

## 0.6.0 (2026-12-09)

Sticky table columns, two CLI fixes, and a new home for the docs at
https://orbit.bintangyoga.dev. (#32, #33, #34, #35)

### New

- **Table: sticky columns.** `sticky="left"` or `sticky="right"` on a column's
  `TableHead` and its `TableCell`s keeps it in place while the table scrolls
  sideways, on phones (`layout="scroll"`) and on desktop. Several pinned columns
  line up next to each other by themselves, and the inner edge gets a hairline
  and a soft shadow only while columns slide underneath. Pinned cells get an
  opaque background in the card's colour, so nothing shows through them, and
  follow row hover and selection. With
  `layout="stack"`, columns are not pinned on phones. Design in
  `design/table-sticky-columns.figcraft`. (#33, #34)

### Fixed

- **`theme apply` no longer adds a second theme block.** It now finds the
  block that `init` or an earlier `apply` wrote and replaces it, also when the
  CSS file has Windows line endings or you added your own rules next to it
  (those are kept). New theme blocks end with a `/* glass-orbit theme:end */`
  line so later applies replace exactly that block. (#35)
- **`init -y` uses your project's alias.** It reads the wildcard alias from
  `tsconfig.json`/`jsconfig.json` (`@/*`, `~/*`, `#/*`...) for the components
  and utils paths. In a project without aliases it writes plain paths
  (`src/components/glass-orbit`, `src/lib/utils`), and `add` then imports the
  `cn` helper with a relative path. The `init` prompts suggest the same paths. (#35)

### Changed

- New npm description, keywords and README intro: glass-style React UI
  components, built mobile first.
- The docs moved to https://orbit.bintangyoga.dev. Canonical URLs, the sitemap,
  `robots.txt`, the `homepage` field and the `@see` links in every component
  point there. (#35)

### Docs

- Code blocks have a header row: the language or file name on the left and
  Copy on the right, so the button no longer covers the code on a phone. The
  code scrolls sideways under it on its own. The Preview/Code tabs use the same
  row and code area. Design: `design/docs-code-block.figcraft`. (#32)

### Upgrading

- Copied components do not change by themselves: re-add `table` with
  `--overwrite` to get sticky columns (commit first, this replaces local
  edits): `npx glass-orbit add table --overwrite`.
- The CLI fixes need no action: run the CLI as `npx glass-orbit@latest`.
  `theme apply` also recognises theme blocks written by older versions.
- Projects already set up keep their `glass-orbit.json`; only new `init -y`
  runs pick up the project's alias.

## 0.5.0 (2026-12-08)

A new colour picker, a lighter button shadow and centred one-line toasts. (#30)

### New

- **Color picker** (`glass-orbit add color-picker`): saturation and brightness
  area, hue slider, hex or R/G/B fields, the browser's eyedropper where there is
  one, and preset swatches. A bottom sheet on phones, a glass panel by its
  trigger from `md` up, or `inline`. Composable parts (`ColorPickerTrigger`,
  `ColorPickerSwatchTrigger`, `ColorPickerContent`, `ColorPickerArea`,
  `ColorPickerHue`, `ColorPickerInput`, `ColorPickerEyeDropper`,
  `ColorPickerSwatches`), full keyboard support, `onValueChange` while dragging
  and `onValueCommit` when done.

### Changed

- **Button**: the default variant's shadow is a short contact shadow and a soft
  lift below the button, in place of a glow on every side. Lighter in light and
  dark mode.
- **Toast**: a toast with only a title centres the icon, the text and the close
  button. Toasts with a description are unchanged.

### Docs and repo

- The landing orbit spins fast when the page loads, then eases into its usual
  slow speed. It stays still with reduced motion. (#30)
- The color picker has its own docs page, and the landing core picker and the
  Theming brand picker use it. (#30)
- UI changes are designed first: the repo has figdiff set up, with designs in
  `design/*.figcraft` and a check that comments on pull requests. This does not
  change the CLI or the components. (#21)

### Upgrading

- Add the colour picker with `npx glass-orbit add color-picker`. It brings
  `popover` with it.
- Copied components do not change by themselves: re-add `button` and `toast`
  with `--overwrite` to get the changes above (commit first, this replaces
  local edits): `npx glass-orbit add button toast --overwrite`.

## 0.4.0 (2026-12-08)

Components for dashboards and forms, made for the babytomato kode tukar
dashboard. (#28)

### New components

All built on Base UI (where there is a primitive), composable with `data-slot`
parts, `"use client"`, no framework imports, and mobile first:

- **Field**: label, hint and error linked to the control (`FieldLabel`,
  `FieldDescription`, `FieldError`, `FieldGroup`).
- **Popover**: bottom sheet on phones, glass panel by its trigger from `md` up;
  `layout="popover" | "sheet"` to fix one.
- **Select**: sheet with 52px rows and a title on phones, glass list from `md`
  up; items can have a `description` line.
- **Table**: plain parts on a glass card; `layout="stack"` turns rows into
  cards on phones (each `TableCell label` shows in front of its value);
  `TableSortButton`, `TableEmpty`.
- **Pagination**: shadcn-style parts with 44px tap targets, `render` for links,
  and `getPageRange()`.
- **Toast**: `toast()`, `toast.success/error/warning/info/promise` from
  anywhere, one `<Toaster />`; full width on phones, stacked in the corner from
  `sm` up.
- **Calendar**: month grid with full keyboard support, `min`/`max`/`disabled`,
  names from `Intl` (`locale`), no date library.
- **DatePicker**: field-like trigger plus Calendar in a Popover, presets, and
  `confirm` mode with Apply/Cancel.

### Changed

- **Input** is built on Base UI Input (works with Field, adds
  `onValueChange`). Run `npx glass-orbit add input --overwrite`.
- **Badge** gets status variants `success`, `warning`, `info`, `danger`,
  `neutral` and a `dot` prop.

### Upgrading

- Add the new components with `npx glass-orbit add field popover select table
  pagination toast calendar date-picker`. `date-picker` brings `popover` and
  `calendar` with it.
- Copied components do not change by themselves: re-add `input` and `badge`
  with `--overwrite` to get the changes above (commit first, this replaces
  local edits).

## 0.3.0 (2026-12-08)

First release published under the name **glass-orbit**. The package was renamed
from `orbit-design` (last published as `orbit-design@0.1.3`); version 0.2.0 was
the rename inside the repo and was never published to npm.

### Highlights

- **Base UI instead of Radix.** Dialog, DropdownMenu and Tabs are built on
  `@base-ui/react`; Button, Badge and Card use Base UI's `useRender` instead of
  Radix `Slot`. No `@radix-ui/*` packages are needed any more. (#23)
- **Composable like shadcn/ui.** Every part carries a `data-slot`
  (`card-header`, `dialog-title`, `dropdown-menu-item`, …) and passes
  `className` and extra props through. New `CardAction`, plus
  `DropdownMenuRadioGroup` and `DropdownMenuRadioItem`, which work on the phone
  sheet and the desktop menu. (#23)
- **Not tied to one framework.** Registry files that use hooks start with
  `"use client"` (Next.js needs it, other setups ignore it). The CLI reads import
  aliases from `tsconfig`/`jsconfig` paths (Vite references and relative
  `extends` included), rewrites `@/lib/utils` to your utils alias, and `init`
  finds the global CSS for Next.js, Vite, React Router, Remix and Astro.
  Tailwind CSS (v3.4 or v4) is still required. (#24)
- **Mobile-first components.** New Dialog (bottom sheet with swipe-to-close on
  phones, modal from `md` up), DropdownMenu (action sheet on phones, menu on
  desktop), Tabs with a sliding indicator, Card, Input and Badge. Button gets
  44px touch sizes and `shape="rounded" | "pill"`. (#6, #7, #11)
- **One brand colour.** `--orbit-brand` (or `"brand"` in a theme JSON) drives
  primary, ring, accent and the glass gradient. (#7)
- **Web view utilities.** New `webview` item: `WebViewSetup`, safe area
  helpers, keyboard-aware viewport height, web view detection, status bar
  colour and scroll lock. (#10)
- **Motion options.** Every animation reads its curve and duration from
  `--orbit-ease-*` / `--orbit-duration-*` variables. Add
  `data-orbit-motion="bouncy"` on `<html>` (or one component) for a small
  overshoot; the default motion is unchanged and `prefers-reduced-motion` is
  respected. (#16)

### Added

- `DialogHandle` and `DialogCloseButton` parts, both replaceable.
- DropdownMenu `checkIcon` / `uncheckedIcon`, and `icon` / `uncheckedIcon` on
  each checkbox item, for custom check marks. (#17)
- Optional `--orbit-button-highlight-opacity` to tune the button sheen. (#17)
- Theme depth key `surface-opacity` (light 0.94, dark 0.85) for sheet and menu
  surfaces. (#11)
- `glass-orbit --version` now reads the version from `package.json`.

### Fixed

- `theme apply` no longer duplicates the theme block in your CSS. (#7)
- Light mode: sheets are white instead of grey, no stray line on the top edge
  of buttons and inputs, softer button sheen, darker dialog close button,
  larger drag area. (#11, #17)
- The cn helper is written to the file its alias names (`src/lib/utils.ts`,
  not `src/lib/utils/utils.ts`). (#24)
- Card, overlay and dialog close colours render the same on Tailwind v3.4
  and v4. (#24)

### Breaking changes and migration

- **Package name.** Install and run `glass-orbit` instead of `orbit-design`:
  `npx glass-orbit init`, `npx glass-orbit add <component>`. The config file is
  `glass-orbit.json`; an old `orbit-ui.json` is still read.
- **Update copied components.** Components are copied into your project, so
  existing copies do not change by themselves. Re-add them to get this release:
  `npx glass-orbit add --all --overwrite` (or name the components you use).
  This replaces your local edits in those files, so commit first and re-apply
  any changes you made.
- **Radix to Base UI.** After re-adding, install `@base-ui/react` and remove
  `@radix-ui/*` packages you no longer use. `asChild` still works as a
  deprecated alias, but prefer the `render` prop:
  `<Button render={<a href="/docs" />}>Docs</Button>`.
- **ResponsiveSheet** is now a thin alias of `Dialog`. New code should import
  `Dialog`, which is a sheet on phones and a modal on desktop.
- **CSS state selectors.** Base UI marks open and closed parts with
  `data-open` / `data-closed`. If your own CSS targets `data-state="open"` on
  glass-orbit parts, switch it to the new attributes. The shipped motion CSS
  keeps the old selectors for copies added before this release.
- **Tabs** root is now a wrapper with its own `data-slot`, so styles aimed at
  the old root element may need a look.
- **init** no longer asks for a Tailwind config path; components only use
  utility classes and CSS variables.

## 0.1.x

Published as `orbit-design`. Initial CLI with Button and ResponsiveSheet.
