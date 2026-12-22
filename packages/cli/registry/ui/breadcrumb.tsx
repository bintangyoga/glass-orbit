"use client";

import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import { ChevronLeft, ChevronRight, Ellipsis } from "lucide-react";
import { cn } from "@/lib/utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu";

/**
 * glass-orbit Breadcrumb
 *
 * Where a page sits in the site, with a link to every level above it:
 *
 * <Breadcrumb>
 *   <BreadcrumbItem href="/">Home</BreadcrumbItem>
 *   <BreadcrumbItem href="/orders">Orders</BreadcrumbItem>
 *   <BreadcrumbItem>Order #1042</BreadcrumbItem>
 * </Breadcrumb>
 *
 * The last item is the current page: plain text with aria-current="page". Separators are
 * added for you. For your router's link use `render`:
 * <BreadcrumbItem render={<Link to="/orders" />}>Orders</BreadcrumbItem>
 *
 * Mobile first: below 768px only the last link shows, as a 44px back link ("‹ Orders").
 * It goes to the level above, not back in the browser's history. layout="trail" keeps the
 * trail there: the first level, "…" and the last two. From the md breakpoint (768px) up it
 * is the full trail; with more than `maxItems` levels the middle folds into "…", a
 * DropdownMenu with the hidden levels.
 *
 * A name longer than 32 characters is cut with "…" and keeps its full text for screen
 * readers and as a tooltip. An item with only an icon needs an aria-label.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/breadcrumb
 */

export interface BreadcrumbLabels {
  /** Before the name of the level above, for screen readers: "Back to Orders". */
  back: string;
  /** Name of the "…" button. */
  more: (count: number) => string;
  /** Heading of the hidden levels, on the action sheet on phones. */
  menu: string;
}

const LABELS: BreadcrumbLabels = {
  back: "Back to",
  more: (count) => `Show ${count} more ${count === 1 ? "level" : "levels"}`,
  menu: "More levels",
};

/** Names longer than this are cut. */
const LONG_NAME = 32;

/**
 * Which levels fold into "…": the range from `start` up to, not including, `end`; null when
 * all fit. The first level, "…" and the last ones together make `maxItems` (3 or more).
 */
export function foldLevels(count: number, maxItems: number): { start: number; end: number } | null {
  if (count <= Math.max(maxItems, 2)) return null;
  const end = count - Math.max(1, maxItems - 2);
  return end > 1 ? { start: 1, end } : null;
}

/** The levels, also when they come in a fragment. */
function levelsOf(children: React.ReactNode): React.ReactElement<BreadcrumbItemProps>[] {
  return React.Children.toArray(children).flatMap((child) => {
    if (!React.isValidElement<BreadcrumbItemProps>(child)) return [];
    if (child.type !== React.Fragment) return [child];
    // Keys start over inside a fragment, so the fragment's own key goes in front
    return levelsOf(child.props.children).map((level) => React.cloneElement(level, { key: `${child.key}${level.key}` }));
  });
}

/** An item without a link is a level you can't go to. A component of your own counts as a link. */
const isLink = ({ type, props }: React.ReactElement<BreadcrumbItemProps>) =>
  (type !== BreadcrumbItem && !isLazy(type)) || props.href != null || props.render != null;

/** From a server component, BreadcrumbItem arrives as a lazy reference. */
const isLazy = (type: unknown) =>
  (type as { $$typeof?: symbol } | null)?.$$typeof === Symbol.for("react.lazy");

/** The words of an item, or undefined when it holds more than text. */
function plainText(node: React.ReactNode): string | undefined {
  const parts = React.Children.toArray(node);
  return parts.length > 0 && parts.every((part) => typeof part === "string" || typeof part === "number")
    ? parts.join("")
    : undefined;
}

/** Each item is drawn where the Breadcrumb puts it: in the trail, in the menu or as the back link. */
type Place = { in: "trail"; current: boolean } | { in: "menu" } | { in: "back"; label: string };
const PlaceContext = React.createContext<Place>({ in: "trail", current: false });

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--orbit-background)]";

export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
  /** Most levels in the trail, counting "…". With more, the middle folds. Default 4, 3 or more. */
  maxItems?: number;
  /** Below 768px: one back link ("responsive", default) or the folded trail ("trail"). */
  layout?: "responsive" | "trail";
  labels?: Partial<BreadcrumbLabels>;
}

