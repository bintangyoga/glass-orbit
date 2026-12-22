"use client";

import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Spinner
 *
 * The ring from Button, on its own, for short waits where the shape of the content is
 * not known yet:
 *
 * <Spinner />
 * <Spinner size="sm" label="Checking stock" />
 * <Spinner layout="center" size="lg" label="Loading orders" />
 *
 * sm is 16px, md 24px (default) and lg 40px. The label sits beside the ring, or below it
 * with layout="center", which fills its parent and centres both ways. `hideLabel` keeps
 * the label for screen readers only; without a label they hear "Loading".
 *
 * `delay` waits before anything shows, so a quick load does not flash: 300ms with
 * layout="center", otherwise 0. The space is kept while it waits. tone="current" takes
 * the colour of the text around it in place of the primary colour.
 *
 * It is a role="status", so the label is announced politely. Put aria-busy on the part
 * of the page that waits. One turn takes --orbit-duration-spin (0.8s); with reduced
 * motion the ring stands still and fades slowly. No surface, so no `glass` prop.
 *
 * Know the shape of the content? Use Skeleton. Know how far it is? Use Progress. For an
 * action, use `loading` on Button.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/spinner
 */

const spinnerVariants = cva("items-center text-[var(--orbit-muted-foreground)]", {
  variants: {
    size: {
      sm: "gap-2 text-sm",
      md: "gap-3 text-sm",
      lg: "gap-4 text-base",
    },
    layout: {
      inline: "inline-flex align-middle",
      center: "flex h-full w-full flex-1 flex-col justify-center py-4 text-center",
    },
    /** Colour of the ring; "current" follows the text for the label too. */
    tone: {
      primary: "",
      current: "text-current",
    },
  },
  defaultVariants: { size: "md", layout: "inline", tone: "primary" },
});

/** Ring sizes in px: the line gets a little thicker, so the big ones do not look heavy. */
const RING = {
  sm: { size: 16, line: 2, className: "size-4" },
  md: { size: 24, line: 2.5, className: "size-6" },
  lg: { size: 40, line: 3, className: "size-10" },
} as const;

export interface SpinnerProps
  extends Omit<useRender.ComponentProps<"span">, "ref" | "children">,
    VariantProps<typeof spinnerVariants> {
  /** What is loading. Shown next to the ring. Without it screen readers hear "Loading". */
  label?: React.ReactNode;
  /** Keeps the label for screen readers only. */
  hideLabel?: boolean;
  /** How long to wait before it shows, in ms. Default: 300 with layout="center", otherwise 0 */
  delay?: number;
}

const Spinner = React.forwardRef<HTMLSpanElement, SpinnerProps>(
  ({ className, size, layout, tone, label, hideLabel = false, delay: delayProp, render, ...props }, ref) => {
    const delay = delayProp ?? (layout === "center" ? 300 : 0);
    const [waited, setWaited] = React.useState(false);
    React.useEffect(() => {
      if (delay <= 0) return;
      const timer = setTimeout(() => setWaited(true), delay);
      return () => clearTimeout(timer);
    }, [delay]);
    const shown = delay <= 0 || waited;

    const ring = RING[size ?? "md"];
    const middle = ring.size / 2;
    const radius = (ring.size - ring.line) / 2;
    const body = (
      <>
        <svg
          viewBox={`0 0 ${ring.size} ${ring.size}`}
          fill="none"
          aria-hidden="true"
          data-slot="spinner-ring"
          className={cn(
            "shrink-0 animate-spin [animation-duration:var(--orbit-duration-spin,0.8s)] motion-reduce:animate-pulse",
            ring.className,
            tone !== "current" && "text-[var(--orbit-primary)]"
          )}
        >
          <circle cx={middle} cy={middle} r={radius} stroke="currentColor" strokeOpacity="0.3" strokeWidth={ring.line} />
          <path
            d={`M${middle} ${ring.line / 2}a${radius} ${radius} 0 0 1 ${radius} ${radius}`}
            stroke="currentColor"
            strokeWidth={ring.line}
            strokeLinecap="round"
          />
        </svg>
        <span data-slot="spinner-label" className={hideLabel || label == null ? "sr-only" : undefined}>
          {label ?? "Loading"}
        </span>
      </>
    );

    return useRender({
      defaultTagName: "span",
      render,
      ref,
      props: {
        role: "status",
        "data-slot": "spinner",
        className: cn("relative", spinnerVariants({ size, layout, tone }), className),
        ...props,
        // While it waits the same content holds the space, unseen and unread. Then new
        // elements replace it, which is what makes screen readers announce the label.
        children: shown ? (
          body
        ) : (
          <span aria-hidden data-slot="spinner-wait" className="invisible contents">
            {body}
          </span>
        ),
      },
    });
  }
);
Spinner.displayName = "Spinner";

export { Spinner, spinnerVariants };
