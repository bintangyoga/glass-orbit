"use client";

import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { CircleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { RemovableChip } from "./chip";

/**
 * glass-orbit TagInput
 *
 * A text field that collects free words as tags. For a choice from a list use MultiSelect.
 *
 * <Field>
 *   <FieldLabel>Tags</FieldLabel>
 *   <TagInput value={tags} onValueChange={setTags} placeholder="Add a tag" />
 *   <FieldDescription>Type a word, then press Enter or a comma.</FieldDescription>
 * </Field>
 *
 * Enter or a comma adds what is typed (`splitOn` changes the comma), and a pasted list
 * is split on it, on tabs and on new lines. A tag that is already there is not added
 * twice, whatever its capitals: the field turns red and says so, unless allowDuplicates.
 * `max` limits how many, and validate={(tag) => "message"} turns a word away.
 *
 * Keyboard: Backspace or Left in an empty box goes to the last tag, Left and Right move
 * between tags, Backspace or Delete takes one off, Escape goes back to the box.
 *
 * Mobile first: no sheet, because there is no list. Tags are 36px tall on phones and the
 * whole tag is the button that removes it; 28px with an X from the md breakpoint (768px)
 * up. The text is 17px on phones, so iOS does not zoom.
 *
 * In a <form>, `name` posts every tag under that name, and a reset brings `defaultValue`
 * back. Inside a Field the label, hint and error are linked to it; the Field's own
 * `validate` gets the text in the box, not the tags. All built-in text changes with `labels`.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/tag-input
 */

export type TagRejectReason = "duplicate" | "limit" | "invalid";

export interface TagRejection {
  tag: string;
  reason: TagRejectReason;
  /** What `validate` returned. */
  message?: string;
}

export interface TagInputLabels {
  /** Name of the X on a tag, for screen readers. */
  remove: (tag: string) => string;
  /** Under the field, when the tag is already there. */
  duplicate: (tag: string) => string;
  /** Under the field, when there are `max` tags. */
  limit: (max: number) => string;
  /** Read out after a change. */
  added: (tags: string[], count: number) => string;
  removed: (tag: string, count: number) => string;
}

const defaultLabels: TagInputLabels = {
  remove: (tag) => `Remove ${tag}`,
  duplicate: (tag) => `“${tag}” is already in the list.`,
  limit: (max) => `You can add up to ${max}.`,
  added: (tags, count) => `${tags.join(", ")} added, ${count} in the list`,
  removed: (tag, count) => `${tag} removed, ${count} in the list`,
};

/** Splits text at any of the separators, trimmed, without empty parts. */
export function splitTags(text: string, separators: readonly string[]) {
  let parts = [text];
  for (const separator of separators) if (separator) parts = parts.flatMap((part) => part.split(separator));
  return parts.map((part) => part.trim()).filter(Boolean);
}

export interface AddTagsOptions {
  max?: number;
  allowDuplicates?: boolean;
  validate?: (tag: string, tags: string[]) => string | null | undefined | void;
}

/** Adds the words that may be added, and tells why the others were not. */
export function addTags(current: readonly string[], words: readonly string[], options: AddTagsOptions = {}) {
  const { max = Infinity, allowDuplicates = false, validate } = options;
  const tags = [...current];
  const rejected: TagRejection[] = [];
  for (const tag of words) {
    const same = (other: string) => other.toLocaleLowerCase() === tag.toLocaleLowerCase();
    const message = validate?.(tag, tags);
    if (!allowDuplicates && tags.some(same)) rejected.push({ tag, reason: "duplicate" });
    else if (message) rejected.push({ tag, reason: "invalid", message });
    else if (tags.length >= max) rejected.push({ tag, reason: "limit" });
    else tags.push(tag);
  }
  return { tags, rejected };
}

export interface TagInputProps
  extends Omit<InputPrimitive.Props, "className" | "value" | "defaultValue" | "onValueChange" | "type" | "max" | "size">,
    AddTagsOptions {
  /** Class of the field (the box around the tags). */
  className?: string;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (tags: string[]) => void;
  /** What ends a tag, besides Enter. Default [","]. Pasted text is also split on tabs and new lines. */
  splitOn?: readonly string[];
  /** Words that were not added, with the reason. */
  onReject?: (rejections: TagRejection[]) => void;
  /** Corner shape. Default: the app's --orbit-shape, else rounded. */
  shape?: "rounded" | "pill";
  /** Frosted (default) or solid. */
  glass?: boolean;
  labels?: Partial<TagInputLabels>;
}

const COMMA = [","];
const SHAPE = {
  rounded: "[--orbit-control-radius:var(--orbit-radius)]",
  pill: "[--orbit-control-radius:9999px]",
} as const;

// A pill field stays a pill on one line, and gets round corners, not half circles, when it grows
const FIELD = [
  "group/tag-input relative flex w-full min-w-0 cursor-text flex-wrap items-center gap-x-1 gap-y-2 rounded-[min(var(--orbit-control-radius,var(--orbit-radius)),1.375rem)] p-[3px] min-h-11 md:min-h-10 md:gap-1 md:p-[5px]",
  "border border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_36%,var(--orbit-input))))] [.dark_&]:border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_18%,var(--orbit-input))))]",
  "bg-[var(--orbit-field,color-mix(in_srgb,var(--orbit-foreground)_1%,var(--orbit-background)))] [.dark_&]:bg-[var(--orbit-field,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background)))] backdrop-blur-md",
  "data-[orbit-glass=off]:[--orbit-field:var(--orbit-background)] [[data-orbit-glass=off]_&]:[--orbit-field:var(--orbit-background)]",
  "data-[orbit-glass=off]:backdrop-blur-none [[data-orbit-glass=off]_&]:backdrop-blur-none",
  "text-[var(--orbit-foreground)] transition-[border-color,box-shadow] duration-150 motion-reduce:transition-none",
  // ! because the states must win over the dark border above
  "data-[focused]:!border-[var(--orbit-ring)] data-[focused]:ring-[3px] data-[focused]:ring-[color-mix(in_srgb,var(--orbit-ring)_30%,transparent)]",
  "has-[input[aria-invalid=true]]:!border-[var(--orbit-destructive)] has-[input[aria-invalid=true]]:ring-[color-mix(in_srgb,var(--orbit-destructive)_25%,transparent)]",
  "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:!border-[var(--orbit-field-disabled-border,var(--orbit-border))] has-[input:disabled]:!bg-[var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background)))] has-[input:disabled]:text-[var(--orbit-muted-foreground)]",
  "[.dark_&]:has-[input:disabled]:!bg-[var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_2.5%,var(--orbit-background)))]",
  // Read-only: the same grey as disabled, with the text and border of a ready field
  "has-[input[readonly]:not(:disabled)]:!bg-[var(--orbit-field-readonly,var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background))))] [.dark_&]:has-[input[readonly]:not(:disabled)]:!bg-[var(--orbit-field-readonly,var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_2.5%,var(--orbit-background))))]",
  // Hover mixes some of the text colour into the border. Focus, error and disabled have borders of their own
  "[@media(hover:hover)]:[&:hover:not(:has(input[readonly]))]:[--orbit-field-lift:var(--orbit-field-hover,20%)]",
].join(" ");

// The ring is on the whole tag, not on its X
const TAG =
  "h-9 max-w-full shrink data-[disabled]:border-[color-mix(in_srgb,var(--orbit-primary)_20%,transparent)] data-[disabled]:bg-[color-mix(in_srgb,var(--orbit-primary)_6%,transparent)] data-[disabled]:text-inherit data-[disabled]:opacity-100 has-[button:focus-visible]:border-[var(--orbit-ring)] has-[button:focus-visible]:ring-[3px] has-[button:focus-visible]:ring-[color-mix(in_srgb,var(--orbit-ring)_30%,transparent)] md:h-7";

/** Unique keys, also when the same tag is there twice. */
function withKeys(tags: readonly string[]) {
  const seen = new Map<string, number>();
  return tags.map((tag) => {
    const count = seen.get(tag) ?? 0;
    seen.set(tag, count + 1);
    return { tag, key: `${tag}\n${count}` };
  });
}

const TagInput = React.forwardRef<HTMLInputElement, TagInputProps>(
  (
    {
      className,
      value,
      defaultValue,
      onValueChange,
      max,
      allowDuplicates,
      validate,
      splitOn = COMMA,
      onReject,
      shape,
      glass = true,
      labels: labelsProp,
      name,
      form,
      required,
      disabled,
      readOnly,
      placeholder,
      onKeyDown,
      onPaste,
      onFocus,
      onBlur,
      ...props
    },
    forwardedRef
  ) => {
    const labels = { ...defaultLabels, ...labelsProp };
    const [own, setOwn] = React.useState<string[]>(defaultValue ?? []);
    const tags = value ?? own;
    const [draft, setDraft] = React.useState("");
    const [error, setError] = React.useState<string | null>(null);
    const [message, setMessage] = React.useState("");
    const [focused, setFocused] = React.useState(false);
    const errorId = React.useId();

    const inputRef = React.useRef<HTMLInputElement | null>(null);
    const ref = React.useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef]
    );

    // A form reset brings the first tags back and empties the box
    const [initial] = React.useState(own);
    React.useEffect(() => {
      const owner = inputRef.current?.form;
      const reset = (event: Event) =>
        setTimeout(() => {
          if (event.defaultPrevented) return;
          setOwn(initial);
          setDraft("");
          setError(null);
        }, 0);
      owner?.addEventListener("reset", reset);
      return () => owner?.removeEventListener("reset", reset);
    }, [form, initial]);

    const commit = (next: string[]) => {
      if (value === undefined) setOwn(next);
      onValueChange?.(next);
    };

    /** Adds the words. What could not be added stays in the box, before `rest`. */
    const add = (words: string[], rest = "") => {
      const result = addTags(tags, words, { max, allowDuplicates, validate });
      const added = result.tags.slice(tags.length);
      if (added.length) {
        commit(result.tags);
        setMessage(labels.added(added, result.tags.length));
      }
      const [first] = result.rejected;
      if (first) onReject?.(result.rejected);
      setError(
        !first
          ? null
          : first.reason === "duplicate"
            ? labels.duplicate(first.tag)
            : first.reason === "limit"
              ? labels.limit(max ?? 0)
              : (first.message ?? null)
      );
      // From a pasted list, the ones that are already there can go: nothing is lost
      const left = result.rejected.filter((item) => item.reason !== "duplicate" || words.length === 1).map((item) => item.tag);
      setDraft([...left, rest].filter(Boolean).join(`${splitOn[0] ?? ","} `));
    };

    const remove = (index: number) => {
      const next = tags.filter((_, i) => i !== index);
      commit(next);
      setError(null);
      setMessage(labels.removed(tags[index], next.length));
    };

    const countSeparators = (text: string) =>
      splitOn.reduce((sum, separator) => sum + (separator ? text.split(separator).length - 1 : 0), 0);

    const change = (text: string) => {
      // Only a new separator ends a tag, not the ones between words a paste left in the box
      if (countSeparators(text) <= countSeparators(draft)) {
        setDraft(text);
        setError(null);
        return;
      }
      const last = Math.max(
        0,
        ...splitOn.map((separator) => (separator && text.includes(separator) ? text.lastIndexOf(separator) + separator.length : 0))
      );
      const words = splitTags(text.slice(0, last), splitOn);
      if (words.length) return add(words, text.slice(last).trimStart());
      // A comma with nothing before it is dropped
      setDraft(last ? text.slice(last).trimStart() : text);
      setError(null);
    };

    const paste = (event: React.ClipboardEvent<HTMLInputElement>) => {
      const text = event.clipboardData.getData("text");
      const separators = [...splitOn, "\n", "\r", "\t"];
      if (disabled || readOnly || !separators.some((separator) => separator && text.includes(separator))) return;
      event.preventDefault();
      const box = event.currentTarget;
      const start = box.selectionStart ?? draft.length;
      const full = draft.slice(0, start) + text + draft.slice(box.selectionEnd ?? start);
      const words = splitTags(full, separators);
      if (words.length) add(words);
    };

    const removeButtons = (root: HTMLElement) => Array.from(root.querySelectorAll<HTMLButtonElement>('[data-slot="chip-remove"]'));

    const keyInBox = (event: React.KeyboardEvent<HTMLInputElement>) => {
      // Enter that ends a word in an input method (Japanese, Chinese) is not ours
      if (event.nativeEvent.isComposing || readOnly) return;
      if (event.key === "Enter") {
        // Safari ends the composition first; its Enter still has the input method's key code
        if (event.keyCode === 229) return;
        const words = splitTags(draft, splitOn);
        // Never submits the form: a second Enter after a tag is too easy a slip
        event.preventDefault();
        if (words.length) add(words);
        return;
      }
      const back = getComputedStyle(event.currentTarget).direction === "rtl" ? "ArrowRight" : "ArrowLeft";
      // Not while Backspace is held down to empty the box
      if (draft === "" && !event.repeat && (event.key === "Backspace" || event.key === back)) {
        const last = removeButtons(event.currentTarget.closest<HTMLElement>("[data-chips]")!).pop();
        if (!last) return;
        event.preventDefault();
        last.focus();
      }
    };

    const keyOnTag = (event: React.KeyboardEvent<HTMLDivElement>) => {
      const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-slot="chip-remove"]');
      if (!button) return;
      const buttons = removeButtons(event.currentTarget);
      const index = buttons.indexOf(button);
      const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
      const box = inputRef.current;
      let next: HTMLElement | null | undefined;
      if (event.key === (rtl ? "ArrowRight" : "ArrowLeft")) next = buttons[Math.max(0, index - 1)];
      else if (event.key === (rtl ? "ArrowLeft" : "ArrowRight")) next = buttons[index + 1] ?? box;
      else if (event.key === "Home") next = buttons[0];
      else if (event.key === "End" || event.key === "Escape") next = box;
      else if (event.key === "Backspace" || event.key === "Delete") {
        event.preventDefault();
        if (!event.repeat) button.click();
        return;
      } else {
        // Typing goes on in the box
        if (event.key.length === 1 && event.key !== " " && !event.ctrlKey && !event.metaKey && !event.altKey) box?.focus();
        return;
      }
      event.preventDefault();
      // The first Escape only leaves the tag; the next one closes a dialog around the field
      if (event.key === "Escape") event.stopPropagation();
      next?.focus();
    };

    return (
      <div data-slot="tag-input" className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2">
        <div
          data-slot="tag-input-field"
          data-chips=""
          data-focused={focused ? "" : undefined}
          data-orbit-glass={glass ? undefined : "off"}
          className={cn(FIELD, shape && SHAPE[shape], className)}
          onKeyDown={keyOnTag}
          onMouseDown={(event) => {
            // A press beside the box goes to the box
            if ((event.target as HTMLElement).closest("input, button")) return;
            event.preventDefault();
            inputRef.current?.focus();
          }}
        >
          <InputPrimitive
            {...props}
            ref={ref as React.Ref<HTMLElement>}
            data-slot="tag-input-box"
            data-chips-fallback=""
            type="text"
            autoComplete={props.autoComplete ?? "off"}
            enterKeyHint={props.enterKeyHint ?? "enter"}
            value={draft}
            onValueChange={change}
            disabled={disabled}
            readOnly={readOnly}
            required={required && tags.length === 0}
            placeholder={tags.length && max !== undefined && tags.length >= max ? undefined : placeholder}
            {...(error ? { "aria-invalid": true, "aria-errormessage": errorId } : null)}
            onKeyDown={(event) => {
              onKeyDown?.(event);
              if (!event.defaultPrevented) keyInBox(event);
            }}
            onPaste={(event) => {
              onPaste?.(event);
              if (!event.defaultPrevented) paste(event);
            }}
            onFocus={(event) => {
              onFocus?.(event);
              setFocused(true);
            }}
            onBlur={(event) => {
              onBlur?.(event);
              setFocused(false);
            }}
            className="h-9 min-w-[6rem] flex-1 border-0 bg-transparent px-2.5 text-[17px] text-inherit outline-none placeholder:text-[var(--orbit-muted-foreground)] disabled:cursor-not-allowed md:h-7 md:px-2 md:text-[15px]"
            render={(boxProps) => {
              // The box holds what is being typed, so the name (also a Field's) goes to the tags
              const { name: fieldName, ...box } = boxProps as React.ComponentPropsWithRef<"input">;
              const postAs = name ?? fieldName;
              return (
                <>
                  {withKeys(tags).map(({ tag, key }, index) => (
                    <React.Fragment key={key}>
                      <RemovableChip
                        label={tag}
                        size="field"
                        shape="rounded"
                        disabled={box.disabled}
                        onRemove={() => remove(index)}
                        removeLabel={labels.remove(tag)}
                        // The field is one Tab stop; the arrow keys reach the tags
                        removeProps={{ tabIndex: -1, className: cn("after:-inset-y-[5px] focus-visible:ring-0", readOnly && "hidden") }}
                        className={TAG}
                      />
                      {postAs && <input type="hidden" name={postAs} value={tag} form={form} disabled={box.disabled} />}
                    </React.Fragment>
                  ))}
                  <input {...box} form={form} />
                </>
              );
            }}
          />
        </div>
        {error && (
          <p
            id={errorId}
            role="alert"
            data-slot="tag-input-error"
            className="flex items-start gap-1.5 text-sm font-medium text-[color-mix(in_srgb,var(--orbit-destructive)_80%,var(--orbit-foreground))]"
          >
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            {error}
          </p>
        )}
        <span role="status" className="sr-only">
          {message}
        </span>
      </div>
    );
  }
);
TagInput.displayName = "TagInput";

export { TagInput };
