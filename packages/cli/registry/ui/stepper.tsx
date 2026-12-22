"use client";

import * as React from "react";
import { cva } from "class-variance-authority";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Lock, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button, type ButtonProps } from "./button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./dialog";
import { Progress } from "./progress";

/**
 * glass-orbit Stepper
 *
 * A long form in 3 to 5 steps: where you are, what is done and what comes next.
 *
 * const [step, setStep] = useState("account");
 *
 * <Stepper value={step} onValueChange={setStep}>
 *   <StepperList aria-label="Open a shop">
 *     <StepperItem value="account">
 *       <StepperTitle>Account</StepperTitle>
 *       <StepperDescription>Name and email</StepperDescription>
 *     </StepperItem>
 *     <StepperItem value="shop">
 *       <StepperTitle>Shop details</StepperTitle>
 *     </StepperItem>
 *   </StepperList>
 *   <StepperPanel value="account">…</StepperPanel>
 *   <StepperPanel value="shop">…</StepperPanel>
 *   <StepperActions>
 *     <StepperBack />
 *     <StepperNext />
 *   </StepperActions>
 * </Stepper>
 *
 * Mobile first: phones show "Step 2 of 4", the title and a progress bar, and the title
 * opens a sheet with all the steps when there is one to go to. From the md breakpoint
 * (768px) up it is a row of steps, as long as its own container is wide enough for the
 * titles; in a narrow column it keeps the phone form.
 *
 * Steps before `value` are done, the one on it is current, the ones after it are upcoming.
 * Pass status="error" yourself, or status="done" on the last step when all is finished.
 * With onValueChange (or uncontrolled, with defaultValue) done steps are buttons; `linear`
 * (default) locks the steps after the current one. Without it, it only shows progress.
 *
 * StepperNext: call event.preventDefault() in its onClick, or don't change `value` in
 * onValueChange, to stay on the step; focus then goes to the first field with
 * aria-invalid="true". With type="submit" it leaves the change to your form's onSubmit.
 *
 * StepperItems go right inside StepperList (lists and fragments are fine), because the
 * phone form reads their titles. Change every built-in word with `labels`.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/stepper
 */

export type StepperStatus = "done" | "current" | "upcoming" | "error";

export interface StepperLabels {
  /** Name of the list of steps, and title of the sheet. Default "Steps" */
  steps: string;
  /** Phone form. Default "Step 2 of 4" */
  step: (step: number, total: number) => string;
  /** Under the sheet's title. Default "2 of 4" */
  position: (step: number, total: number) => string;
  /** Phone form, on the right. Default "Next: Shipping" */
  upNext: (title: React.ReactNode) => React.ReactNode;
  /** Read after the title on phones, where it opens the sheet. Default "All steps" */
  allSteps: string;
  /** Read before a step's title. Defaults "Done", "Current", "Upcoming" and "Error" */
  done: string;
  current: string;
  upcoming: string;
  error: string;
  /** Under the current step in the sheet. Default "You are here" */
  here: string;
  /** Under a locked step in the sheet. Default "Opens after step 2" */
  opensAfter: (step: number) => string;
  /** Under a disabled step in the sheet. Default "Not available" */
  unavailable: string;
  /** Close button of the sheet. Default "Close" */
  close: string;
  /** Defaults "Back", "Next" and, on the last step, "Finish" */
  back: string;
  next: string;
  finish: string;
}

const DEFAULT_LABELS: StepperLabels = {
  steps: "Steps",
  step: (step, total) => `Step ${step} of ${total}`,
  position: (step, total) => `${step} of ${total}`,
  upNext: (title) => <>Next: {title}</>,
  allSteps: "All steps",
  done: "Done",
  current: "Current",
  upcoming: "Upcoming",
  error: "Error",
  here: "You are here",
  opensAfter: (step) => `Opens after step ${step}`,
  unavailable: "Not available",
  close: "Close",
  back: "Back",
  next: "Next",
  finish: "Finish",
};