const Breadcrumb = React.forwardRef<HTMLElement, BreadcrumbProps>(
  ({ className, maxItems = 4, layout = "responsive", labels, children, ...props }, ref) => {
    const words = { ...LABELS, ...labels };
    const levels = levelsOf(children);
    const last = levels.length - 1;
    const parent = levels.slice(0, Math.max(last, 0)).reverse().find(isLink);
    const isTrail = layout === "trail";

    // Phones fold sooner: the first level, "…" and the last two
    const wide = foldLevels(levels.length, maxItems);
    const narrow = isTrail && levels.length > 3 ? { start: 1, end: Math.max(levels.length - 2, wide?.end ?? 0) } : wide;
    const sameFold = wide?.end === narrow?.end;
    const hides = (fold: typeof wide, index: number) => fold != null && index >= fold.start && index < fold.end;

    const more = (fold: typeof wide, only?: string) =>
      fold && (
        <li key={`more${only ?? ""}`} data-slot="breadcrumb-more" className={cn("flex shrink-0 items-center gap-1.5", only)}>
          <Separator />
          <FoldedLevels labels={words} levels={levels.slice(fold.start, fold.end)} />
        </li>
      );

    return (
      <nav
        ref={ref}
        aria-label="Breadcrumb"
        data-slot="breadcrumb"
        data-layout={layout}
        className={cn(
          "min-w-0 max-md:flex max-md:min-h-11 max-md:items-center",
          // Nothing to go back to: no empty line on phones
          !isTrail && !parent && "max-md:hidden",
          className
        )}
        {...props}
      >
        {!isTrail && parent && (
          <div data-slot="breadcrumb-back" className="flex min-w-0 md:hidden">
            <PlaceContext.Provider value={{ in: "back", label: words.back }}>{parent}</PlaceContext.Provider>
          </div>
        )}
        <ol
          data-slot="breadcrumb-list"
          className={cn(
            "m-0 flex min-w-0 list-none items-center gap-1.5 p-0 text-sm leading-5 text-[var(--orbit-muted-foreground)]",
            !isTrail && "max-md:hidden"
          )}
        >
          {levels.map((level, index) => {
            if (hides(wide, index)) return null;
            const current = index === last;
            const name = plainText(level.props.children);
            return (
              <React.Fragment key={level.key ?? index}>
                {index === wide?.end && more(wide, sameFold ? undefined : "max-md:hidden")}
                {!sameFold && index === narrow?.end && more(narrow, "md:hidden")}
                <li
                  data-slot="breadcrumb-level"
                  className={cn(
                    "relative flex items-center gap-1.5",
                    // The trail stays on one line: the current page gives way first, then longer names
                    current ? "min-w-16 shrink-[99999]" : name === undefined ? "min-w-4" : name.length > 12 ? "min-w-16" : "shrink-0",
                    !sameFold && hides(narrow, index) && "max-md:hidden"
                  )}
                >
                  {index > 0 && <Separator />}
                  <PlaceContext.Provider value={{ in: "trail", current }}>{level}</PlaceContext.Provider>
                </li>
              </React.Fragment>
            );
          })}
        </ol>
      </nav>
    );
  }
);
Breadcrumb.displayName = "Breadcrumb";

const Separator = () => (
  <ChevronRight aria-hidden data-slot="breadcrumb-separator" className="size-4 shrink-0 opacity-70 rtl:rotate-180" />
);

