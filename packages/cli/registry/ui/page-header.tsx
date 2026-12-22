"use client";

import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@/lib/utils";

/**
 * glass-orbit PageHeader
 *
 * The top of a page: where you are, what it is, and what you can do with it.
 *
 * <PageHeader>
 *   <Breadcrumb>...</Breadcrumb>
 *   <PageHeaderContent>
 *     <PageHeaderTitle badge={<Badge variant="success" dot>Paid</Badge>}>Order #1042</PageHeaderTitle>
 *     <PageHeaderDescription>Placed on 14 March 2026</PageHeaderDescription>
 *   </PageHeaderContent>
 *   <PageHeaderActions>
 *     <Button variant="outline" className="hidden md:inline-flex">Print</Button>
 *     <Button>Fulfil order</Button>
 *     <DropdownMenu>...</DropdownMenu>
 *   </PageHeaderActions>
 * </PageHeader>
 *
 * It has no surface and sits at the top of AppShellMain. Breadcrumb is a component of its
 * own (glass-orbit add breadcrumb) and goes in as the first child.
 *
 * Mobile first: the title is 22px, and the actions are a row under the text where buttons
 * with words share the width and an icon button stays 44px. Show two at most there: hide
 * the others with className="hidden md:inline-flex" and repeat them in a DropdownMenu, which
 * opens as an action sheet. From the md breakpoint (768px) up the title is 24px and the
 * actions sit on the right, level with it. Long titles and descriptions wrap.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/page-header
 */

const PageHeader = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(({ className, ...props }, ref) => (
  <header
    ref={ref}
    data-slot="page-header"
    className={cn(
      "flex w-full min-w-0 flex-col text-[var(--orbit-foreground)]",
      "md:grid md:grid-cols-[minmax(0,1fr)_auto] md:items-start md:gap-x-6",
      // A Breadcrumb, or anything else of yours, takes a line of its own
      "[&>:not([data-slot=page-header-content]):not([data-slot=page-header-actions])]:col-span-full",
      "md:[&>[data-slot=breadcrumb]]:mb-3",
      className
    )}
    {...props}
  />
));
PageHeader.displayName = "PageHeader";

/** The title with its description. */
const PageHeaderContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} data-slot="page-header-content" className={cn("grid min-w-0 gap-1 md:col-start-1 md:gap-1.5", className)} {...props} />
  )
);
PageHeaderContent.displayName = "PageHeaderContent";

export interface PageHeaderTitleProps extends Omit<useRender.ComponentProps<"h1">, "ref"> {
  /** A status next to the title. It is beside the heading, not inside it, and moves under a long title. */
  badge?: React.ReactNode;
}

/** An <h1>. Pass `render` for another level: <PageHeaderTitle render={<h2 />}>Orders</PageHeaderTitle> */
const PageHeaderTitle = React.forwardRef<HTMLHeadingElement, PageHeaderTitleProps>(
  ({ className, render, badge, ...props }, ref) => {
    const heading = useRender({
      defaultTagName: "h1",
      render,
      ref,
      props: {
        "data-slot": "page-header-title",
        className: cn(
          "m-0 min-w-0 break-words text-[22px] font-semibold leading-7 tracking-tight md:text-2xl md:leading-8",
          className
        ),
        ...props,
      },
    });
    return (
      <div data-slot="page-header-heading" className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
        {heading}
        {badge}
      </div>
    );
  }
);
PageHeaderTitle.displayName = "PageHeaderTitle";

const PageHeaderDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      data-slot="page-header-description"
      className={cn("m-0 min-w-0 break-words text-sm leading-5 text-[var(--orbit-muted-foreground)]", className)}
      {...props}
    />
  )
);
PageHeaderDescription.displayName = "PageHeaderDescription";

/** The page's buttons. On phones two at most; put the rest in a DropdownMenu. */
const PageHeaderActions = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="page-header-actions"
      className={cn(
        "mt-4 flex items-center gap-2 max-md:[&>:not([data-size=icon])]:flex-1",
        // 40px buttons next to a 32px title line: 4px up puts them level
        "md:col-start-2 md:-mt-1 md:shrink-0 md:justify-end",
        className
      )}
      {...props}
    />
  )
);
PageHeaderActions.displayName = "PageHeaderActions";

export { PageHeader, PageHeaderContent, PageHeaderTitle, PageHeaderDescription, PageHeaderActions };
