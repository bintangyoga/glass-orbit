"use client";

import * as React from "react";
import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Avatar
 *
 * A photo when there is one, then up to two initials, then an icon:
 *
 * <Avatar name="Ada Park" src={url} size="md" status="online" />
 *
 * The fallback shows until the photo has loaded, and again when it fails. Without a name
 * it is a person icon; an icon as children takes the place of the initials, for a team or
 * a store: <Avatar name="Harbour Goods" shape="rounded"><Store /></Avatar>
 * Or place the parts yourself, straight inside Avatar:
 *
 * <Avatar size="lg">
 *   <AvatarImage src={url} alt="Ada Park" />
 *   <AvatarFallback>AP</AvatarFallback>
 *   <AvatarStatus status="away" />
 * </Avatar>
 *
 * Sizes: xs 24, sm 32, md 40, lg 56 and xl 80px, on phones and desktop alike.
 * tone="auto" picks one of six tints from the name, so a person keeps their colour
 * everywhere. Each tint can be changed: --orbit-avatar-blue, -teal, -green, -amber,
 * -rose, -violet.
 *
 * A group shows `max` people and counts the rest. `total` is the real number when you
 * load only a few. AvatarGroupCount takes `render`, to open the full list:
 *
 * <AvatarGroup max={4} total={8} size="sm" aria-label="Team">
 *   {people.map((p) => <Avatar key={p.id} name={p.name} src={p.photo} />)}
 *   <AvatarGroupCount render={<button type="button" />} />
 * </AvatarGroup>
 *
 * The ring around group members and status marks has the page colour; set
 * --orbit-avatar-ring when they sit on another surface. An avatar is not interactive by
 * itself: with render={<a href="…" />} or a button it gets hover, focus and disabled
 * looks, and a 44px touch area on phones.
 *
 * Screen readers hear the name once, then the status ("Ada Park, online"). Next to a
 * visible name pass alt="". No glass surface, so no `glass` prop. Built on Base UI Avatar.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/avatar
 */

type WithClassName<P> = Omit<P, "className"> & { className?: string };

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
export type AvatarStatusValue = "online" | "away" | "busy" | "offline";

const TINTS = ["blue", "teal", "green", "amber", "rose", "violet"] as const;
export type AvatarTint = (typeof TINTS)[number];
export type AvatarTone = AvatarTint | "neutral" | "auto";

/** Up to two initials: the first letter of the first and of the last word. */
export function avatarInitials(name: string): string {
  const letters = name
    .split(/\s+/)
    .map((word) => word.match(/[\p{L}\p{N}]/u)?.[0])
    .filter((letter) => letter !== undefined);
  const picked = letters.length > 1 ? [letters[0], letters[letters.length - 1]] : letters;
  return picked.join("").toUpperCase();
}

/** The same name always gives the same tint, whatever its case or spacing. */
export function avatarTint(name: string): AvatarTint {
  let hash = 27409;
  for (const char of name.trim().replace(/\s+/g, " ").toLowerCase()) {
    hash = Math.imul(hash ^ char.codePointAt(0)!, 16777619);
  }
  hash ^= hash >>> 15;
  return TINTS[(hash >>> 0) % TINTS.length];
}

interface AvatarContextValue {
  size: AvatarSize;
  /** What screen readers hear. undefined: unknown, "": already said next to it. */
  label?: string;
}

const AvatarContext = React.createContext<AvatarContextValue>({ size: "md" });
const AvatarGroupContext = React.createContext<{ size: AvatarSize; hidden: number; label: string } | null>(null);

const TINT =
  "bg-[color-mix(in_srgb,var(--orbit-avatar-tint)_18%,var(--orbit-background))] text-[color-mix(in_srgb,var(--orbit-avatar-tint)_60%,var(--orbit-foreground))]";

const RING = "ring-2 ring-[var(--orbit-avatar-ring,var(--orbit-background))]";

