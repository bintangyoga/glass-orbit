"use client";

import * as React from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { AlertCircle, ChevronLeft, ChevronRight, ImagePlus, X, ZoomIn } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit ImageUpload
 *
 * Photos for a product: pick or drop them, see them right away, remove one and
 * put them in order. The first photo is the cover.
 *
 * const [photos, setPhotos] = React.useState<ImageUploadItem[]>([]);
 *
 * <ImageUpload
 *   value={photos}
 *   onValueChange={setPhotos}
 *   maxFiles={8}
 *   maxSize={5 * 1024 * 1024}
 * />
 *
 * In a <Field> (glass-orbit add field) the label, hint and error are linked to the file
 * input, and the Field's `invalid` and `disabled` apply here too.
 *
 * The component only holds the list; uploading is yours. New photos come with a
 * preview URL (URL.createObjectURL) and their File; send the file, then set
 * `status` ("uploading" with `progress` 0 to 100, "done" or "error" with `error`)
 * and swap `src` for the stored URL. Photos that are already saved are items with
 * just an `id` and a `src`. Removing a photo revokes its preview URL.
 *
 * Mobile first: tap the add tile to open the camera roll; each photo has buttons to
 * move it earlier or later and to remove it, each with a 44px touch area and a
 * label for screen readers. On desktop you can also drop files on the grid and
 * drag photos to reorder them. Moves and removals are read out ("Photo moved to
 * position 1 of 4"). Three to a row on phones, four from 640px, five from 768px.
 * Files that are not images, too big or past maxFiles are not added, and a short message
 * under the grid says why. With onReject you get them with a reason and show your own
 * message instead; showRejected keeps the built-in one. All words can be changed with `labels`.
 *
 * With onPreview a photo can be pressed to look at it up close, for example in ImagePreview.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/image-upload
 */

export interface ImageUploadItem {
  id: string;
  /** What to show: a preview URL (blob:) or the stored image's URL. */
  src: string;
  /** The picked file, for new photos. */
  file?: File;
  alt?: string;
  status?: "uploading" | "done" | "error";
  /** 0 to 100 while uploading. */
  progress?: number;
  /** Why the upload failed. */
  error?: string;
}

export type ImageRejectReason = "type" | "size" | "count";

export interface ImageRejection {
  file: File;
  reason: ImageRejectReason;
}

let idCounter = 0;
function newId() {
  idCounter += 1;
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2);
  return `img-${idCounter}-${random}`;
}

