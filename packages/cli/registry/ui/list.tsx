"use client";

import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit List
 *
 * Rows with a picture or icon, a title, a line under it, and something at the end:
 * orders, people, places to choose from, settings.
 *
 * <ListGroup>
 *   <ListLabel action={<a href="/orders">View all</a>}>Recent orders</ListLabel>
 *   <List>
 *     <Item render={<a href="/orders/1042" />}>
 *       <ItemMedia variant="image"><img src="/mug.jpg" alt="" /></ItemMedia>
 *       <ItemContent>
 *         <ItemTitle>Ceramic mug set</ItemTitle>
 *         <ItemDescription>#1042 · 2 items</ItemDescription>
 *       </ItemContent>
 *       <ItemMeta>$48.00 <Badge variant="success">Paid</Badge></ItemMeta>
 *     </Item>
 *   </List>
 * </ListGroup>
 *
 * Link, button or static: with a link in `render` (or your router's Link) or an `onClick`
 * the whole row can be tapped. The link or button is the title itself, stretched over the
 * row, so such a row needs an ItemTitle. ItemActions sits above it with its own buttons: a
 * button is never inside a link. Put every other control of the row in ItemActions.
 * Links get a chevron (chevron={false} hides it). With neither, the row is static.
 *
 * `selected` gives a tint and a check mark, aria-pressed on buttons and aria-current on
 * links. For a choice in a form use RadioGroup or ChoiceGrid. `disabled` takes the row out
 * of the tab order.
 *
 * Mobile first: rows are at least 56px tall and ItemMeta stacks. From the md breakpoint
 * (768px) up the title is 14px and ItemMeta runs in one line, its first child last. Titles
 * stay on one line, descriptions wrap.
 *
 * variant="glass" (default), "solid", or "plain" (no surface: straight inside a Card, where
 * the lines reach the card's edges, or on the page). glass={false} is the same as "solid".
 *
 * @see https://orbit.bintangyoga.dev/docs/components/list
 */

type Render = useRender.ComponentProps<"a">["render"];

const INK = "text-[color-mix(in_srgb,var(--orbit-primary)_70%,var(--orbit-foreground))]";

// ── Group and its label ──
const GroupContext = React.createContext<string | undefined>(undefined);

/** A List with a heading above it. The ListLabel names the List. */
const ListGroup = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <GroupContext.Provider value={React.useId()}>
      <div ref={ref} data-slot="list-group" className={cn("flex w-full min-w-0 flex-col gap-2", className)} {...props} />
    </GroupContext.Provider>
  )
);
ListGroup.displayName = "ListGroup";

export interface ListLabelProps extends Omit<useRender.ComponentProps<"h3">, "ref" | "id"> {
  /** Something at the end of the line, like a "View all" link. It is not part of the heading. */
  action?: React.ReactNode;
}

/** An <h3>. Pass `render` for the level that fits your page: <ListLabel render={<h2 />}>Team</ListLabel> */
const ListLabel = React.forwardRef<HTMLHeadingElement, ListLabelProps>(
  ({ className, render, action, ...props }, ref) => {
    const id = React.useContext(GroupContext);
    const heading = useRender({
      defaultTagName: "h3",
      render,
      ref,
      props: {
        id,
        "data-slot": "list-label",
        className: cn("min-w-0 text-[13px] font-medium leading-5 text-[var(--orbit-muted-foreground)]", className),
        ...props,
      },
    });
    return (
      <div data-slot="list-label-row" className="flex items-center justify-between gap-4 px-1">
        {heading}
        {action != null && (
          <div
            data-slot="list-label-action"
            className={cn(
              "shrink-0 text-[13px] font-medium leading-5",
              "[&>a:not([data-slot])]:relative [&>a:not([data-slot])]:rounded-[4px] [&>a:not([data-slot])]:underline-offset-2",
              "[&>a:not([data-slot])]:text-[color-mix(in_srgb,var(--orbit-primary)_70%,var(--orbit-foreground))]",
              "[&>a:not([data-slot]):hover]:underline",
              "[&>a:not([data-slot]):focus-visible]:outline-none [&>a:not([data-slot]):focus-visible]:ring-2 [&>a:not([data-slot]):focus-visible]:ring-[var(--orbit-ring)]",
              "[&>a:not([data-slot]):focus-visible]:ring-offset-2 [&>a:not([data-slot]):focus-visible]:ring-offset-[var(--orbit-background)]",
              // 44px to tap on phones, nothing drawn
              "max-md:[&>a:not([data-slot])::after]:absolute max-md:[&>a:not([data-slot])::after]:-inset-x-1 max-md:[&>a:not([data-slot])::after]:-inset-y-3 max-md:[&>a:not([data-slot])::after]:content-['']"
            )}
          >
            {action}
          </div>
        )}
      </div>
    );
  }
);
ListLabel.displayName = "ListLabel";