interface Step {
  value: string;
  status?: StepperStatus;
  disabled?: boolean;
  title?: React.ReactNode;
  description?: React.ReactNode;
}

/** The status a step shows: its own when you pass one, otherwise from its place next to the current step. */
export function stepperStatus(index: number, current: number, own?: StepperStatus): StepperStatus {
  return own ?? (index < current ? "done" : index === current ? "current" : "upcoming");
}

/** Whether people can go straight to a step by pressing it. */
export function canGoToStep(
  step: { status?: StepperStatus; disabled?: boolean },
  index: number,
  current: number,
  { interactive, linear }: { interactive: boolean; linear: boolean }
) {
  if (!interactive || step.disabled || index === current) return false;
  return !linear || index < current || step.status === "done";
}

type StepperContextValue = {
  steps: Step[];
  /** Place of the current step in `steps`; an unknown value counts as the first step */
  current: number;
  linear: boolean;
  interactive: boolean;
  labels: StepperLabels;
  baseId: string;
  panelRef: React.RefObject<HTMLElement | null>;
  listRef: React.RefObject<HTMLElement | null>;
  reportSteps: (steps: Step[]) => void;
  /** Changes the step; false leaves focus alone (the sheet moves it itself, once it has closed) */
  select: (value: string, moveFocus?: boolean) => void;
  /** Focus goes to the new step, or to the first wrong field when the step stays */
  followFocus: () => void;
  focusStep: () => void;
  onComplete?: () => void;
};

const StepperContext = React.createContext<StepperContextValue | null>(null);

function useStepper(part: string) {
  const context = React.useContext(StepperContext);
  if (!context) throw new Error(`${part} must be used inside <Stepper>`);
  return context;
}

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

type Parent = { children?: React.ReactNode };

/** The first element of this type among the children, in fragments and wrappers too. */
function findPart(children: React.ReactNode, type: unknown): React.ReactElement<Parent> | undefined {
  for (const child of React.Children.toArray(children)) {
    if (!React.isValidElement<Parent>(child)) continue;
    const hit = child.type === type ? child : findPart(child.props.children, type);
    if (hit) return hit;
  }
  return undefined;
}

/** The steps in the order they are written. Panels are skipped: one may hold a Stepper of its own. */
function collectSteps(children: React.ReactNode, found: Step[] = []): Step[] {
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement<Parent>(child) || child.type === StepperPanel || child.type === Stepper) return;
    if (child.type !== StepperItem) {
      collectSteps(child.props.children, found);
      return;
    }
    const { value, status, disabled, children: parts } = child.props as StepperItemProps;
    found.push({
      value,
      status,
      disabled,
      title: findPart(parts, StepperTitle)?.props.children,
      description: findPart(parts, StepperDescription)?.props.children,
    });
  });
  return found;
}

/** The panel's visible heading, or the panel itself. */
function focusPanel(panel: HTMLElement) {
  const heading = Array.from(panel.querySelectorAll<HTMLElement>("h1, h2, h3, h4, h5, h6")).find(
    (element) => element.getClientRects().length > 0
  );
  const target = heading ?? panel;
  if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
  target.setAttribute("data-stepper-focus", "");
  target.focus({ preventScroll: true });
}

/** Focuses the first field marked aria-invalid="true". False when there is none. */
function focusFirstInvalid(panel: HTMLElement) {
  for (const field of Array.from(panel.querySelectorAll<HTMLElement>('[aria-invalid="true"]'))) {
    // A group, such as radio buttons, passes it on to its first control
    for (const target of [field, ...Array.from(field.querySelectorAll<HTMLElement>("input, button, select, textarea"))]) {
      target.focus();
      if (target.ownerDocument.activeElement === target) return true;
    }
  }
  return false;
}

