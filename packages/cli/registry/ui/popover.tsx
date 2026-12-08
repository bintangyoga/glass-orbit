import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Popover
 *
 * A glass panel anchored to its trigger, for small pickers and extra details.
 * It stays a popover at every width; for a phone friendly picker reach for
 * DatePicker or Select, which become a bottom sheet on small screens.
 *
 * <Popover>
 *   <PopoverTrigger asChild><Button variant="outline">Details</Button></PopoverTrigger>
 *   <PopoverContent>...</PopoverContent>
 * </Popover>
 *
 * Needs the `motion` styles (added by `glass-orbit add popover`).
 *
 * @see https://orbitdesign.vercel.app/docs/components/popover
 */

const Popover = PopoverPrimitive.Root;
const PopoverTrigger = PopoverPrimitive.Trigger;
const PopoverAnchor = PopoverPrimitive.Anchor;
const PopoverClose = PopoverPrimitive.Close;

const PopoverContent = React.forwardRef<
  React.ComponentRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
>(({ className, align = "start", sideOffset = 6, style, ...props }, ref) => (
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Content
      ref={ref}
      align={align}
      sideOffset={sideOffset}
      collisionPadding={8}
      style={{ transformOrigin: "var(--radix-popover-content-transform-origin)", ...style }}
      className={cn(
        "orbit-popover z-50 w-72 max-w-[calc(100vw-1rem)] rounded-[calc(var(--orbit-radius)*1.25)] p-4 outline-none",
        "border border-[var(--orbit-border)] text-[var(--orbit-popover-foreground)]",
        "bg-[color-mix(in_srgb,var(--orbit-popover)_calc(var(--orbit-surface-opacity,0.92)*100%),transparent)]",
        "backdrop-blur-2xl backdrop-saturate-150",
        "shadow-[0_12px_40px_-12px_color-mix(in_srgb,var(--orbit-shadow,#000)_40%,transparent),inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
        className
      )}
      {...props}
    />
  </PopoverPrimitive.Portal>
));
PopoverContent.displayName = "PopoverContent";

export { Popover, PopoverTrigger, PopoverAnchor, PopoverClose, PopoverContent };