const avatarVariants = cva(
  [
    "relative isolate inline-flex shrink-0 select-none items-center justify-center align-middle font-semibold",
    // Only as a link or a button: a wash on hover, a focus ring, a 44px touch area on phones
    "outline-none [&:is(a,button)]:cursor-[var(--orbit-cursor,pointer)]",
    "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:content-['']",
    "after:bg-[color-mix(in_srgb,var(--orbit-foreground)_10%,transparent)] after:opacity-0",
    "after:transition-opacity after:duration-150 motion-reduce:after:transition-none",
    "[&:is(a,button):hover]:after:opacity-100",
    "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--orbit-avatar-ring,var(--orbit-background))]",
    "disabled:pointer-events-none disabled:opacity-50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
  ].join(" "),
  {
    variants: {
      size: {
        xs: "size-6 text-[10px] leading-none [&:is(a,button)]:before:-inset-[10px]",
        sm: "size-8 text-xs leading-none [&:is(a,button)]:before:-inset-[6px]",
        md: "size-10 text-sm leading-none [&:is(a,button)]:before:-inset-[2px]",
        lg: "size-14 text-xl leading-none",
        xl: "size-20 text-[28px] leading-none",
      },
      shape: {
        round: "rounded-full",
        // Teams, stores and companies
        rounded: "rounded-[var(--orbit-radius)]",
      },
      tone: {
        blue: `[--orbit-avatar-tint:var(--orbit-avatar-blue,#0090fe)] ${TINT}`,
        teal: `[--orbit-avatar-tint:var(--orbit-avatar-teal,#0d9488)] ${TINT}`,
        green: `[--orbit-avatar-tint:var(--orbit-avatar-green,#169a4f)] ${TINT}`,
        amber: `[--orbit-avatar-tint:var(--orbit-avatar-amber,#b76e00)] ${TINT}`,
        rose: `[--orbit-avatar-tint:var(--orbit-avatar-rose,#e11d48)] ${TINT}`,
        violet: `[--orbit-avatar-tint:var(--orbit-avatar-violet,#7c3aed)] ${TINT}`,
        neutral: [
          "bg-[var(--orbit-secondary)] text-[var(--orbit-secondary-foreground)]",
          "[&_[data-slot=avatar-fallback]_svg]:text-[color-mix(in_srgb,var(--orbit-muted-foreground)_80%,var(--orbit-foreground))]",
        ].join(" "),
      },
    },
    compoundVariants: [
      {
        size: ["xs", "sm", "md"],
        className:
          "[&:is(a,button)]:before:absolute [&:is(a,button)]:before:content-[''] md:[&:is(a,button)]:before:hidden",
      },
    ],
    defaultVariants: { size: "md", shape: "round", tone: "neutral" },
  }
);

export interface AvatarProps
  extends WithClassName<AvatarPrimitive.Root.Props>,
    Omit<VariantProps<typeof avatarVariants>, "tone" | "size"> {
  /** Gives the initials, the tint and what screen readers hear. */
  name?: string;
  src?: string;
  /** What screen readers hear in place of `name`. Pass "" next to a visible name. */
  alt?: string;
  /** Default: "md", or the size of the AvatarGroup around it */
  size?: AvatarSize;
  /** Default: "auto", a tint from the name; neutral for an icon. */
  tone?: AvatarTone;
  status?: AvatarStatusValue;
  /** The status in words, for screen readers. Default: the English word */
  statusLabel?: string;
  /** Your own icon in place of the initials, or AvatarImage, AvatarFallback and AvatarStatus. */
  children?: React.ReactNode;
}

/** From a server component the parts arrive as lazy references, so those count as parts too. */
const isPart = (child: React.ReactNode) =>
  React.isValidElement(child) &&
  (child.type === AvatarImage ||
    child.type === AvatarFallback ||
    child.type === AvatarStatus ||
    (child.type as { $$typeof?: symbol }).$$typeof === Symbol.for("react.lazy"));