// ── Root ──
export interface StepperProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue"> {
  /** The current step (the `value` of its StepperItem). */
  value?: string;
  /** The first step to show when you don't keep `value` yourself. Default the first one. */
  defaultValue?: string;
  /** A step was pressed, or Back or Next. Without it a controlled Stepper only shows progress. */
  onValueChange?: (value: string) => void;
  /** Steps after the current one can't be pressed. Default true */
  linear?: boolean;
  /** StepperNext was pressed on the last step. */
  onComplete?: () => void;
  /** Your own words, for example in another language. */
  labels?: Partial<StepperLabels>;
}

const Stepper = React.forwardRef<HTMLDivElement, StepperProps>(
  (
    {
      className,
      value: valueProp,
      defaultValue,
      onValueChange,
      linear = true,
      onComplete,
      labels: labelsProp,
      onKeyDownCapture,
      onPointerDownCapture,
      children,
      ...props
    },
    forwardedRef
  ) => {
    const baseId = React.useId();
    const rootRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(forwardedRef, () => rootRef.current as HTMLDivElement);
    const panelRef = React.useRef<HTMLElement | null>(null);
    const listRef = React.useRef<HTMLElement | null>(null);

    // Read from the children, so the server renders "Step 2 of 4" too. A StepperList inside a
    // component of your own can't be seen from here: it reports its steps once it is on the page.
    const [reported, reportSteps] = React.useState<Step[]>([]);
    const written = collectSteps(children);
    const steps = written.length > 0 ? written : reported;

    const [ownValue, setOwnValue] = React.useState(defaultValue);
    const value = valueProp ?? ownValue;
    const current = Math.max(0, steps.findIndex((step) => step.value === value));
    const currentValue = steps[current]?.value;
    const interactive = onValueChange !== undefined || valueProp === undefined;

    // The step that Back, Next or a step was pressed on, until focus has followed.
    const leaving = React.useRef<string | null>(null);
    const [, setAsked] = React.useState(0);
    const followFocus = () => {
      leaving.current = currentValue ?? null;
      setAsked((count) => count + 1);
    };
    const focusStep = () => {
      const root = rootRef.current;
      if (!root) return;
      const { activeElement, body } = root.ownerDocument;
      if (panelRef.current) focusPanel(panelRef.current);
      // Without panels, only when the pressed step took focus with it
      else if (listRef.current && (!activeElement || activeElement === body)) focusPanel(listRef.current);
      // scroll-padding-top on <html> keeps it clear of a sticky header
      const padding = parseFloat(getComputedStyle(root.ownerDocument.documentElement).scrollPaddingTop) || 0;
      if (root.getBoundingClientRect().top < padding) root.scrollIntoView({ block: "start" });
    };
    // After every render: errors may come in a later one, when the server checks the step
    React.useEffect(() => {
      if (leaving.current === null) return;
      if (leaving.current !== currentValue) focusStep();
      else if (!panelRef.current || !focusFirstInvalid(panelRef.current)) return;
      leaving.current = null;
    });
    // Once they go on typing or pressing, focus stays where it is
    const stopFollowing = () => {
      leaving.current = null;
    };

    const select = (next: string, moveFocus = true) => {
      if (next === currentValue) return;
      if (moveFocus) followFocus();
      if (valueProp === undefined) setOwnValue(next);
      onValueChange?.(next);
    };

    const context: StepperContextValue = {
      steps,
      current,
      linear,
      interactive,
      labels: { ...DEFAULT_LABELS, ...labelsProp },
      baseId,
      panelRef,
      listRef,
      reportSteps,
      select,
      followFocus,
      focusStep,
      onComplete,
    };

    return (
      <StepperContext.Provider value={context}>
        <div
          ref={rootRef}
          data-slot="stepper"
          onKeyDownCapture={(event) => {
            stopFollowing();
            onKeyDownCapture?.(event);
          }}
          onPointerDownCapture={(event) => {
            stopFollowing();
            onPointerDownCapture?.(event);
          }}
          className={cn(
            "flex w-full min-w-0 scroll-mt-4 flex-col gap-6 text-[var(--orbit-foreground)] [&_[data-stepper-focus]]:outline-none",
            className
          )}
          {...props}
        >
          {children}
        </div>
      </StepperContext.Provider>
    );
  }
);
Stepper.displayName = "Stepper";