// ── List ──
const listVariants = cva("m-0 w-full min-w-0 list-none p-0 text-[var(--orbit-card-foreground)]", {
  variants: {
    variant: {
      glass: [
        "rounded-[calc(var(--orbit-radius)*1.5)] border border-[var(--orbit-border)] [--orbit-list-px:1rem]",
        "[--orbit-list-corner:calc(var(--orbit-radius)*1.5-1px)]",
        "bg-[color-mix(in_srgb,var(--orbit-card)_65%,transparent)] backdrop-blur-xl backdrop-saturate-150",
        "shadow-[0_8px_32px_-12px_color-mix(in_srgb,var(--orbit-shadow,#000)_25%,transparent),inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
        // Solid when glass is turned off on a parent (data-orbit-glass="off")
        "[[data-orbit-glass=off]_&]:bg-[var(--orbit-card)] [[data-orbit-glass=off]_&]:backdrop-blur-none [[data-orbit-glass=off]_&]:backdrop-saturate-100",
        "[[data-orbit-glass=off]_&]:shadow-[0_1px_2px_0_rgb(0_0_0/0.05)]",
      ].join(" "),
      solid: [
        "rounded-[calc(var(--orbit-radius)*1.5)] border border-[var(--orbit-border)] [--orbit-list-px:1rem]",
        "[--orbit-list-corner:calc(var(--orbit-radius)*1.5-1px)]",
        "bg-[var(--orbit-card)] shadow-[0_1px_2px_0_rgb(0_0_0/0.05)]",
      ].join(" "),
      // Straight inside a Card: rows take the card's own side padding, so lines reach its edges
      plain: [
        "[--orbit-list-corner:0px] [--orbit-list-px:0px] [[data-slot=card]>&]:border-[var(--orbit-border)]",
        "max-sm:[[data-slot=card]>&]:[--orbit-list-px:1rem] sm:[[data-slot=card]>&]:[--orbit-list-px:1.5rem]",
        "[[data-slot=card]>&:not(:first-child)]:border-t",
        "max-sm:[[data-slot=card]>&:first-child]:-mt-4 sm:[[data-slot=card]>&:first-child]:-mt-6",
        "max-sm:[[data-slot=card]>&:last-child]:-mb-4 sm:[[data-slot=card]>&:last-child]:-mb-6",
        // Where the list touches the card's own corners, a filled or focused row follows them
        "[[data-slot=card]>&]:[--orbit-list-corner:calc(var(--orbit-radius)*1.5-1px)]",
      ].join(" "),
    },
  },
  defaultVariants: { variant: "glass" },
});

export interface ListProps extends React.HTMLAttributes<HTMLUListElement>, VariantProps<typeof listVariants> {
  /** false gives a solid surface, like variant="solid". */
  glass?: boolean;
}

const List = React.forwardRef<HTMLUListElement, ListProps>(({ className, variant, glass = true, ...props }, ref) => {
  const labelId = React.useContext(GroupContext);
  const look = variant ?? "glass";
  return (
    <ul
      ref={ref}
      // Safari drops the list role from a ul without bullets
      role="list"
      data-slot="list"
      data-variant={look}
      data-orbit-glass={glass ? undefined : "off"}
      aria-labelledby={props["aria-label"] ? undefined : labelId}
      className={cn(listVariants({ variant: !glass && look === "glass" ? "solid" : look }), className)}
      {...props}
    />
  );
});
List.displayName = "List";

// ── Item ──
interface ItemContextValue {
  kind: "link" | "button" | "static";
  render?: Render;
  onClick?: React.MouseEventHandler<HTMLElement>;
  selected?: boolean;
  disabled: boolean;
  /** Set while the row has an ItemDescription. */
  descriptionId?: string;
  setDescriptionId: (id: string | undefined) => void;
}
const ItemContext = React.createContext<ItemContextValue>({
  kind: "static",
  disabled: false,
  setDescriptionId: () => {},
});

export interface ItemProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, "onClick"> {
  /** A link that opens from anywhere on the row: render={<a href="/orders/1042" />} or your router's Link. */
  render?: Render;
  /** Without `render` this makes the row a button. */
  onClick?: React.MouseEventHandler<HTMLElement>;
  /** Tint and check mark. true or false also sets aria-pressed on a button. */
  selected?: boolean;
  disabled?: boolean;
  /** The arrow at the end. Default: links only. */
  chevron?: boolean;
  /** Read out for a selected row that is neither link nor button. Default "Selected". */
  selectedLabel?: string;
}