const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(
  ({ className, name, src, alt, size: sizeProp, shape, tone = "auto", status, statusLabel, children, ...props }, ref) => {
    const group = React.useContext(AvatarGroupContext);
    const size = sizeProp ?? group?.size ?? "md";
    const label = alt ?? name;
    const own = React.Children.toArray(children);
    const parts = own.some(isPart);
    const initials = own.length > 0 || !name ? "" : avatarInitials(name);

    let color = tone;
    if (color === "auto") color = name && (parts || initials) ? avatarTint(name) : "neutral";

    const context = React.useMemo(() => ({ size, label }), [size, label]);

    return (
      <AvatarContext.Provider value={context}>
        <AvatarPrimitive.Root
          ref={ref}
          data-slot="avatar"
          data-size={size}
          className={cn(avatarVariants({ size, shape, tone: color }), group && RING, className)}
          {...props}
        >
          {parts ? (
            children
          ) : (
            <>
              {src ? <AvatarImage src={src} /> : null}
              <AvatarFallback>{own.length > 0 ? children : initials || <UserRound />}</AvatarFallback>
              {status ? <AvatarStatus status={status} label={statusLabel} /> : null}
            </>
          )}
        </AvatarPrimitive.Root>
      </AvatarContext.Provider>
    );
  }
);
Avatar.displayName = "Avatar";

export type AvatarImageProps = WithClassName<AvatarPrimitive.Image.Props>;

/** The photo. `alt` defaults to the Avatar's own alt or name. */
const AvatarImage = React.forwardRef<HTMLImageElement, AvatarImageProps>(({ className, alt, ...props }, ref) => {
  const { label } = React.useContext(AvatarContext);
  return (
    <AvatarPrimitive.Image
      ref={ref}
      data-slot="avatar-image"
      alt={alt ?? label ?? ""}
      className={cn(
        "absolute inset-0 size-full rounded-[inherit] object-cover data-[error]:opacity-0 data-[loading]:opacity-0",
        className
      )}
      {...props}
    />
  );
});
AvatarImage.displayName = "AvatarImage";

export type AvatarFallbackProps = WithClassName<AvatarPrimitive.Fallback.Props>;

/** Initials or an icon. When the Avatar has a name, that is read in place of what is drawn. */
const AvatarFallback = React.forwardRef<HTMLSpanElement, AvatarFallbackProps>(
  ({ className, children, ...props }, ref) => {
    const { label } = React.useContext(AvatarContext);
    return (
      <AvatarPrimitive.Fallback
        ref={ref}
        data-slot="avatar-fallback"
        className={cn(
          "flex size-full items-center justify-center rounded-[inherit]",
          "[&_svg]:size-1/2 [&_svg]:shrink-0",
          className
        )}
        {...props}
      >
        {label === undefined ? (
          children
        ) : (
          <>
            <span aria-hidden className="contents">
              {children}
            </span>
            {label ? <span className="sr-only">{label}</span> : null}
          </>
        )}
      </AvatarPrimitive.Fallback>
    );
  }
);
AvatarFallback.displayName = "AvatarFallback";

const STATUS_COLOR: Record<AvatarStatusValue, string> = {
  online: "text-[var(--orbit-success,#169a4f)] [.dark_&]:text-[var(--orbit-success,#34c274)]",
  away: "text-[var(--orbit-warning,#b76e00)] [.dark_&]:text-[var(--orbit-warning,#f0a93b)]",
  busy: "text-[var(--orbit-destructive)]",
  offline: "text-[var(--orbit-muted-foreground)]",
};

const STATUS_SIZE: Record<AvatarSize, string> = {
  xs: "size-2",
  sm: "size-2.5",
  md: "size-3",
  lg: "size-3.5",
  xl: "size-5",
};

export interface AvatarStatusProps extends Omit<React.ComponentPropsWithoutRef<"span">, "children"> {
  status: AvatarStatusValue;
  /** The word for screen readers. Default: the status in English */
  label?: string;
}

/** The mark in the corner. Each status has its own shape, so it never rests on colour alone. */
const AvatarStatus = React.forwardRef<HTMLSpanElement, AvatarStatusProps>(
  ({ className, status, label: word = status, ...props }, ref) => {
    const { size, label } = React.useContext(AvatarContext);
    return (
      <span
        ref={ref}
        data-slot="avatar-status"
        data-status={status}
        className={cn(
          "absolute bottom-0 end-0 z-[1] rounded-full bg-[var(--orbit-avatar-ring,var(--orbit-background))]",
          RING,
          STATUS_SIZE[size],
          STATUS_COLOR[status],
          className
        )}
        {...props}
      >
        <svg viewBox="0 0 14 14" fill="none" aria-hidden="true" className="block size-full">
          {status === "offline" ? (
            <circle cx="7" cy="7" r="5.75" stroke="currentColor" strokeWidth="2.5" />
          ) : (
            <circle cx="7" cy="7" r="7" fill="currentColor" />
          )}
          {status === "away" ? (
            <path
              d="M7 4v3l2.4 1.6"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="stroke-white [.dark_&]:stroke-[#2a1a00]"
            />
          ) : null}
          {status === "busy" ? <rect x="3.4" y="5.9" width="7.2" height="2.2" rx="0.5" fill="#fff" /> : null}
        </svg>
        <span className="sr-only">{label === "" ? word : `, ${word}`}</span>
      </span>
    );
  }
);
AvatarStatus.displayName = "AvatarStatus";

