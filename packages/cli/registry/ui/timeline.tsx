"use client";

import * as React from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Timeline
 *
 * The history of one thing, step by step: an order (paid, packed, shipped,
 * delivered), a premium code (made, sent, redeemed), a return.
 *
 * <Timeline aria-label="Riwayat pesanan">
 *   <TimelineItem status="done">
 *     <TimelineTitle>Dibayar</TimelineTitle>
 *     <TimelineTime dateTime="2026-12-16T09:12">16 Des, 09.12</TimelineTime>
 *   </TimelineItem>
 *   <TimelineItem status="current">
 *     <TimelineTitle>Dikemas</TimelineTitle>
 *     <TimelineDescription>Oleh Rina</TimelineDescription>
 *   </TimelineItem>
 *   <TimelineItem status="upcoming">
 *     <TimelineTitle>Dikirim</TimelineTitle>
 *   </TimelineItem>
 * </Timeline>
 *
 * Each item has a status: "done" (a check), "current" (a ring, and
 * aria-current="step"), "upcoming" (an empty dot) or "error" (a cross, for a
 * failed payment or a cancelled order). Pass `icon` for your own mark. The line
 * between two dots is solid up to the current step and dashed after it.
 * The status is spelled out for screen readers ("Done", "Current", ...), so it is
 * never told by colour alone; change the words with `statusLabels`. It is an
 * ordered list, the same on every screen size: the dots sit on the left and the
 * text wraps, so long notes read fine on a phone. size="sm" is tighter, for a card.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/timeline
 */

export type TimelineStatus = "done" | "current" | "upcoming" | "error";

const DEFAULT_STATUS_LABELS: Record<TimelineStatus, string> = {
  done: "Done",
  current: "Current",
  upcoming: "Upcoming",
  error: "Failed",
};

const TimelineContext = React.createContext<{
  size: "sm" | "default";
  statusLabels: Record<TimelineStatus, string>;
}>({ size: "default", statusLabels: DEFAULT_STATUS_LABELS });

export interface TimelineProps extends React.OlHTMLAttributes<HTMLOListElement> {
  size?: "sm" | "default";
  /** Words read to screen readers for each status. */
  statusLabels?: Partial<Record<TimelineStatus, string>>;
}

const Timeline = React.forwardRef<HTMLOListElement, TimelineProps>(
  ({ className, size = "default", statusLabels, ...props }, ref) => {
    const value = React.useMemo(
      () => ({ size, statusLabels: { ...DEFAULT_STATUS_LABELS, ...statusLabels } }),
      [size, statusLabels]
    );
    return (
      <TimelineContext.Provider value={value}>
        <ol ref={ref} data-slot="timeline" data-size={size} className={cn("flex flex-col", className)} {...props} />
      </TimelineContext.Provider>
    );
  }
);
Timeline.displayName = "Timeline";

export interface TimelineItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
  status?: TimelineStatus;
  /** Your own mark in the dot, e.g. a truck icon. */
  icon?: React.ReactNode;
}

const TimelineItem = React.forwardRef<HTMLLIElement, TimelineItemProps>(
  ({ className, status = "done", icon, children, ...props }, ref) => {
    const { size, statusLabels } = React.useContext(TimelineContext);
    const sm = size === "sm";
    return (
      <li
        ref={ref}
        data-slot="timeline-item"
        data-status={status}
        aria-current={status === "current" ? "step" : undefined}
        className={cn("group/timeline-item relative flex", sm ? "gap-3 pb-4" : "gap-3.5 pb-6", "last:pb-0", className)}
        {...props}
      >
        {/* The line down to the next dot (none after the last item) */}
        <span
          aria-hidden
          data-slot="timeline-connector"
          className={cn(
            "absolute bottom-0 w-0 border-l-2 group-last/timeline-item:hidden",
            sm ? "left-[11px] top-6" : "left-[13px] top-7",
            status === "done"
              ? "border-solid border-[var(--orbit-primary)]"
              : "border-dashed border-[color-mix(in_srgb,var(--orbit-foreground)_18%,transparent)]"
          )}
        />
        <span
          aria-hidden
          data-slot="timeline-dot"
          className={cn(
            "relative z-[1] flex shrink-0 items-center justify-center rounded-full border-2 [&_svg]:shrink-0",
            sm ? "size-6 [&_svg]:size-3.5" : "size-7 [&_svg]:size-4",
            status === "done" && "border-[var(--orbit-primary)] bg-[var(--orbit-primary)] text-[var(--orbit-primary-foreground)]",
            status === "current" &&
              "border-[var(--orbit-primary)] bg-[var(--orbit-background)] text-[var(--orbit-primary)] shadow-[0_0_0_4px_color-mix(in_srgb,var(--orbit-primary)_18%,transparent)]",
            status === "upcoming" &&
              "border-[color-mix(in_srgb,var(--orbit-foreground)_22%,transparent)] bg-[var(--orbit-background)] text-[var(--orbit-muted-foreground)]",
            status === "error" && "border-[var(--orbit-destructive)] bg-[var(--orbit-destructive)] text-[var(--orbit-destructive-foreground)]"
          )}
        >
          {icon ??
            (status === "done" ? (
              <Check strokeWidth={3} />
            ) : status === "error" ? (
              <X strokeWidth={3} />
            ) : status === "current" ? (
              <span className={cn("rounded-full bg-[var(--orbit-primary)]", sm ? "size-2" : "size-2.5")} />
            ) : null)}
        </span>
        <div
          data-slot="timeline-content"
          className={cn("flex min-w-0 flex-1 flex-col gap-0.5 [overflow-wrap:anywhere]", sm ? "pt-0.5" : "pt-1")}
        >
          <span className="sr-only">{statusLabels[status]}: </span>
          {children}
        </div>
      </li>
    );
  }
);
TimelineItem.displayName = "TimelineItem";

const TimelineTitle = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => {
    const { size } = React.useContext(TimelineContext);
    return (
      <p
        ref={ref}
        data-slot="timeline-title"
        className={cn(
          "font-medium leading-snug",
          size === "sm" ? "text-sm" : "text-[15px] md:text-sm",
          "group-data-[status=upcoming]/timeline-item:text-[var(--orbit-muted-foreground)]",
          "group-data-[status=error]/timeline-item:text-[var(--orbit-destructive)]",
          className
        )}
        {...props}
      />
    );
  }
);
TimelineTitle.displayName = "TimelineTitle";

const TimelineTime = React.forwardRef<HTMLTimeElement, React.TimeHTMLAttributes<HTMLTimeElement>>(
  ({ className, ...props }, ref) => (
    <time
      ref={ref}
      data-slot="timeline-time"
      className={cn("text-xs tabular-nums text-[var(--orbit-muted-foreground)]", className)}
      {...props}
    />
  )
);
TimelineTime.displayName = "TimelineTime";

const TimelineDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      data-slot="timeline-description"
      className={cn("text-sm text-[var(--orbit-muted-foreground)]", className)}
      {...props}
    />
  )
);
TimelineDescription.displayName = "TimelineDescription";

export { Timeline, TimelineDescription, TimelineItem, TimelineTime, TimelineTitle };