const Item = React.forwardRef<HTMLLIElement, ItemProps>(
  (
    { className, render, onClick, selected, disabled = false, chevron, selectedLabel = "Selected", children, ...props },
    ref
  ) => {
    const [descriptionId, setDescriptionId] = React.useState<string>();
    const isButton = React.isValidElement(render) ? render.type === "button" : !render;
    const kind = !render && !onClick ? "static" : isButton ? "button" : "link";
    const context = React.useMemo<ItemContextValue>(
      () => ({ kind, render, onClick, selected, disabled, descriptionId, setDescriptionId }),
      [kind, render, onClick, selected, disabled, descriptionId]
    );
    const active = kind !== "static" && !disabled;

    return (
      <ItemContext.Provider value={context}>
        <li
          ref={ref}
          data-slot="item"
          data-kind={kind}
          data-selected={selected || undefined}
          data-disabled={disabled || undefined}
          className={cn(
            "relative isolate flex min-h-14 items-center gap-3 px-[var(--orbit-list-px,1rem)] py-2.5",
            "[&:not(:first-child)]:border-t [&:not(:first-child)]:border-[var(--orbit-border)]",
            // The first and last row follow the corners of the list
            "first:rounded-t-[var(--orbit-list-corner,0px)] last:rounded-b-[var(--orbit-list-corner,0px)]",
            "[[data-slot=card]>[data-variant=plain]:not(:first-child)>&]:rounded-t-none [[data-slot=card]>[data-variant=plain]:not(:last-child)>&]:rounded-b-none",
            "transition-colors duration-150 motion-reduce:transition-none",
            selected && "bg-[color-mix(in_srgb,var(--orbit-primary)_10%,transparent)]",
            active && [
              // Hover, press and focus of the row's own link or button, not of its actions
              selected
                ? "[&:has([data-slot=item-target]:hover:not(:active))]:bg-[color-mix(in_srgb,var(--orbit-primary)_13%,transparent)] [&:has([data-slot=item-target]:active)]:bg-[color-mix(in_srgb,var(--orbit-primary)_16%,transparent)]"
                : "[&:has([data-slot=item-target]:hover:not(:active))]:bg-[color-mix(in_srgb,var(--orbit-secondary)_60%,transparent)] [&:has([data-slot=item-target]:active)]:bg-[var(--orbit-secondary)]",
              "[&:has([data-slot=item-target]:focus-visible)]:shadow-[inset_0_0_0_2px_var(--orbit-ring)]",
            ],
            // Not the row itself: its line stays as strong as the others
            disabled && "[&>*]:opacity-50",
            className
          )}
          {...props}
        >
          {children}
          {selected ? (
            <>
              <Check aria-hidden data-slot="item-check" className={cn("size-5 shrink-0", INK)} />
              {kind === "static" && <span className="sr-only">{selectedLabel}</span>}
            </>
          ) : (chevron ?? kind === "link") ? (
            <ChevronRight
              aria-hidden
              data-slot="item-chevron"
              className="size-4 shrink-0 text-[var(--orbit-muted-foreground)] rtl:rotate-180"
            />
          ) : null}
        </li>
      </ItemContext.Provider>
    );
  }
);
Item.displayName = "Item";

const ignoreClick = (event: React.MouseEvent) => event.preventDefault();

/** The row's link or button: the title's text, with an area that covers the row. */
function ItemTarget({ children }: { children: React.ReactNode }) {
  const { kind, render, onClick, selected, disabled, descriptionId } = React.useContext(ItemContext);
  const isLink = kind === "link";
  const offLink = isLink && disabled;
  const element = React.isValidElement<React.AnchorHTMLAttributes<HTMLElement>>(render) ? render : undefined;

  return useRender({
    defaultTagName: "button",
    // A disabled link loses its href; a router's Link keeps it but can't be followed
    render:
      offLink && element
        ? React.cloneElement(element, { onClick: ignoreClick, ...(element.type === "a" ? { href: undefined } : {}) })
        : (render as useRender.ComponentProps<"button">["render"]),
    props: {
      "data-slot": "item-target",
      "aria-describedby": descriptionId,
      className: cn(
        "block w-full min-w-0 cursor-[var(--orbit-cursor,pointer)] truncate text-left text-inherit no-underline outline-none",
        "after:absolute after:inset-0 after:z-[1] after:content-['']",
        disabled && "cursor-not-allowed"
      ),
      ...(isLink ? { "aria-current": selected ? ("true" as const) : undefined } : { type: "button" as const, "aria-pressed": selected, disabled }),
      ...(offLink ? { role: "link", "aria-disabled": true, tabIndex: -1 } : {}),
      onClick: offLink ? ignoreClick : onClick,
      children,
    },
  });
}