// ── The dot: a check, a number in a ring, a number, or a cross (the same as Timeline, with numbers) ──
const dotVariants = cva(
  "relative flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-[13px] font-semibold tabular-nums transition-[background-color,border-color,box-shadow] duration-200 motion-reduce:transition-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      status: {
        done: "border-[var(--orbit-primary)] bg-[var(--orbit-primary)] text-[var(--orbit-primary-foreground)]",
        current:
          "border-[var(--orbit-primary)] bg-[var(--orbit-background)] text-[color-mix(in_srgb,var(--orbit-primary)_65%,var(--orbit-foreground))]",
        upcoming:
          "border-[color-mix(in_srgb,var(--orbit-foreground)_22%,transparent)] bg-[var(--orbit-background)] text-[var(--orbit-muted-foreground)]",
        error: "border-[var(--orbit-destructive)] bg-[var(--orbit-destructive)] text-[var(--orbit-destructive-foreground)]",
      },
      /** The current step has a soft ring around it */
      halo: { true: "", false: "" },
    },
    compoundVariants: [
      { status: "current", halo: true, className: "shadow-[0_0_0_4px_color-mix(in_srgb,var(--orbit-primary)_18%,transparent)]" },
      { status: "error", halo: true, className: "shadow-[0_0_0_4px_color-mix(in_srgb,var(--orbit-destructive)_18%,transparent)]" },
    ],
  }
);

function StepperDot({ status, halo, className, children }: { status: StepperStatus; halo: boolean; className?: string; children: React.ReactNode }) {
  return (
    <span aria-hidden data-slot="stepper-dot" className={cn(dotVariants({ status, halo }), className)}>
      {status === "done" ? <Check strokeWidth={3} /> : status === "error" ? <X strokeWidth={3} /> : children}
    </span>
  );
}

const ERROR_TEXT =
  "text-[color-mix(in_srgb,var(--orbit-destructive)_75%,var(--orbit-foreground))] [.dark_&]:text-[color-mix(in_srgb,var(--orbit-destructive)_88%,var(--orbit-foreground))]";

// ── List ──
// The row needs about 9rem a step. It is measured on the list's own width (a container query),
// so a Stepper in a narrow column keeps the phone form. Written out in full for Tailwind.
const ROW_FROM = [
  { row: "md:[@container_(min-width:27rem)]:flex", summary: "md:[@container_(min-width:27rem)]:hidden" },
  { row: "md:[@container_(min-width:36rem)]:flex", summary: "md:[@container_(min-width:36rem)]:hidden" },
  { row: "md:[@container_(min-width:45rem)]:flex", summary: "md:[@container_(min-width:45rem)]:hidden" },
  { row: "md:[@container_(min-width:58rem)]:flex", summary: "md:[@container_(min-width:58rem)]:hidden" },
];

export type StepperListProps = React.HTMLAttributes<HTMLElement>;

