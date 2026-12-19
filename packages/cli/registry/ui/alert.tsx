"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Alert
 *
 * A message in the page: info, success, warning or an error.
 *
 * <Alert variant="destructive">
 *   <AlertTitle>Sign-in failed</AlertTitle>
 *   <AlertDescription>That Google account is not invited to this dashboard.</AlertDescription>
 *   <AlertAction><Button variant="secondary">Try again</Button></AlertAction>
 * </Alert>
 *
 * Mobile first: an action sits under the text and fills the width on phones, and
 * moves to the right from the md breakpoint (768px) up. The destructive variant is
 * announced at once (role="alert"); the others politely (role="status"). Pass your
 * own `role` to change that, or role={undefined} for a message that is there from
 * the start and needs no announcement.
 *
 * Colours: info follows --orbit-primary, success --orbit-success, warning
 * --orbit-warning and destructive --orbit-destructive (success and warning fall
 * back to green and amber when the theme has no value for them).
 * glass={false} gives an opaque surface.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/alert
 */

const alertVariants = cva(
  [
    "relative grid w-full grid-cols-[auto_1fr] items-start gap-x-3 gap-y-1 rounded-[var(--orbit-radius)] border px-3.5 py-3 text-sm sm:px-4",
    "md:grid-cols-[auto_1fr_auto]",
    "border-[color-mix(in_srgb,var(--alert-tone)_35%,var(--orbit-border))]",
    "text-[var(--orbit-card-foreground)]",
  ].join(" "),
  {
    variants: {
      variant: {
        info: "[--alert-tone:var(--orbit-info,var(--orbit-primary))]",
        success: "[--alert-tone:var(--orbit-success,#16a34a)]",
        warning: "[--alert-tone:var(--orbit-warning,#d97706)]",
        destructive: "[--alert-tone:var(--orbit-destructive)]",
      },
      glass: {
        true: [
          "bg-[color-mix(in_srgb,var(--alert-tone)_10%,color-mix(in_srgb,var(--orbit-card)_65%,transparent))]",
          "backdrop-blur-xl backdrop-saturate-150",
          "shadow-[inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
          // Solid when glass is turned off on a parent
          "[[data-orbit-glass=off]_&]:bg-[color-mix(in_srgb,var(--alert-tone)_10%,var(--orbit-card))] [[data-orbit-glass=off]_&]:backdrop-blur-none [[data-orbit-glass=off]_&]:shadow-none",
        ].join(" "),
        false: "bg-[color-mix(in_srgb,var(--alert-tone)_10%,var(--orbit-card))]",
      },
    },
    defaultVariants: { variant: "info", glass: true },
  }
);

const ICONS = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  destructive: CircleAlert,
} as const;

export type AlertVariant = keyof typeof ICONS;

export interface AlertProps
  extends React.HTMLAttributes<HTMLDivElement>,
    Omit<VariantProps<typeof alertVariants>, "glass"> {
  /** Glass surface (default) or opaque. */
  glass?: boolean;
  /** Your own icon, or false for none. Defaults to an icon for the variant. */
  icon?: React.ReactNode | false;
}

const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant, glass = true, icon, children, ...props }, ref) => {
    const v: AlertVariant = variant ?? "info";
    const Icon = ICONS[v];
    const shownIcon = icon === false ? null : icon ?? <Icon />;
    return (
      <div
        ref={ref}
        role={v === "destructive" ? "alert" : "status"}
        data-slot="alert"
        data-variant={v}
        data-orbit-glass={glass ? undefined : "off"}
        className={cn(
          alertVariants({ variant: v, glass }),
          !shownIcon && "grid-cols-[1fr] md:grid-cols-[1fr_auto]",
          className
        )}
        {...props}
      >
        {shownIcon && (
          <span
            aria-hidden
            data-slot="alert-icon"
            className="col-start-1 row-[1/span_2] mt-px flex text-[var(--alert-tone)] [&_svg]:size-4 [&_svg]:shrink-0"
          >
            {shownIcon}
          </span>
        )}
        {children}
      </div>
    );
  }
);
Alert.displayName = "Alert";

const AlertTitle = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      data-slot="alert-title"
      className={cn(
        "col-start-1 font-semibold leading-snug [[data-slot=alert-icon]~&]:col-start-2",
        "[[data-variant=destructive]>&]:text-[var(--alert-tone)]",
        className
      )}
      {...props}
    />
  )
);
AlertTitle.displayName = "AlertTitle";

const AlertDescription = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="alert-description"
      className={cn(
        "col-start-1 leading-relaxed text-[var(--orbit-muted-foreground)] [&_p]:leading-relaxed",
        "[[data-slot=alert-icon]~&]:col-start-2",
        className
      )}
      {...props}
    />
  )
);
AlertDescription.displayName = "AlertDescription";

/**
 * Buttons for the alert. Under the text and full width on phones (44px buttons
 * stay easy to tap); on the right, beside the text, from 768px up.
 */
const AlertAction = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="alert-action"
      className={cn(
        "col-[1/-1] mt-2 flex flex-col gap-2 [&>*]:w-full",
        "[[data-slot=alert-icon]~&]:col-[2/-1]",
        "md:col-[2] md:row-[1/span_2] md:mt-0 md:flex-row md:items-center md:self-center md:[&>*]:w-auto",
        "md:[[data-slot=alert-icon]~&]:col-[3]",
        className
      )}
      {...props}
    />
  )
);
AlertAction.displayName = "AlertAction";

export { Alert, AlertTitle, AlertDescription, AlertAction, alertVariants };