/** How far each person slides under the next one. */
const OVERLAP: Record<AvatarSize, string> = {
  xs: "[&>li+li]:-ms-1",
  sm: "[&>li+li]:-ms-[5px]",
  md: "[&>li+li]:-ms-1.5",
  lg: "[&>li+li]:-ms-2",
  xl: "[&>li+li]:-ms-3",
};

export interface AvatarGroupProps extends React.ComponentPropsWithoutRef<"ul"> {
  /** How many people show before the count. Default: 4 */
  max?: number;
  /** The real number of people, when you load only a few of them. */
  total?: number;
  size?: AvatarSize;
  /** What the count says to screen readers. Default: "4 more people" */
  moreLabel?: (count: number) => string;
}

/** Give it a name with aria-label, such as "Team". */
const AvatarGroup = React.forwardRef<HTMLUListElement, AvatarGroupProps>(
  (
    {
      className,
      max = 4,
      total,
      size = "md",
      moreLabel = (count) => `${count} more ${count === 1 ? "person" : "people"}`,
      children,
      ...props
    },
    ref
  ) => {
    const all = React.Children.toArray(children);
    const isCount = (child: React.ReactNode) => React.isValidElement(child) && child.type === AvatarGroupCount;
    const people = all.filter((child) => !isCount(child));
    const shown = people.slice(0, Math.max(0, max));
    const hidden = Math.max(total ?? 0, people.length) - shown.length;

    return (
      <AvatarGroupContext.Provider value={{ size, hidden, label: moreLabel(hidden) }}>
        <ul
          ref={ref}
          // Safari drops the list role when the bullets are gone
          role="list"
          data-slot="avatar-group"
          className={cn(
            "m-0 flex w-fit list-none items-center p-0",
            // Touch areas reach up and down only, not over the next person; the focused one is on top
            "[&_:is(a,button)]:before:!inset-x-0 [&_:is(a,button):focus-visible]:z-10",
            OVERLAP[size],
            className
          )}
          {...props}
        >
          {shown.map((person, index) => (
            <li key={React.isValidElement(person) ? person.key : index} className="flex">
              {person}
            </li>
          ))}
          {hidden > 0 ? <li className="flex">{all.find(isCount) ?? <AvatarGroupCount />}</li> : null}
        </ul>
      </AvatarGroupContext.Provider>
    );
  }
);
AvatarGroup.displayName = "AvatarGroup";

export interface AvatarGroupCountProps extends Omit<useRender.ComponentProps<"span">, "ref"> {
  /** Default: the number of people an AvatarGroup leaves out */
  count?: number;
}

/** "+4" at the end of a group. AvatarGroup adds one by itself; pass yours to give it `render`. */
const AvatarGroupCount = React.forwardRef<HTMLSpanElement, AvatarGroupCountProps>(
  ({ className, count: countProp, render, children, ...props }, ref) => {
    const group = React.useContext(AvatarGroupContext);
    const count = countProp ?? group?.hidden ?? 0;
    return useRender({
      defaultTagName: "span",
      render,
      ref,
      props: {
        "data-slot": "avatar-group-count",
        className: cn(avatarVariants({ size: group?.size, tone: "neutral" }), RING, "tabular-nums", className),
        ...props,
        children: children ?? (
          <>
            <span aria-hidden>+{count}</span>
            <span className="sr-only">{group && countProp === undefined ? group.label : `${count} more`}</span>
          </>
        ),
      },
    });
  }
);
AvatarGroupCount.displayName = "AvatarGroupCount";

export { Avatar, AvatarImage, AvatarFallback, AvatarStatus, AvatarGroup, AvatarGroupCount, avatarVariants };