const StepperList = React.forwardRef<HTMLElement, StepperListProps>(({ className, children, ...props }, forwardedRef) => {
  const { steps, labels, listRef, reportSteps } = useStepper("StepperList");
  const ref = React.useCallback(
    (node: HTMLElement | null) => {
      listRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [listRef, forwardedRef]
  );
  useIsoLayoutEffect(() => reportSteps(collectSteps(children)), [children, reportSteps]);
  const from = ROW_FROM[Math.min(Math.max(steps.length, 3), 6) - 3];

  return (
    <nav
      ref={ref}
      aria-label={labels.steps}
      data-slot="stepper-list"
      className={cn("w-full min-w-0 [container-type:inline-size]", className)}
      {...props}
    >
      <StepperSummary className={from.summary} />
      <ol data-slot="stepper-steps" className={cn("hidden", from.row)}>
        {children}
      </ol>
    </nav>
  );
});
StepperList.displayName = "StepperList";

/** The phone form: "Step 2 of 4", the title (opens the sheet when a step can be pressed), what is next and a bar. */
function StepperSummary({ className }: { className?: string }) {
  const { steps, current, linear, interactive, labels } = useStepper("StepperList");
  const step = steps[current];
  if (!step) return null;
  const total = steps.length;
  const failed = step.status === "error";
  const next = steps[current + 1];
  const canOpen = steps.some((item, index) => canGoToStep(item, index, current, { interactive, linear }));

  const text = (
    <>
      <span className={cn("block text-[13px] leading-[18px]", failed ? ERROR_TEXT : "text-[var(--orbit-muted-foreground)]")}>
        {labels.step(current + 1, total)}
        {failed && <>, {step.description ?? labels.error}</>}
      </span>
      <span className="flex min-w-0 items-center gap-2.5 text-[17px] font-semibold leading-[26px]">
        <span className="truncate">{step.title ?? step.value}</span>
        {canOpen && <ChevronDown aria-hidden className="size-4 shrink-0 text-[var(--orbit-muted-foreground)]" />}
      </span>
    </>
  );

  return (
    <div data-slot="stepper-summary" className={cn("grid gap-2.5", className)}>
      <div className="flex min-w-0 items-center justify-between gap-4">
        {interactive ? <StepperSheet canOpen={canOpen}>{text}</StepperSheet> : <div className="min-w-0">{text}</div>}
        {next && (
          <span className="max-w-[45%] shrink-0 truncate text-[13px] text-[var(--orbit-muted-foreground)]">
            {labels.upNext(next.title ?? next.value)}
          </span>
        )}
      </div>
      {/* The words above already say it */}
      <Progress aria-hidden value={((current + 1) / total) * 100} />
    </div>
  );
}

/** The title as a button, and the sheet with all the steps (a modal where the list is just narrow). */
function StepperSheet({ canOpen, children }: { canOpen: boolean; children: React.ReactNode }) {
  const { steps, current, linear, interactive, labels, select, focusStep } = useStepper("StepperList");
  const [open, setOpen] = React.useState(false);
  const picked = React.useRef(false);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) picked.current = false;
        setOpen(next);
      }}
    >
      {/* Only the button goes when no step can be pressed: the sheet may still be closing */}
      {canOpen ? (
        <DialogTrigger
          className="min-h-11 min-w-0 cursor-[var(--orbit-cursor,pointer)] rounded-[calc(var(--orbit-radius)*0.5)] text-left outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--orbit-background)]"
          data-slot="stepper-trigger"
        >
          {children}
          <span className="sr-only">{labels.allSteps}</span>
        </DialogTrigger>
      ) : (
        <div className="min-w-0">{children}</div>
      )}
      <DialogContent
        closeLabel={labels.close}
        size="sm"
        // After a pick, focus goes to the new step instead of back to the title
        finalFocus={() => {
          if (!picked.current) return true;
          queueMicrotask(focusStep);
          return false;
        }}
      >
        <DialogHeader>
          <DialogTitle>{labels.steps}</DialogTitle>
          <DialogDescription>{labels.position(current + 1, steps.length)}</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <ol className="grid gap-1">
            {steps.map((step, index) => {
              const status = stepperStatus(index, current, step.status);
              const isCurrent = index === current;
              const canGo = canGoToStep(step, index, current, { interactive, linear });
              const locked = interactive && !canGo && !isCurrent;
              const note =
                status === "error"
                  ? (step.description ?? labels.error)
                  : isCurrent
                    ? labels.here
                    : status === "done"
                      ? labels.done
                      : step.disabled
                        ? labels.unavailable
                        : locked
                          ? labels.opensAfter(index)
                          : (step.description ?? labels.upcoming);
              const row = (
                <>
                  <StepperDot status={status} halo={isCurrent}>
                    {index + 1}
                  </StepperDot>
                  <span className="grid min-w-0 flex-1 gap-0.5">
                    <span
                      className={cn(
                        "text-base leading-snug md:text-sm",
                        isCurrent ? "font-semibold" : "font-medium",
                        status === "upcoming" && !canGo && "text-[var(--orbit-muted-foreground)]"
                      )}
                    >
                      {step.title ?? step.value}
                    </span>
                    <span
                      className={cn("text-[13px] leading-[18px]", status === "error" ? ERROR_TEXT : "text-[var(--orbit-muted-foreground)]")}
                    >
                      {note}
                    </span>
                  </span>
                  {locked && <Lock aria-hidden className="size-4 shrink-0 text-[var(--orbit-muted-foreground)]" />}
                </>
              );
              const rowClass = "flex min-h-[60px] w-full items-center gap-3.5 rounded-[calc(var(--orbit-radius)*1.25)] px-3 py-2 text-left";
              return (
                <li
                  key={step.value}
                  data-slot="stepper-sheet-item"
                  data-status={status}
                  aria-current={isCurrent && status !== "done" ? "step" : undefined}
                  className="-mx-3"
                >
                  {canGo ? (
                    <button
                      type="button"
                      onClick={() => {
                        picked.current = true;
                        select(step.value, false);
                        setOpen(false);
                      }}
                      className={cn(
                        rowClass,
                        "cursor-[var(--orbit-cursor,pointer)] outline-none transition-colors [-webkit-tap-highlight-color:transparent]",
                        "hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_5%,transparent)] active:bg-[color-mix(in_srgb,var(--orbit-foreground)_8%,transparent)]",
                        "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--orbit-ring)]"
                      )}
                    >
                      {row}
                    </button>
                  ) : (
                    <div className={cn(rowClass, isCurrent && "bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)]")}>{row}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}

// ── Item ──
export interface StepperItemProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, "value"> {
  /** Names the step, the same as on its StepperPanel. */
  value: string;
  /** Worked out from the current step. Pass "error" for a step with mistakes. */
  status?: StepperStatus;
  /** Can't be pressed, and Back and Next skip it. */
  disabled?: boolean;
}

/** Id of a step's title, which names its panel */
const titleId = (baseId: string, value: string) => `${baseId}-title-${value.replace(/\s+/g, "-")}`;

const StepperItemContext = React.createContext<{ status: StepperStatus; titleId?: string }>({ status: "upcoming" });

const StepperItem = React.forwardRef<HTMLLIElement, StepperItemProps>(
  ({ className, value, status: ownStatus, disabled, children, ...props }, ref) => {
    const { steps, current, linear, interactive, labels, baseId, select } = useStepper("StepperItem");
    const index = steps.findIndex((step) => step.value === value);
    // Not known yet: a StepperList in your own component, before it reported its steps
    const status = stepperStatus(index < 0 ? Infinity : index, current, ownStatus);
    const isCurrent = index === current;
    const canGo = index >= 0 && canGoToStep({ status: ownStatus, disabled }, index, current, { interactive, linear });
    const context = React.useMemo(() => ({ status, titleId: titleId(baseId, value) }), [status, baseId, value]);

    const content = (
      <>
        <StepperDot
          status={status}
          halo={isCurrent}
          className={cn(
            "group-focus-visible/stepper-button:[outline:2px_solid_var(--orbit-ring)] group-focus-visible/stepper-button:[outline-offset:4px]",
            "group-hover/stepper-button:shadow-[0_0_0_4px_color-mix(in_srgb,var(--orbit-foreground)_8%,transparent)]"
          )}
        >
          {index < 0 ? null : index + 1}
        </StepperDot>
        <span className="flex min-w-0 max-w-full flex-col [overflow-wrap:anywhere]">
          <span className="sr-only">{labels[status]}: </span>
          {children}
        </span>
      </>
    );

    return (
      <li
        ref={ref}
        data-slot="stepper-item"
        data-status={status}
        data-disabled={disabled ? "" : undefined}
        aria-current={isCurrent && status !== "done" ? "step" : undefined}
        className={cn(
          "group/stepper-item relative min-w-0 flex-1 pr-4 last:max-w-[40%] last:flex-none last:pr-0",
          className
        )}
        {...props}
      >
        {/* The line to the next dot: solid up to the current step, dashed after it */}
        <span
          aria-hidden
          data-slot="stepper-connector"
          className={cn(
            "absolute left-9 right-2 top-[13px] h-0 border-t-2 group-last/stepper-item:hidden",
            status === "done" || (index >= 0 && index < current)
              ? "border-solid border-[var(--orbit-primary)]"
              : "border-dashed border-[color-mix(in_srgb,var(--orbit-foreground)_22%,transparent)]"
          )}
        />
        <StepperItemContext.Provider value={context}>
          {canGo ? (
            <button
              type="button"
              data-slot="stepper-button"
              onClick={() => select(value)}
              className="group/stepper-button flex max-w-full cursor-[var(--orbit-cursor,pointer)] flex-col items-start gap-2 text-left outline-none"
            >
              {content}
            </button>
          ) : (
            <div className="flex max-w-full flex-col items-start gap-2">{content}</div>
          )}
        </StepperItemContext.Provider>
      </li>
    );
  }
);
StepperItem.displayName = "StepperItem";

// ── Title and description of a step (spans, so they may sit in a button) ──
const StepperTitle = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(({ className, ...props }, ref) => {
  const { status, titleId: id } = React.useContext(StepperItemContext);
  return (
    <span
      ref={ref}
      id={id}
      data-slot="stepper-title"
      className={cn(
        "block text-sm leading-5",
        status === "current" ? "font-semibold" : "font-medium",
        status === "upcoming" && "text-[var(--orbit-muted-foreground)]",
        status === "error"
          ? ERROR_TEXT
          : "group-hover/stepper-button:text-[color-mix(in_srgb,var(--orbit-primary)_65%,var(--orbit-foreground))]",
        className
      )}
      {...props}
    />
  );
});
StepperTitle.displayName = "StepperTitle";

const StepperDescription = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ className, ...props }, ref) => {
    const { status } = React.useContext(StepperItemContext);
    return (
      <span
        ref={ref}
        data-slot="stepper-description"
        className={cn("block text-[13px] leading-5", status === "error" ? ERROR_TEXT : "text-[var(--orbit-muted-foreground)]", className)}
        {...props}
      />
    );
  }
);
StepperDescription.displayName = "StepperDescription";

// ── Panel ──
export interface StepperPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The `value` of its StepperItem. */
  value: string;
  /** Keep it on the page, hidden, while another step shows, so its fields keep what was typed and are sent with the form. */
  keepMounted?: boolean;
}

const StepperPanel = React.forwardRef<HTMLDivElement, StepperPanelProps>(
  ({ className, value, keepMounted = false, ...props }, forwardedRef) => {
    const { steps, current, baseId, panelRef } = useStepper("StepperPanel");
    const step = steps[current];
    const active = step?.value === value;
    const ownRef = React.useRef<HTMLDivElement | null>(null);
    const ref = React.useCallback(
      (node: HTMLDivElement | null) => {
        ownRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef]
    );
    useIsoLayoutEffect(() => {
      const panel = ownRef.current;
      if (!active || !panel) return;
      panelRef.current = panel;
      return () => {
        if (panelRef.current === panel) panelRef.current = null;
      };
    }, [active, panelRef]);

    if (!active && !keepMounted) return null;
    return (
      <div
        ref={ref}
        role="group"
        aria-labelledby={props["aria-label"] == null ? titleId(baseId, value) : undefined}
        tabIndex={-1}
        hidden={!active}
        data-slot="stepper-panel"
        // !hidden: a display class of your own, such as grid, would beat the hidden attribute
        className={cn("min-w-0 outline-none", className, !active && "!hidden")}
        {...props}
      />
    );
  }
);
StepperPanel.displayName = "StepperPanel";

// ── Actions ──
export interface StepperActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * On phones: "fixed" (default) at the bottom of the screen, or "static" under the form. Use static
   * inside a dialog, or a parent with a blur or a transform, which would hold a fixed bar inside itself.
   */
  position?: "fixed" | "static";
}