// ── Parts of an item ──
const itemMediaVariants = cva("relative flex shrink-0 items-center justify-center overflow-hidden", {
  variants: {
    variant: {
      icon: "size-9 rounded-[var(--orbit-radius)] bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)] [&_svg]:size-5",
      image: [
        "size-11 rounded-[var(--orbit-radius)] border border-[var(--orbit-border)] bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)]",
        "[&>img]:size-full [&>img]:object-cover [&_svg]:size-5",
      ].join(" "),
      avatar: [
        "size-10 rounded-full bg-[color-mix(in_srgb,var(--orbit-primary)_14%,transparent)] text-sm font-semibold",
        "text-[color-mix(in_srgb,var(--orbit-primary)_60%,var(--orbit-foreground))] [.dark_&]:text-[color-mix(in_srgb,var(--orbit-primary)_85%,var(--orbit-foreground))]",
        "[&>img]:size-full [&>img]:object-cover [&_svg]:size-5",
      ].join(" "),
    },
  },
  defaultVariants: { variant: "icon" },
});

export interface ItemMediaProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof itemMediaVariants> {}

/**
 * An icon in a square, a picture, or a round avatar (a photo or initials). Icons and
 * initials are hidden from screen readers, since the title already says it.
 */
const ItemMedia = React.forwardRef<HTMLDivElement, ItemMediaProps>(({ className, variant, children, ...props }, ref) => {
  const { selected } = React.useContext(ItemContext);
  const isText = typeof children === "string";
  return (
    <div
      ref={ref}
      data-slot="item-media"
      data-variant={variant ?? "icon"}
      aria-hidden={(variant ?? "icon") === "icon" || isText || undefined}
      className={cn(itemMediaVariants({ variant }), selected && (variant ?? "icon") === "icon" && INK, className)}
      {...props}
    >
      {children}
    </div>
  );
});
ItemMedia.displayName = "ItemMedia";

/** The title with its description; takes the room that is left. */
const ItemContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} data-slot="item-content" className={cn("min-w-0 flex-1", className)} {...props} />
  )
);
ItemContent.displayName = "ItemContent";

export type ItemTitleProps = Omit<useRender.ComponentProps<"div">, "ref">;

/**
 * One line, cut with "…". In a row that is a link or button it holds that link or button.
 * Pass `render` when each row needs a heading: <ItemTitle render={<h3 />}>Orders</ItemTitle>
 */
const ItemTitle = React.forwardRef<HTMLDivElement, ItemTitleProps>(({ className, render, children, ...props }, ref) => {
  const { kind } = React.useContext(ItemContext);
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: {
      "data-slot": "item-title",
      className: cn("truncate text-[15px] font-medium leading-[22px] md:text-sm md:leading-5", className),
      children: kind === "static" ? children : <ItemTarget>{children}</ItemTarget>,
      ...props,
    },
  });
});
ItemTitle.displayName = "ItemTitle";

/** The line under the title. It wraps, and describes the row's link or button to screen readers. */
const ItemDescription = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, id, ...props }, ref) => {
    const { selected, setDescriptionId } = React.useContext(ItemContext);
    const autoId = React.useId();
    const descriptionId = id ?? autoId;
    React.useEffect(() => {
      setDescriptionId(descriptionId);
      return () => setDescriptionId(undefined);
    }, [descriptionId, setDescriptionId]);
    return (
      <div
        ref={ref}
        id={descriptionId}
        data-slot="item-description"
        className={cn(
          "text-[13px] leading-5 [overflow-wrap:anywhere]",
          // A little darker on the tint of a selected row, to keep 4.5:1
          selected
            ? "text-[color-mix(in_srgb,var(--orbit-muted-foreground)_85%,var(--orbit-foreground))]"
            : "text-[var(--orbit-muted-foreground)]",
          className
        )}
        {...props}
      />
    );
  }
);
ItemDescription.displayName = "ItemDescription";

/** A value at the end of the row: an amount, a status. The first child is on top on phones and last from 768px up. */
const ItemMeta = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="item-meta"
      className={cn(
        "flex shrink-0 flex-col items-end gap-0.5 whitespace-nowrap text-right text-[15px] leading-[22px] tabular-nums",
        "md:flex-row-reverse md:items-center md:gap-4 md:text-sm md:leading-5",
        className
      )}
      {...props}
    />
  )
);
ItemMeta.displayName = "ItemMeta";

/** The row's own buttons, menu or switch. They sit above the row's link, as targets of their own. */
const ItemActions = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="item-actions"
      className={cn(
        "relative z-[2] flex shrink-0 items-center gap-1",
        // An icon button at the very end: its icon, not its empty edge, lines up with the row's padding
        "[&:last-child:has(>[data-size=icon]:last-child)]:-mr-2.5 md:[&:last-child:has(>[data-size=icon]:last-child)]:-mr-1",
        className
      )}
      {...props}
    />
  )
);
ItemActions.displayName = "ItemActions";

export {
  List,
  ListGroup,
  ListLabel,
  Item,
  ItemMedia,
  ItemContent,
  ItemTitle,
  ItemDescription,
  ItemMeta,
  ItemActions,
  listVariants,
  itemMediaVariants,
};