/** Whether a file matches an accept string such as "image/*" or "image/png,.webp". */
export function acceptsFile(file: Pick<File, "name" | "type">, accept: string) {
  const rules = accept
    .split(",")
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = (file.type || "").toLowerCase();
  return rules.some((rule) => {
    if (rule.startsWith(".")) return name.endsWith(rule);
    if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}

/** Splits picked files into those to add and those to turn away, in order. */
export function validateImageFiles(
  files: readonly File[],
  { accept = "image/*", maxSize, remaining = Infinity }: { accept?: string; maxSize?: number; remaining?: number }
) {
  const accepted: File[] = [];
  const rejected: ImageRejection[] = [];
  for (const file of files) {
    if (!acceptsFile(file, accept)) rejected.push({ file, reason: "type" });
    else if (maxSize != null && file.size > maxSize) rejected.push({ file, reason: "size" });
    else if (accepted.length >= remaining) rejected.push({ file, reason: "count" });
    else accepted.push(file);
  }
  return { accepted, rejected };
}

/** Moves one item to a new place and returns a new array. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const next = items.slice();
  if (from < 0 || from >= next.length) return next;
  const target = Math.max(0, Math.min(next.length - 1, to));
  const [moved] = next.splice(from, 1);
  next.splice(target, 0, moved);
  return next;
}

/** Turns files into items with a preview URL. */
export function createImageItems(files: readonly File[]): ImageUploadItem[] {
  return files.map((file) => ({
    id: newId(),
    src: URL.createObjectURL(file),
    file,
    alt: file.name,
  }));
}

/** One line per reason, e.g. "clip.mov is not an allowed type." */
export function rejectionMessages(rejected: readonly ImageRejection[], words: ImageUploadLabels["rejected"]) {
  return (["type", "size", "count"] as const).flatMap((reason) => {
    const names = rejected.filter((entry) => entry.reason === reason).map((entry) => entry.file.name);
    return names.length ? [words[reason](names)] : [];
  });
}

export interface ImageUploadLabels {
  add: string;
  addHint: string;
  drop: string;
  cover: string;
  remove: (position: number) => string;
  preview: (position: number) => string;
  moveEarlier: (position: number) => string;
  moveLater: (position: number) => string;
  moved: (position: number, total: number) => string;
  removed: (total: number) => string;
  added: (count: number, total: number) => string;
  uploading: string;
  failed: string;
  /** Why files were not added; gets the names of the files turned away for that reason. */
  rejected: Record<ImageRejectReason, (names: string[]) => string>;
}

const DEFAULT_LABELS: ImageUploadLabels = {
  add: "Add photos",
  addHint: "or drop them here",
  drop: "Drop to add",
  cover: "Cover",
  remove: (n) => `Remove photo ${n}`,
  preview: (n) => `View photo ${n}`,
  moveEarlier: (n) => `Move photo ${n} earlier`,
  moveLater: (n) => `Move photo ${n} later`,
  moved: (n, total) => `Photo moved to position ${n} of ${total}`,
  removed: (total) => `Photo removed. ${total} left`,
  added: (count, total) => `${count} added. ${total} in all`,
  uploading: "Uploading",
  failed: "Upload failed",
  rejected: {
    type: (names) => (names.length === 1 ? `${names[0]} is not an allowed type.` : `${names.length} files are not an allowed type.`),
    size: (names) => (names.length === 1 ? `${names[0]} is too big.` : `${names.length} files are too big.`),
    count: (names) =>
      names.length === 1 ? `${names[0]} was not added: too many photos.` : `${names.length} files were not added: too many photos.`,
  },
};

export interface ImageUploadProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  value?: ImageUploadItem[];
  defaultValue?: ImageUploadItem[];
  onValueChange?: (items: ImageUploadItem[]) => void;
  /** Called with the new items only, e.g. to start their uploads. */
  onAdd?: (added: ImageUploadItem[]) => void;
  /** Files that were not added, with the reason. Replaces the built-in message. */
  onReject?: (rejected: ImageRejection[]) => void;
  /** Makes each photo a button that opens it, for example in ImagePreview. */
  onPreview?: (item: ImageUploadItem, index: number) => void;
  /** Show the built-in message for files that were not added. Default: when there is no onReject. */
  showRejected?: boolean;
  /** Default "image/*". */
  accept?: string;
  /** Most photos in the list. Default 10. */
  maxFiles?: number;
  /** Largest file in bytes. */
  maxSize?: number;
  disabled?: boolean;
  /** Error look, also set by <Field invalid>. */
  invalid?: boolean;
  /** Words on screen and for screen readers. */
  labels?: Partial<ImageUploadLabels>;
  /** Shown under the add text, e.g. "JPG or PNG, up to 5 MB". */
  description?: React.ReactNode;
  /** id of the file input, for a label of your own. A Field label links by itself. */
  inputId?: string;
}

const tileButton = cn(
  "relative flex items-center justify-center rounded-full text-white outline-none",
  "bg-[rgb(0_0_0/0.55)] backdrop-blur-sm hover:bg-[rgb(0_0_0/0.72)]",
  "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)] focus-visible:ring-offset-1",
  "disabled:pointer-events-none disabled:opacity-0",
  // 44px touch area around a smaller button
  "after:absolute after:-inset-1.5 after:content-['']",
  "size-8 md:size-7 [&_svg]:size-4"
);

type InputProps = React.ComponentPropsWithRef<"input">;

interface ImageUploadRootProps extends Omit<ImageUploadProps, "inputId"> {
  /** From the Field: id, name for screen readers, error and hint. */
  inputProps: InputProps;
}

const ImageUploadRoot = React.forwardRef<HTMLDivElement, ImageUploadRootProps>(
  (
    {
      className,
      value: valueProp,
      defaultValue,
      onValueChange,
      onAdd,
      onReject,
      onPreview,
      showRejected = !onReject,
      accept = "image/*",
      maxFiles = 10,
      maxSize,
      disabled = false,
      invalid = false,
      labels: labelsProp,
      description,
      inputProps,
      ...props
    },
    ref
  ) => {
    const labels = { ...DEFAULT_LABELS, ...labelsProp };
    const [own, setOwn] = React.useState<ImageUploadItem[]>(defaultValue ?? []);
    const controlled = valueProp !== undefined;
    const items = controlled ? valueProp : own;
    const [announcement, setAnnouncement] = React.useState("");
    const [dragOver, setDragOver] = React.useState(false);
    const [dragIndex, setDragIndex] = React.useState<number | null>(null);
    const [rejections, setRejections] = React.useState<ImageRejection[]>([]);
    const rootRef = React.useRef<HTMLDivElement | null>(null);
    React.useImperativeHandle(ref, () => rootRef.current as HTMLDivElement, []);
    // After a move, put focus back on the same button of the same photo
    const focusAfter = React.useRef<{ id: string; action: "earlier" | "later" } | null>(null);
    const tileRefs = React.useRef(new Map<string, HTMLLIElement>());

    const set = (next: ImageUploadItem[]) => {
      if (!controlled) setOwn(next);
      onValueChange?.(next);
    };

    React.useEffect(() => {
      const pending = focusAfter.current;
      if (!pending) return;
      focusAfter.current = null;
      const tile = tileRefs.current.get(pending.id);
      const wanted = tile?.querySelector<HTMLButtonElement>(`[data-action="${pending.action}"]:not(:disabled)`);
      const fallback = tile?.querySelector<HTMLButtonElement>("[data-action]:not([data-action=preview]):not(:disabled)");
      (wanted ?? fallback)?.focus();
    });

    const addFiles = (list: FileList | readonly File[] | null) => {
      if (!list || disabled) return;
      const files = Array.from(list);
      const { accepted, rejected } = validateImageFiles(files, {
        accept,
        maxSize,
        remaining: Math.max(0, maxFiles - items.length),
      });
      setRejections(rejected);
      if (rejected.length) onReject?.(rejected);
      if (!accepted.length) return;
      const added = createImageItems(accepted);
      const next = [...items, ...added];
      set(next);
      onAdd?.(added);
      setAnnouncement(labels.added(added.length, next.length));
    };

    const remove = (index: number) => {
      const item = items[index];
      if (!item) return;
      if (item.src.startsWith("blob:")) URL.revokeObjectURL(item.src);
      const next = items.filter((_, i) => i !== index);
      set(next);
      setRejections([]);
      setAnnouncement(labels.removed(next.length));
      // Focus the next photo's remove button, or the add tile
      const neighbour = next[index] ?? next[index - 1];
      requestAnimationFrame(() => {
        const tile = neighbour ? tileRefs.current.get(neighbour.id) : undefined;
        const target =
          tile?.querySelector<HTMLButtonElement>('[data-action="remove"]') ??
          rootRef.current?.querySelector<HTMLInputElement>('[data-slot="image-upload-input"]');
        target?.focus();
      });
    };

    const move = (from: number, to: number, action?: "earlier" | "later") => {
      if (to < 0 || to >= items.length || from === to) return;
      const next = moveItem(items, from, to);
      if (action) focusAfter.current = { id: items[from].id, action };
      set(next);
      setAnnouncement(labels.moved(to + 1, next.length));
    };

    const full = items.length >= maxFiles;
    const isFileDrag = (event: React.DragEvent) => Array.from(event.dataTransfer.types).includes("Files");

    return (
      <div
        ref={rootRef}
        data-slot="image-upload"
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        data-dragging={dragOver ? "" : undefined}
        onDragOver={(event) => {
          if (disabled || !isFileDrag(event)) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = full ? "none" : "copy";
          setDragOver(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragOver(false);
        }}
        onDrop={(event) => {
          if (disabled || !isFileDrag(event)) return;
          event.preventDefault();
          setDragOver(false);
          addFiles(event.dataTransfer.files);
        }}
        className={cn(
          "relative rounded-[calc(var(--orbit-radius)*1.25)] transition-[box-shadow] duration-150",
          "data-[dragging]:ring-2 data-[dragging]:ring-[var(--orbit-ring)] data-[dragging]:ring-offset-2 data-[dragging]:ring-offset-[var(--orbit-background)]",
          "data-[disabled]:opacity-60",
          className
        )}
        {...props}
      >
        <span role="status" aria-live="polite" className="sr-only">
          {announcement}
        </span>
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 md:grid-cols-5">
          {items.map((item, index) => {
            const position = index + 1;
            const uploading = item.status === "uploading";
            const failed = item.status === "error";
            return (
              <li
                key={item.id}
                ref={(node) => {
                  if (node) tileRefs.current.set(item.id, node);
                  else tileRefs.current.delete(item.id);
                }}
                data-slot="image-upload-item"
                data-status={item.status}
                data-dragging={dragIndex === index ? "" : undefined}
                draggable={!disabled}
                onDragStart={(event) => {
                  setDragIndex(index);
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", item.id);
                }}
                onDragEnd={() => setDragIndex(null)}
                onDragOver={(event) => {
                  if (dragIndex == null || isFileDrag(event)) return;
                  event.preventDefault();
                  event.dataTransfer.dropEffect = "move";
                }}
                onDrop={(event) => {
                  if (dragIndex == null || isFileDrag(event)) return;
                  event.preventDefault();
                  event.stopPropagation();
                  move(dragIndex, index);
                  setDragIndex(null);
                }}
                className={cn(
                  "group/tile relative aspect-square overflow-hidden rounded-[var(--orbit-radius)] border border-[var(--orbit-border)]",
                  "bg-[color-mix(in_srgb,var(--orbit-foreground)_5%,transparent)]",
                  "md:cursor-grab data-[dragging]:opacity-40",
                  failed && "border-[var(--orbit-destructive)] ring-1 ring-[var(--orbit-destructive)]"
                )}
              >
                <img
                  src={item.src}
                  alt={item.alt ?? ""}
                  draggable={false}
                  className={cn("size-full object-cover", uploading && "opacity-60")}
                />
                {onPreview && (
                  // Not a <button>: Firefox does not start a drag from one, and photos are dragged into order
                  <div
                    role="button"
                    tabIndex={disabled ? -1 : 0}
                    data-action="preview"
                    aria-label={labels.preview(position)}
                    aria-disabled={disabled || undefined}
                    onClick={() => !disabled && onPreview(item, index)}
                    onKeyDown={(event) => {
                      if (disabled || (event.key !== "Enter" && event.key !== " ")) return;
                      event.preventDefault();
                      onPreview(item, index);
                    }}
                    className={cn(
                      "absolute inset-0 flex cursor-[var(--orbit-cursor,zoom-in)] items-center justify-center rounded-[inherit] outline-none",
                      "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--orbit-ring)]"
                    )}
                  >
                    <span
                      aria-hidden
                      className="hidden size-11 items-center justify-center rounded-full bg-[rgb(0_0_0/0.55)] text-white opacity-0 transition-opacity group-hover/tile:opacity-100 md:flex [&_svg]:size-5 [:focus-visible>&]:opacity-100"
                    >
                      <ZoomIn />
                    </span>
                  </div>
                )}
                {index === 0 && (
                  <span
                    data-slot="image-upload-cover"
                    className="absolute left-1.5 top-1.5 rounded-full bg-[var(--orbit-primary)] px-2 py-0.5 text-[11px] font-semibold text-[var(--orbit-primary-foreground)]"
                  >
                    {labels.cover}
                  </span>
                )}
                <button
                  type="button"
                  data-action="remove"
                  aria-label={labels.remove(position)}
                  disabled={disabled}
                  onClick={() => remove(index)}
                  className={cn(tileButton, "absolute right-1.5 top-1.5")}
                >
                  <X aria-hidden />
                </button>
                {items.length > 1 && (
                  <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between">
                    <button
                      type="button"
                      data-action="earlier"
                      aria-label={labels.moveEarlier(position)}
                      disabled={disabled || index === 0}
                      onClick={() => move(index, index - 1, "earlier")}
                      className={tileButton}
                    >
                      <ChevronLeft aria-hidden />
                    </button>
                    <button
                      type="button"
                      data-action="later"
                      aria-label={labels.moveLater(position)}
                      disabled={disabled || index === items.length - 1}
                      onClick={() => move(index, index + 1, "later")}
                      className={tileButton}
                    >
                      <ChevronRight aria-hidden />
                    </button>
                  </div>
                )}
                {uploading && (
                  <div
                    role="progressbar"
                    aria-label={labels.uploading}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={item.progress != null ? Math.round(item.progress) : undefined}
                    className="absolute inset-x-2 bottom-11 h-1.5 overflow-hidden rounded-full bg-[rgb(0_0_0/0.35)] md:bottom-10"
                  >
                    <div
                      className={cn(
                        "h-full rounded-full bg-white transition-[width] duration-200 motion-reduce:transition-none",
                        item.progress == null && "w-1/3 animate-pulse"
                      )}
                      style={item.progress != null ? { width: `${Math.max(4, Math.min(100, item.progress))}%` } : undefined}
                    />
                  </div>
                )}
                {failed && (
                  <span
                    data-slot="image-upload-error"
                    title={item.error}
                    className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 items-center justify-center gap-1 bg-[color-mix(in_srgb,var(--orbit-destructive)_88%,transparent)] px-1 py-1 text-center text-[11px] font-medium text-[var(--orbit-destructive-foreground)]"
                  >
                    <AlertCircle aria-hidden className="size-3.5 shrink-0" />
                    <span className="truncate">{item.error ?? labels.failed}</span>
                  </span>
                )}
              </li>
            );
          })}
          {!full && (
            <li className={cn(items.length === 0 && "col-span-full")}>
              <label
                data-slot="image-upload-dropzone"
                className={cn(
                  "flex size-full cursor-[var(--orbit-cursor,pointer)] flex-col items-center justify-center gap-1.5 rounded-[var(--orbit-radius)] border-2 border-dashed border-[color-mix(in_srgb,var(--orbit-foreground)_20%,transparent)] p-3 text-center",
                  "text-[var(--orbit-muted-foreground)] transition-colors hover:border-[var(--orbit-primary)] hover:text-[var(--orbit-foreground)]",
                  "has-[:focus-visible]:border-[var(--orbit-ring)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--orbit-ring)]",
                  "[[data-dragging]_&]:border-[var(--orbit-primary)] [[data-dragging]_&]:bg-[color-mix(in_srgb,var(--orbit-primary)_8%,transparent)]",
                  "[[data-disabled]_&]:pointer-events-none",
                  invalid && "border-[var(--orbit-destructive)]",
                  items.length === 0 ? "min-h-40 py-8 sm:min-h-44" : "aspect-square"
                )}
              >
                <ImagePlus aria-hidden className={cn("text-[var(--orbit-primary)]", items.length === 0 ? "size-8" : "size-6")} />
                <span className="text-sm font-medium text-[var(--orbit-foreground)]">
                  {dragOver ? labels.drop : labels.add}
                </span>
                {items.length === 0 && (
                  <span className="hidden text-xs md:block">{labels.addHint}</span>
                )}
                {items.length === 0 && description != null && <span className="text-xs">{description}</span>}
                <input
                  {...inputProps}
                  // The picked files live in `value`, so the input itself sends nothing with a form
                  name={undefined}
                  aria-invalid={invalid || undefined}
                  data-slot="image-upload-input"
                  type="file"
                  accept={accept}
                  multiple={maxFiles - items.length > 1}
                  disabled={disabled}
                  className="sr-only"
                  onChange={(event) => {
                    addFiles(event.target.files);
                    // The same file can be picked again after it was removed
                    event.target.value = "";
                  }}
                />
              </label>
            </li>
          )}
        </ul>
        {showRejected && rejections.length > 0 && (
          <div role="alert" data-slot="image-upload-rejected" className="mt-2 text-sm text-[var(--orbit-destructive)]">
            {rejectionMessages(rejections, labels.rejected).map((message) => (
              <p key={message}>{message}</p>
            ))}
          </div>
        )}
      </div>
    );
  }
);
ImageUploadRoot.displayName = "ImageUploadRoot";

// Field.Control links the file input to a Field around it and passes on its state
const ImageUpload = React.forwardRef<HTMLDivElement, ImageUploadProps>(
  ({ inputId, disabled = false, invalid = false, ...props }, ref) => (
    <FieldPrimitive.Control
      id={inputId}
      disabled={disabled}
      render={(control, state) => (
        <ImageUploadRoot
          {...props}
          ref={ref}
          inputProps={control as InputProps}
          disabled={state.disabled}
          invalid={invalid || state.valid === false}
        />
      )}
    />
  )
);
ImageUpload.displayName = "ImageUpload";

export { ImageUpload };