/** Back and Next: a bar at the bottom of the screen on phones, a row under the panel from md up. */
const StepperActions = React.forwardRef<HTMLDivElement, StepperActionsProps>(
  ({ className, position = "fixed", ...props }, ref) => (
    <>
      {position === "fixed" && (
        // As tall as the bar, so the end of the form can scroll out from under it
        <div
          aria-hidden
          data-slot="stepper-actions-spacer"
          className="h-[calc(4.25rem+1px+var(--orbit-safe-bottom,env(safe-area-inset-bottom,0px)))] shrink-0 md:hidden"
        />
      )}
      <div
        ref={ref}
        data-slot="stepper-actions"
        data-position={position}
        className={cn(
          "flex items-center gap-2",
          position === "fixed" && [
            // Above the on-screen keyboard, the home indicator and a BottomNavigation
            "max-md:fixed max-md:inset-x-0 max-md:bottom-[max(var(--orbit-keyboard-inset,0px),var(--orbit-bottom-navigation-height,0px))] max-md:z-40",
            "max-md:border-t max-md:border-[var(--orbit-border)] max-md:bg-[var(--orbit-background)] max-md:pt-2.5",
            "max-md:pb-[calc(0.625rem+var(--orbit-safe-bottom,env(safe-area-inset-bottom,0px)))]",
            "max-md:pl-[max(1rem,var(--orbit-safe-left,env(safe-area-inset-left,0px)))] max-md:pr-[max(1rem,var(--orbit-safe-right,env(safe-area-inset-right,0px)))]",
          ],
          className
        )}
        {...props}
      />
    </>
  )
);
StepperActions.displayName = "StepperActions";