/** "…", with the hidden levels in a menu (an action sheet on phones). */
function FoldedLevels({ labels, levels }: { labels: BreadcrumbLabels; levels: React.ReactElement[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={labels.more(levels.length)}
        data-slot="breadcrumb-ellipsis"
        className={cn(
          "inline-flex h-11 w-11 cursor-[var(--orbit-cursor,pointer)] items-center justify-center rounded-[calc(var(--orbit-radius)*0.75)] md:h-6 md:w-7",
          "text-[var(--orbit-muted-foreground)] transition-colors motion-reduce:transition-none",
          "hover:bg-[var(--orbit-secondary)] hover:text-[var(--orbit-foreground)] focus-visible:text-[var(--orbit-foreground)]",
          "aria-expanded:bg-[var(--orbit-secondary)] aria-expanded:text-[var(--orbit-foreground)]",
          FOCUS
        )}
      >
        <Ellipsis aria-hidden className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" title={labels.menu}>
        <PlaceContext.Provider value={{ in: "menu" }}>{levels}</PlaceContext.Provider>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export interface BreadcrumbItemProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "ref"> {
  /** Your router's link: render={<Link to="/orders" />}. */
  render?: useRender.ComponentProps<"a">["render"];
}

/** One level. Without `href` or `render` it is plain text; the last one always is. */
const BreadcrumbItem = React.forwardRef<HTMLAnchorElement, BreadcrumbItemProps>((props, ref) => {
  const place = React.useContext(PlaceContext);
  if (place.in === "menu") return <MenuLevel {...props} />;
  if (place.in === "back") return <BackLevel label={place.label} {...props} />;
  return <TrailLevel ref={ref} current={place.current} {...props} />;
});
BreadcrumbItem.displayName = "BreadcrumbItem";

const TrailLevel = React.forwardRef<HTMLAnchorElement, BreadcrumbItemProps & { current: boolean }>(
  ({ className, current, render, href, children, ...props }, ref) => {
    const link = !current && (href != null || render != null);
    const text = plainText(children);
    // Text that can't be measured here is cut too; an icon is never that wide
    const long = text === undefined || text.length > LONG_NAME;
    return useRender({
      defaultTagName: link ? "a" : "span",
      render: link ? render : undefined,
      ref,
      props: {
        "data-slot": current ? "breadcrumb-page" : link ? "breadcrumb-link" : "breadcrumb-text",
        ...(link ? { href } : {}),
        ...(current ? { "aria-current": "page" as const } : {}),
        title: text !== undefined && long ? text : undefined,
        className: cn(
          "min-w-0 truncate whitespace-nowrap [&_svg]:size-4 [&_svg]:shrink-0",
          long && "max-w-[28ch]",
          current && "font-medium text-[var(--orbit-foreground)]",
          link && [
            "-mx-1 -my-0.5 rounded-[calc(var(--orbit-radius)*0.5)] px-1 py-0.5 text-inherit underline-offset-4",
            "transition-colors hover:text-[var(--orbit-foreground)] hover:underline motion-reduce:transition-none",
            FOCUS,
            // 44px to tap on phones, nothing drawn
            "max-md:after:absolute max-md:after:-inset-y-3 max-md:after:inset-x-0",
          ],
          className
        ),
        children,
        ...(link ? props : withoutLinkProps(props)),
      },
    });
  }
);
TrailLevel.displayName = "TrailLevel";

/** What only makes sense on a link does not go on plain text. */
function withoutLinkProps(props: BreadcrumbItemProps) {
  const { onClick: _onClick, target: _target, rel: _rel, download: _download, hrefLang: _hrefLang, ping: _ping, referrerPolicy: _referrerPolicy, ...rest } = props;
  return rest;
}

/** The level above, on phones. */
function BackLevel({ className, label, render, href, id: _id, children, "aria-label": ariaLabel, ...props }: BreadcrumbItemProps & { label: string }) {
  return useRender({
    defaultTagName: "a",
    render,
    props: {
      "data-slot": "breadcrumb-back-link",
      ...(href != null ? { href } : {}),
      "aria-label": ariaLabel ? `${label} ${ariaLabel}` : undefined,
      className: cn(
        "relative -mx-1 inline-flex h-8 min-w-0 items-center rounded-[calc(var(--orbit-radius)*0.75)] px-1 text-[15px] font-medium text-[var(--orbit-muted-foreground)] no-underline",
        "transition-colors hover:text-[var(--orbit-foreground)] motion-reduce:transition-none [&_svg]:size-5 [&_svg]:shrink-0",
        FOCUS,
        // 44px to tap, nothing drawn
        "after:absolute after:-inset-y-1.5 after:inset-x-0",
        className
      ),
      ...props,
      children: (
        <>
          <ChevronLeft aria-hidden className="-ml-1 rtl:rotate-180" />
          {!ariaLabel && <span className="sr-only">{label} </span>}
          <span className="min-w-0 truncate">{children}</span>
        </>
      ),
    },
  });
}

/** A hidden level, in the menu. */
function MenuLevel({ className: _className, render, href, id: _id, children, onClick, ...props }: BreadcrumbItemProps) {
  const link = href != null || render != null;
  const own =
    React.isValidElement<{ href?: string }>(render) && href != null
      ? React.cloneElement(render, { href, ...render.props })
      : render;
  return (
    <DropdownMenuItem
      {...(props as Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect">)}
      onClick={onClick as unknown as React.MouseEventHandler<HTMLDivElement> | undefined}
      disabled={!link}
      render={
        (link ? (React.isValidElement(own) || typeof own === "function" ? own : <a href={href} />) : undefined) as
          | React.ReactElement
          | undefined
      }
    >
      {children}
    </DropdownMenuItem>
  );
}

export { Breadcrumb, BreadcrumbItem };
