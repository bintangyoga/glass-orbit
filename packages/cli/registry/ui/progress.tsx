"use client";

import * as React from "react";
import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Progress
 *
 * A progress bar built from parts, so you can arrange it your own way. With no
 * children it draws the bar:
 *
 * <Progress value={62} aria-label="Uploading report.pdf" />
 *
 * With children you place the parts yourself:
 *
 * <Progress value={62}>
 *   <div className="flex justify-between">
 *     <ProgressLabel>Uploading report.pdf</ProgressLabel>
 *     <ProgressValue />
 *   </div>
 *   <ProgressTrack>
 *     <ProgressIndicator />
 *   </ProgressTrack>
 * </Progress>
 *
 * `value` is 0 to 100 (set `min` and `max` for another range). Without a value
 * (`value={null}`) it is indeterminate: a soft pulsing segment, still a progressbar
 * for screen readers. `size` is "sm" (4px), "md" (6px, default) or "lg" (10px);
 * `tone` is "default", "success" or "danger". `ProgressCircle` draws a ring with the
 * same props. glass={false} gives a solid track. Motion uses the
 * --orbit-ease-press and --orbit-duration-press variables and stops with reduced motion.
 *
 * Built on Base UI Progress: value, min, max, format, locale, getAriaValueText.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/progress
 */

type ProgressSize = "sm" | "md" | "lg";
type ProgressTone = "default" | "success" | "danger";

export interface ProgressProps extends Omit<ProgressPrimitive.Root.Props, "className"> {
  className?: string;
  size?: ProgressSize;
  tone?: ProgressTone;
  /** Glass track (default) or solid. */
  glass?: boolean;
}

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  ({ className, size = "md", tone = "default", glass = true, children, ...props }, ref) => (
    <ProgressPrimitive.Root
      ref={ref}
      data-slot="progress"
      data-size={size}
      data-tone={tone}
      data-orbit-glass={glass ? undefined : "off"}
      className={cn("group/progress flex w-full flex-col gap-1.5", className)}
      {...props}
    >
      {children ?? (
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      )}
    </ProgressPrimitive.Root>
  )
);
Progress.displayName = "Progress";

const ProgressTrack = React.forwardRef<HTMLDivElement, Omit<ProgressPrimitive.Track.Props, "className"> & { className?: string }>(
  ({ className, ...props }, ref) => (
    <ProgressPrimitive.Track
      ref={ref}
      data-slot="progress-track"
      className={cn(
        "relative h-1.5 w-full overflow-hidden rounded-full",
        "group-data-[size=sm]/progress:h-1 group-data-[size=lg]/progress:h-2.5",
        "bg-[color-mix(in_srgb,var(--orbit-foreground)_12%,transparent)]",
        "[[data-orbit-glass=off]_&]:bg-[color-mix(in_srgb,var(--orbit-foreground)_12%,var(--orbit-card))]",
        className
      )}
      {...props}
    />
  )
);
ProgressTrack.displayName = "ProgressTrack";

const ProgressIndicator = React.forwardRef<
  HTMLDivElement,
  Omit<ProgressPrimitive.Indicator.Props, "className"> & { className?: string }
>(({ className, ...props }, ref) => (
  <ProgressPrimitive.Indicator
    ref={ref}
    data-slot="progress-indicator"
    className={cn(
      "h-full rounded-full bg-[var(--orbit-primary)]",
      "group-data-[tone=success]/progress:bg-[var(--orbit-success,#169a4f)]",
      "group-data-[tone=danger]/progress:bg-[var(--orbit-destructive)]",
      "transition-[width] duration-[var(--orbit-duration-press,300ms)] ease-[var(--orbit-ease-press,cubic-bezier(0.4,0,0.2,1))]",
      "motion-reduce:transition-none",
      "data-[indeterminate]:w-1/3 data-[indeterminate]:animate-pulse motion-reduce:data-[indeterminate]:animate-none",
      className
    )}
    {...props}
  />
));
ProgressIndicator.displayName = "ProgressIndicator";

const ProgressLabel = React.forwardRef<HTMLSpanElement, Omit<ProgressPrimitive.Label.Props, "className"> & { className?: string }>(
  ({ className, ...props }, ref) => (
    <ProgressPrimitive.Label
      ref={ref}
      data-slot="progress-label"
      className={cn("text-sm font-medium text-[var(--orbit-foreground)]", className)}
      {...props}
    />
  )
);
ProgressLabel.displayName = "ProgressLabel";

const ProgressValue = React.forwardRef<HTMLSpanElement, Omit<ProgressPrimitive.Value.Props, "className"> & { className?: string }>(
  ({ className, ...props }, ref) => (
    <ProgressPrimitive.Value
      ref={ref}
      data-slot="progress-value"
      className={cn("text-sm font-semibold tabular-nums text-[var(--orbit-foreground)]", className)}
      {...props}
    />
  )
);
ProgressValue.displayName = "ProgressValue";

export interface ProgressCircleProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** 0 to 100. Leave it out (or null) for an indeterminate ring. */
  value?: number | null;
  /** Diameter in px. Default 40. */
  diameter?: number;
  /** Ring thickness in px. Default 4. */
  thickness?: number;
  tone?: ProgressTone;
  /** What to draw inside the ring, such as the value. */
  children?: React.ReactNode;
}

const ProgressCircle = React.forwardRef<HTMLDivElement, ProgressCircleProps>(
  ({ className, value = null, diameter = 40, thickness = 4, tone = "default", children, ...props }, ref) => {
    const radius = (diameter - thickness) / 2;
    const circumference = 2 * Math.PI * radius;
    const clamped = value == null ? null : Math.min(100, Math.max(0, value));
    return (
      <div
        ref={ref}
        role="progressbar"
        data-slot="progress-circle"
        data-tone={tone}
        data-indeterminate={clamped == null ? "" : undefined}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped == null ? undefined : Math.round(clamped)}
        style={{ width: diameter, height: diameter }}
        className={cn("group/progress relative inline-grid shrink-0 place-items-center", className)}
        {...props}
      >
        <svg width={diameter} height={diameter} viewBox={`0 0 ${diameter} ${diameter}`} aria-hidden className="-rotate-90">
          <circle
            cx={diameter / 2}
            cy={diameter / 2}
            r={radius}
            fill="none"
            strokeWidth={thickness}
            className={cn(
              "stroke-[color-mix(in_srgb,var(--orbit-foreground)_12%,transparent)]",
              "[[data-orbit-glass=off]_&]:stroke-[color-mix(in_srgb,var(--orbit-foreground)_12%,var(--orbit-card))]"
            )}
          />
          <circle
            cx={diameter / 2}
            cy={diameter / 2}
            r={radius}
            fill="none"
            strokeWidth={thickness}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - (clamped ?? 25) / 100)}
            className={cn(
              "stroke-[var(--orbit-primary)] transition-[stroke-dashoffset] duration-[var(--orbit-duration-press,300ms)] motion-reduce:transition-none",
              "group-data-[tone=success]/progress:stroke-[var(--orbit-success,#169a4f)]",
              "group-data-[tone=danger]/progress:stroke-[var(--orbit-destructive)]",
              clamped == null && "origin-center animate-spin motion-reduce:animate-none"
            )}
          />
        </svg>
        {children != null && (
          <span className="absolute inset-0 grid place-items-center text-xs font-semibold tabular-nums text-[var(--orbit-foreground)]">
            {children}
          </span>
        )}
      </div>
    );
  }
);
ProgressCircle.displayName = "ProgressCircle";

export { Progress, ProgressTrack, ProgressIndicator, ProgressLabel, ProgressValue, ProgressCircle };