/** The nearest step that is not disabled, in one direction. */
function neighbour(steps: Step[], current: number, by: 1 | -1) {
  for (let index = current + by; index >= 0 && index < steps.length; index += by) {
    if (!steps[index].disabled) return steps[index];
  }
  return undefined;
}

/** Goes one step back. Not there on the first step. */
const StepperBack = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, onClick, children, ...props }, ref) => {
  const { steps, current, labels, select } = useStepper("StepperBack");
  const previous = neighbour(steps, current, -1);
  if (!previous) return null;
  return (
    <Button
      ref={ref}
      type="button"
      variant="outline"
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) select(previous.value);
      }}
      className={cn(
        "h-12 text-base max-md:flex-1 max-md:px-0 max-md:border-[var(--orbit-secondary)] max-md:bg-[var(--orbit-secondary)] md:h-10 md:text-sm",
        className
      )}
      {...props}
    >
      {children ?? (
        <>
          <ArrowLeft aria-hidden className="max-md:hidden" />
          {labels.back}
        </>
      )}
    </Button>
  );
});
StepperBack.displayName = "StepperBack";

/** Goes one step on; on the last step it calls `onComplete`. */
const StepperNext = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, type = "button", onClick, children, ...props }, ref) => {
    const { steps, current, labels, select, followFocus, onComplete } = useStepper("StepperNext");
    const next = neighbour(steps, current, 1);
    return (
      <Button
        // A new button per type: one that turns into "submit" while pressed would send the form
        key={type}
        ref={ref}
        type={type}
        onClick={(event) => {
          onClick?.(event);
          followFocus();
          // A submit button leaves the step to the form's onSubmit
          if (event.defaultPrevented || type === "submit") return;
          if (next) select(next.value);
          else onComplete?.();
        }}
        className={cn("h-12 text-base max-md:flex-[2] max-md:px-0 md:ml-auto md:h-10 md:text-sm", className)}
        {...props}
      >
        {children ?? (
          <>
            {next ? labels.next : labels.finish}
            {next && <ArrowRight aria-hidden className="max-md:hidden" />}
          </>
        )}
      </Button>
    );
  }
);
StepperNext.displayName = "StepperNext";

export {
  Stepper,
  StepperList,
  StepperItem,
  StepperTitle,
  StepperDescription,
  StepperPanel,
  StepperActions,
  StepperBack,
  StepperNext,
};
