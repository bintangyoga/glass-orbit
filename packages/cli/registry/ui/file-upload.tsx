"use client";

import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import { Check, Paperclip, Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Progress } from "./progress";

/**
 * glass-orbit FileUpload
 *
 * Pick, drop or paste files of any type, upload them and show the progress. Three
 * layers, so you take as much as you need:
 *
 * 1. Ready made. With no children it draws the dropzone, the list and the errors:
 *
 *    <FileUpload accept=".pdf,.docx" maxSize={10 * 1024 * 1024} onUpload={send} />
 *
 * 2. Parts. Put the parts in your own order and wrap them in your own markup. Every
 *    part takes className, HTML attributes and `render` (Base UI) to change its element:
 *
 *    <FileUpload onUpload={send}>
 *      <FileUploadTrigger variant="ghost">Add</FileUploadTrigger>
 *      <FileUploadList>
 *        {(item) => (
 *          <FileUploadItem item={item} key={item.id}>
 *            <FileUploadItemName />
 *            <FileUploadItemProgress />
 *            <FileUploadItemAction action="cancel" />
 *          </FileUploadItem>
 *        )}
 *      </FileUploadList>
 *    </FileUpload>
 *
 * 3. No markup at all. useFileUpload(options) is the logic alone (files, validation,
 *    uploading, progress, cancel, retry, drag state) with prop getters, for a design
 *    of your own.
 *
 * Upload: give `onUpload(file, { onProgress, signal })` that returns a Promise. The file
 * goes waiting, uploading (progress 0 to 100), done or failed; cancel aborts the
 * signal, retry runs it again. `autoUpload` (default true) starts at once; set it to
 * false and call `start()` from a button. `uploadFile(url, file, ...)` is an XHR helper
 * that reports real upload progress (fetch has none). Without `onUpload` it is
 * controlled like ImageUpload: you keep `value` and set each item's `status` and `progress`.
 *
 * Rules: `accept` (".pdf,image/*"), `maxSize` (bytes) and `maxFiles` reject files with a
 * reason ("type", "size" or "count") shown by FileUploadError and sent to `onReject`.
 * `multiple={false}` makes a single file field: a new file replaces the old one.
 *
 * Mobile first: a full width "Choose files" button of at least 44px and each file a card;
 * from md (768px) a dashed dropzone for dragging files in. Styling hooks: data-status
 * (waiting, uploading, done, failed) on items and their parts, data-dragging,
 * data-disabled and data-invalid on the root and dropzone. glass={false} gives solid
 * cards. Status changes are read out through a polite live region. All words change with `labels`.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/file-upload
 */

export type FileUploadStatus = "waiting" | "uploading" | "done" | "failed";
export type FileRejectReason = "type" | "size" | "count";

export interface FileUploadItemData {
  id: string;
  name: string;
  /** The picked file. Items you add yourself (already stored files) have none. */
  file?: File;
  /** Size in bytes. */
  size?: number;
  type?: string;
  status: FileUploadStatus;
  /** 0 to 100 while uploading. */
  progress?: number;
  /** Why the upload failed. */
  error?: string;
  /** Where the stored file is, when the upload returns it. */
  url?: string;
}

export interface FileRejection {
  file: File;
  reason: FileRejectReason;
}

export interface UploadContext {
  /** Report progress, 0 to 100. */
  onProgress: (percent: number) => void;
  /** Aborted when the user cancels or removes the file. */
  signal: AbortSignal;
}

export interface UseFileUploadOptions {
  /** Controlled list of files. */
  value?: FileUploadItemData[];
  defaultValue?: FileUploadItemData[];
  onValueChange?: (items: FileUploadItemData[]) => void;
  /** Like the input's accept: ".pdf,.docx,image/*". */
  accept?: string;
  /** Largest file in bytes. */
  maxSize?: number;
  /** Most files in the list. */
  maxFiles?: number;
  /** More than one file. Default true. With false a new file replaces the old one. */
  multiple?: boolean;
  disabled?: boolean;
  /** Start uploading as soon as files are added (needs onUpload). Default true. */
  autoUpload?: boolean;
  /** Does the upload. Resolve when done (optionally with the stored file's url) or reject to fail. */
  onUpload?: (file: File, context: UploadContext) => Promise<void | { url?: string } | UploadFileResult>;
  /** Files that were not added, with the reason. */
  onReject?: (rejections: FileRejection[]) => void;
}

/** Whether a file matches an accept string such as ".pdf,.docx" or "image/*". */
export function acceptsFile(file: Pick<File, "name" | "type">, accept?: string) {
  if (!accept) return true;
  const rules = accept
    .split(",")
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean);
  if (!rules.length) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return rules.some((rule) => {
    if (rule.startsWith(".")) return name.endsWith(rule);
    if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}

/** "1.1 MB", "340 KB". */
export function formatFileSize(bytes: number) {
  if (!Number.isFinite(bytes) || bytes < 0) return "";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${unit > 0 && value < 10 ? value.toFixed(1) : Math.round(value)} ${units[unit]}`;
}

/** The server's answer. To keep the stored file's address, return { url } from onUpload. */
export interface UploadFileResult {
  status: number;
  body: string;
}

export interface UploadFileOptions {
  method?: string;
  headers?: Record<string, string>;
  /** Form field name for the file. Default "file". */
  fieldName?: string;
  /** Send the file itself as the body (for a signed URL with PUT) instead of a form. */
  raw?: boolean;
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}

/**
 * Uploads a file with XMLHttpRequest so you get real upload progress. Use it inside
 * onUpload: `onUpload={(file, { onProgress, signal }) => uploadFile("/api/files", file, { onProgress, signal })}`.
 * Rejects on a network error, a non 2xx answer or an abort (an AbortError).
 */
export function uploadFile(url: string, file: File, options: UploadFileOptions = {}): Promise<UploadFileResult> {
  const { method = "POST", headers, fieldName = "file", raw = false, onProgress, signal } = options;
  return new Promise<UploadFileResult>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    if (headers) for (const [key, value] of Object.entries(headers)) xhr.setRequestHeader(key, value);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.((event.loaded / event.total) * 100);
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve({ status: xhr.status, body: xhr.responseText });
      else reject(new Error(`Upload failed (${xhr.status})`));
    };
    xhr.onerror = () => reject(new Error("Network error"));
    xhr.onabort = () => reject(new DOMException("Aborted", "AbortError"));
    if (signal) {
      if (signal.aborted) return reject(new DOMException("Aborted", "AbortError"));
      signal.addEventListener("abort", () => xhr.abort(), { once: true });
    }
    if (raw) {
      if (file.type && !headers?.["Content-Type"]) xhr.setRequestHeader("Content-Type", file.type);
      xhr.send(file);
    } else {
      const form = new FormData();
      form.append(fieldName, file);
      xhr.send(form);
    }
  });
}

export interface FileUploadLabels {
  /** Dropzone text on desktop. */
  dropzone: string;
  /** Dropzone text while files are over it. */
  dropzoneActive: string;
  /** The trigger button. */
  choose: string;
  waiting: string;
  uploading: (percent: number) => string;
  done: string;
  failed: string;
  retry: string;
  cancel: (name: string) => string;
  retryItem: (name: string) => string;
  remove: (name: string) => string;
  rejected: Record<FileRejectReason, (name: string) => string>;
  /** Read out when a file finishes or fails. */
  announceDone: (name: string) => string;
  announceFailed: (name: string) => string;
}

const defaultLabels: FileUploadLabels = {
  dropzone: "Drag files here or paste them",
  dropzoneActive: "Drop to upload",
  choose: "Choose files",
  waiting: "Waiting",
  uploading: (percent) => `${percent}%`,
  done: "Uploaded",
  failed: "Upload failed",
  retry: "Retry",
  cancel: (name) => `Cancel upload of ${name}`,
  retryItem: (name) => `Retry ${name}`,
  remove: (name) => `Remove ${name}`,
  rejected: {
    type: (name) => `${name} is not an allowed type.`,
    size: (name) => `${name} is too big.`,
    count: (name) => `${name} was not added: too many files.`,
  },
  announceDone: (name) => `${name} uploaded`,
  announceFailed: (name) => `Upload of ${name} failed`,
};

const clampPercent = (value: number) => Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));
const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `f${Date.now()}${Math.random().toString(36).slice(2)}`;
const isFileDrag = (event: React.DragEvent) => Array.from(event.dataTransfer?.types ?? []).includes("Files");

export interface UseFileUploadReturn {
  items: FileUploadItemData[];
  /** Files turned away by the last add, cleared by the next add or `clearRejections`. */
  rejections: FileRejection[];
  isDragging: boolean;
  disabled: boolean;
  multiple: boolean;
  accept?: string;
  addFiles: (files: FileList | File[] | null | undefined) => void;
  remove: (id: string) => void;
  /** Aborts an upload and removes the file. */
  cancel: (id: string) => void;
  retry: (id: string) => void;
  /** Uploads the waiting files, or just one. For `autoUpload={false}`. */
  start: (id?: string) => void;
  clear: () => void;
  clearRejections: () => void;
  openPicker: () => void;
  getInputProps: () => React.InputHTMLAttributes<HTMLInputElement> & { ref: React.Ref<HTMLInputElement> };
  getTriggerProps: () => { type: "button"; disabled: boolean; onClick: () => void };
  getDropzoneProps: () => {
    onDragEnter: React.DragEventHandler;
    onDragOver: React.DragEventHandler;
    onDragLeave: React.DragEventHandler;
    onDrop: React.DragEventHandler;
    onPaste: React.ClipboardEventHandler;
  };
}

/** The upload logic without any markup. */
export function useFileUpload(options: UseFileUploadOptions = {}): UseFileUploadReturn {
  const {
    value,
    defaultValue,
    onValueChange,
    accept,
    maxSize,
    maxFiles = Infinity,
    multiple = true,
    disabled = false,
    autoUpload = true,
    onUpload,
    onReject,
  } = options;
  const controlled = value !== undefined;
  const [inner, setInner] = React.useState<FileUploadItemData[]>(defaultValue ?? []);
  const items = controlled ? value : inner;
  const itemsRef = React.useRef(items);
  itemsRef.current = items;
  const latest = React.useRef({ onUpload, onValueChange, onReject });
  latest.current = { onUpload, onValueChange, onReject };
  const controllers = React.useRef(new Map<string, AbortController>());
  const inputRef = React.useRef<HTMLInputElement>(null);
  const dragDepth = React.useRef(0);
  const [isDragging, setDragging] = React.useState(false);
  const [rejections, setRejections] = React.useState<FileRejection[]>([]);

  const commit = React.useCallback(
    (next: FileUploadItemData[]) => {
      itemsRef.current = next;
      if (!controlled) setInner(next);
      latest.current.onValueChange?.(next);
    },
    [controlled]
  );
  const patch = React.useCallback(
    (id: string, partial: Partial<FileUploadItemData>) => {
      if (!itemsRef.current.some((item) => item.id === id)) return;
      commit(itemsRef.current.map((item) => (item.id === id ? { ...item, ...partial } : item)));
    },
    [commit]
  );

  const runUpload = React.useCallback(
    async (id: string) => {
      const item = itemsRef.current.find((entry) => entry.id === id);
      const upload = latest.current.onUpload;
      if (!item?.file || !upload || controllers.current.has(id)) return;
      const controller = new AbortController();
      controllers.current.set(id, controller);
      patch(id, { status: "uploading", progress: 0, error: undefined });
      try {
        const result = await upload(item.file, {
          signal: controller.signal,
          onProgress: (percent) => {
            if (!controller.signal.aborted) patch(id, { progress: clampPercent(percent) });
          },
        });
        if (controller.signal.aborted) return;
        patch(id, { status: "done", progress: 100, url: (result && "url" in result && result.url) || undefined });
      } catch (error) {
        if (controller.signal.aborted) return;
        patch(id, { status: "failed", error: error instanceof Error ? error.message : undefined });
      } finally {
        controllers.current.delete(id);
      }
    },
    [patch]
  );

  React.useEffect(() => {
    const running = controllers.current;
    return () => running.forEach((controller) => controller.abort());
  }, []);

  const remove = React.useCallback(
    (id: string) => {
      controllers.current.get(id)?.abort();
      controllers.current.delete(id);
      commit(itemsRef.current.filter((item) => item.id !== id));
    },
    [commit]
  );

  const addFiles = React.useCallback(
    (list: FileList | File[] | null | undefined) => {
      if (disabled || !list) return;
      let files = Array.from(list);
      if (!files.length) return;
      if (!multiple) files = files.slice(0, 1);
      const rejected: FileRejection[] = [];
      const accepted: File[] = [];
      const room = multiple ? maxFiles - itemsRef.current.length : 1;
      for (const file of files) {
        if (!acceptsFile(file, accept)) rejected.push({ file, reason: "type" });
        else if (maxSize != null && file.size > maxSize) rejected.push({ file, reason: "size" });
        else if (accepted.length >= room) rejected.push({ file, reason: "count" });
        else accepted.push(file);
      }
      setRejections(rejected);
      if (rejected.length) latest.current.onReject?.(rejected);
      if (!accepted.length) return;
      const added: FileUploadItemData[] = accepted.map((file) => ({
        id: newId(),
        name: file.name,
        file,
        size: file.size,
        type: file.type,
        status: "waiting",
        progress: 0,
      }));
      if (!multiple) {
        itemsRef.current.forEach((item) => {
          controllers.current.get(item.id)?.abort();
          controllers.current.delete(item.id);
        });
        commit(added);
      } else {
        commit([...itemsRef.current, ...added]);
      }
      if (autoUpload && latest.current.onUpload) added.forEach((item) => void runUpload(item.id));
    },
    [accept, autoUpload, commit, disabled, maxFiles, maxSize, multiple, runUpload]
  );

  const openPicker = React.useCallback(() => {
    if (!disabled) inputRef.current?.click();
  }, [disabled]);

  return {
    items,
    rejections,
    isDragging,
    disabled,
    multiple,
    accept,
    addFiles,
    remove,
    cancel: remove,
    retry: (id) => void runUpload(id),
    start: (id) => {
      const targets = id ? [id] : itemsRef.current.filter((item) => item.status === "waiting").map((item) => item.id);
      targets.forEach((target) => void runUpload(target));
    },
    clear: () => {
      controllers.current.forEach((controller) => controller.abort());
      controllers.current.clear();
      commit([]);
    },
    clearRejections: () => setRejections([]),
    openPicker,
    getInputProps: () => ({
      ref: inputRef,
      type: "file",
      accept,
      multiple,
      disabled,
      tabIndex: -1,
      onChange: (event) => {
        addFiles(event.target.files);
        // The same file can be picked again after it was removed
        event.target.value = "";
      },
    }),
    getTriggerProps: () => ({ type: "button" as const, disabled, onClick: openPicker }),
    getDropzoneProps: () => ({
      onDragEnter: (event) => {
        if (disabled || !isFileDrag(event)) return;
        event.preventDefault();
        dragDepth.current += 1;
        setDragging(true);
      },
      onDragOver: (event) => {
        if (disabled || !isFileDrag(event)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
      },
      onDragLeave: (event) => {
        if (disabled || !isFileDrag(event)) return;
        dragDepth.current = Math.max(0, dragDepth.current - 1);
        if (dragDepth.current === 0) setDragging(false);
      },
      onDrop: (event) => {
        if (disabled || !isFileDrag(event)) return;
        event.preventDefault();
        dragDepth.current = 0;
        setDragging(false);
        addFiles(event.dataTransfer.files);
      },
      onPaste: (event) => {
        const files = event.clipboardData?.files;
        if (disabled || !files?.length) return;
        event.preventDefault();
        addFiles(files);
      },
    }),
  };
}

/* ── Context ─────────────────────────────────────────────────────────── */

interface FileUploadContextValue extends UseFileUploadReturn {
  labels: FileUploadLabels;
  glass: boolean;
  invalid: boolean;
  description?: React.ReactNode;
}

const FileUploadContext = React.createContext<FileUploadContextValue | null>(null);
const ItemContext = React.createContext<FileUploadItemData | null>(null);

function useFileUploadContext(part: string) {
  const context = React.useContext(FileUploadContext);
  if (!context) throw new Error(`${part} must be used inside <FileUpload>.`);
  return context;
}
function useItem(part: string, itemProp?: FileUploadItemData) {
  const fromContext = React.useContext(ItemContext);
  const item = itemProp ?? fromContext;
  if (!item) throw new Error(`${part} must be used inside <FileUploadItem>.`);
  return item;
}

type PartProps<T extends HTMLElement> = Omit<useRender.ComponentProps<"div">, "ref"> & React.RefAttributes<T>;

/* ── Root ────────────────────────────────────────────────────────────── */

export interface FileUploadProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue">,
    UseFileUploadOptions {
  /** A line under the dropzone button, such as "PDF or DOCX, up to 10 MB". */
  description?: React.ReactNode;
  invalid?: boolean;
  /** Glass cards (default) or solid. */
  glass?: boolean;
  labels?: Partial<FileUploadLabels>;
  /** Lets you read and drive the upload from outside, such as a "Start" button. */
  controllerRef?: React.Ref<UseFileUploadReturn>;
}

const FileUpload = React.forwardRef<HTMLDivElement, FileUploadProps>(
  (
    {
      className,
      children,
      description,
      invalid = false,
      glass = true,
      labels: labelsProp,
      controllerRef,
      value,
      defaultValue,
      onValueChange,
      accept,
      maxSize,
      maxFiles,
      multiple,
      disabled,
      autoUpload,
      onUpload,
      onReject,
      ...props
    },
    ref
  ) => {
    const upload = useFileUpload({ value, defaultValue, onValueChange, accept, maxSize, maxFiles, multiple, disabled, autoUpload, onUpload, onReject });
    React.useImperativeHandle(controllerRef, () => upload);
    const labels = React.useMemo<FileUploadLabels>(
      () => ({ ...defaultLabels, ...labelsProp, rejected: { ...defaultLabels.rejected, ...labelsProp?.rejected } }),
      [labelsProp]
    );
    const [announcement, setAnnouncement] = React.useState("");
    const seen = React.useRef(new Map<string, FileUploadStatus>());
    React.useEffect(() => {
      const messages: string[] = [];
      for (const item of upload.items) {
        const before = seen.current.get(item.id);
        if (before && before !== item.status) {
          if (item.status === "done") messages.push(labels.announceDone(item.name));
          if (item.status === "failed") messages.push(labels.announceFailed(item.name));
        }
        seen.current.set(item.id, item.status);
      }
      if (messages.length) setAnnouncement(messages.join(". "));
    }, [upload.items, labels]);

    const context = React.useMemo(
      () => ({ ...upload, labels, glass, invalid: invalid || upload.rejections.length > 0, description }),
      [upload, labels, glass, invalid, description]
    );
    const { ref: inputRef, ...inputProps } = upload.getInputProps();

    return (
      <FileUploadContext.Provider value={context}>
        <div
          ref={ref}
          data-slot="file-upload"
          data-dragging={upload.isDragging ? "" : undefined}
          data-disabled={upload.disabled ? "" : undefined}
          data-invalid={context.invalid ? "" : undefined}
          data-orbit-glass={glass ? undefined : "off"}
          className={cn("flex w-full flex-col gap-3 md:gap-4", className)}
          {...props}
        >
          <input ref={inputRef} {...inputProps} aria-hidden className="hidden" data-slot="file-upload-input" />
          {children ?? (
            <>
              <FileUploadDropzone />
              <FileUploadError />
              <FileUploadList />
            </>
          )}
          <span aria-live="polite" role="status" className="sr-only">
            {announcement}
          </span>
        </div>
      </FileUploadContext.Provider>
    );
  }
);
FileUpload.displayName = "FileUpload";

/* ── Dropzone and trigger ────────────────────────────────────────────── */

export interface FileUploadDropzoneProps extends PartProps<HTMLDivElement> {}

const FileUploadDropzone = React.forwardRef<HTMLDivElement, FileUploadDropzoneProps>(
  ({ className, render, children, onClick, ...props }, ref) => {
    const ctx = useFileUploadContext("FileUploadDropzone");
    const drop = ctx.getDropzoneProps();
    const content = children ?? (
      <>
        <span
          aria-hidden
          className="hidden size-11 place-items-center rounded-full bg-[color-mix(in_srgb,var(--orbit-primary)_14%,transparent)] text-[var(--orbit-primary)] md:grid"
        >
          <Upload className="size-5" />
        </span>
        <span className="hidden text-sm font-medium text-[var(--orbit-foreground)] md:block">
          {ctx.isDragging ? ctx.labels.dropzoneActive : ctx.labels.dropzone}
        </span>
        <FileUploadTrigger />
        {ctx.description != null && (
          <span className="text-xs text-[var(--orbit-muted-foreground)] max-md:self-start">{ctx.description}</span>
        )}
      </>
    );
    return useRender({
      defaultTagName: "div",
      render,
      ref,
      props: {
        "data-slot": "file-upload-dropzone",
        "data-dragging": ctx.isDragging ? "" : undefined,
        "data-disabled": ctx.disabled ? "" : undefined,
        "data-invalid": ctx.invalid ? "" : undefined,
        className: cn(
          "flex flex-col items-center gap-3 outline-none",
          "md:rounded-[calc(var(--orbit-radius)*1.5)] md:border-[1.5px] md:border-dashed md:px-6 md:py-8",
          "md:border-[color-mix(in_srgb,var(--orbit-foreground)_25%,var(--orbit-border))]",
          "md:transition-[background-color,border-color] md:duration-150 motion-reduce:md:transition-none",
          "md:data-[dragging]:border-solid md:data-[dragging]:border-[var(--orbit-primary)]",
          "md:data-[dragging]:bg-[color-mix(in_srgb,var(--orbit-primary)_10%,transparent)]",
          // Glass off: a solid zone, also while dragging
          "md:[[data-orbit-glass=off]_&]:bg-[var(--orbit-card)]",
          "md:[[data-orbit-glass=off]_&]:data-[dragging]:bg-[color-mix(in_srgb,var(--orbit-primary)_10%,var(--orbit-card))]",
          "md:data-[invalid]:border-[var(--orbit-destructive)]",
          "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
          className
        ),
        ...drop,
        onClick: (event: React.MouseEvent<HTMLDivElement>) => {
          onClick?.(event);
          // A click on the empty dropzone opens the picker; the trigger does it itself
          if (!event.defaultPrevented && !(event.target as HTMLElement).closest("button, a, input")) ctx.openPicker();
        },
        children: content,
        ...props,
      },
    });
  }
);
FileUploadDropzone.displayName = "FileUploadDropzone";

export interface FileUploadTriggerProps extends React.ComponentProps<typeof Button> {}

const FileUploadTrigger = React.forwardRef<HTMLButtonElement, FileUploadTriggerProps>(
  ({ className, children, variant = "outline", onClick, ...props }, ref) => {
    const ctx = useFileUploadContext("FileUploadTrigger");
    return (
      <Button
        ref={ref}
        data-slot="file-upload-trigger"
        variant={variant}
        {...ctx.getTriggerProps()}
        className={cn(
          "max-md:min-h-12 max-md:w-full",
          // The outline button has no fill of its own, so glass off gives it one
          variant === "outline" && [
            "[[data-orbit-glass=off]_&]:bg-[var(--orbit-card)]",
            "[[data-orbit-glass=off]_&]:hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,var(--orbit-card))]",
          ],
          className
        )}
        {...props}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) ctx.openPicker();
        }}
      >
        {children ?? ctx.labels.choose}
      </Button>
    );
  }
);
FileUploadTrigger.displayName = "FileUploadTrigger";

/* ── List and rejections ─────────────────────────────────────────────── */

export interface FileUploadListProps extends Omit<useRender.ComponentProps<"ul">, "ref" | "children"> {
  /** Your own row for each file, or leave it out for the default rows. */
  children?: React.ReactNode | ((item: FileUploadItemData, index: number) => React.ReactNode);
}

const FileUploadList = React.forwardRef<HTMLUListElement, FileUploadListProps>(
  ({ className, render, children, ...props }, ref) => {
    const ctx = useFileUploadContext("FileUploadList");
    const empty = ctx.items.length === 0;
    const rows =
      typeof children === "function"
        ? ctx.items.map((item, index) => <React.Fragment key={item.id}>{children(item, index)}</React.Fragment>)
        : ctx.items.map((item) => <FileUploadItem key={item.id} item={item} />);
    const element = useRender({
      defaultTagName: "ul",
      render,
      ref,
      props: {
        "data-slot": "file-upload-list",
        className: cn("flex flex-col gap-2.5", className),
        children: rows,
        ...props,
      },
    });
    return empty ? null : element;
  }
);
FileUploadList.displayName = "FileUploadList";

export interface FileUploadErrorProps extends Omit<useRender.ComponentProps<"div">, "ref" | "children"> {
  children?: (rejections: FileRejection[]) => React.ReactNode;
}

/** The reasons files were turned away. Draws nothing when there are none. */
const FileUploadError = React.forwardRef<HTMLDivElement, FileUploadErrorProps>(({ className, render, children, ...props }, ref) => {
  const ctx = useFileUploadContext("FileUploadError");
  const element = useRender({
    defaultTagName: "div",
    render,
    ref,
    props: {
      role: "alert",
      "data-slot": "file-upload-error",
      className: cn(
        "rounded-[var(--orbit-radius)] bg-[color-mix(in_srgb,var(--orbit-destructive)_10%,transparent)] px-3 py-2 text-sm text-[var(--orbit-destructive)]",
        className
      ),
      children: children
        ? children(ctx.rejections)
        : ctx.rejections.map(({ file, reason }, index) => <p key={`${file.name}-${index}`}>{ctx.labels.rejected[reason](file.name)}</p>),
      ...props,
    },
  });
  return ctx.rejections.length ? element : null;
});
FileUploadError.displayName = "FileUploadError";

/**
 * Where focus goes when the button that had it is gone: the file's own remaining action
 * (after a retry), the next file's action, then the trigger.
 */
export function focusAfterAction(root: ParentNode, ids: readonly (string | undefined)[], action: string) {
  const buttons = Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-slot="file-upload-item-action"]:not(:disabled)')
  );
  for (const id of ids) {
    const own = id === undefined ? [] : buttons.filter((button) => button.dataset.itemId === id);
    const target = own.find((button) => button.dataset.action === action) ?? own[own.length - 1];
    if (target) return target;
  }
  return root.querySelector<HTMLButtonElement>('[data-slot="file-upload-trigger"]:not(:disabled)');
}

/* ── Item and its parts ──────────────────────────────────────────────── */

export interface FileUploadItemProps extends Omit<useRender.ComponentProps<"li">, "ref"> {
  item: FileUploadItemData;
}

const FileUploadItem = React.forwardRef<HTMLLIElement, FileUploadItemProps>(({ className, render, item, children, ...props }, ref) => {
  const content = children ?? (
    <>
      <FileUploadItemIcon />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex min-w-0 flex-col">
          <FileUploadItemName />
          <span className="flex min-w-0 items-center gap-1.5 text-xs">
            <FileUploadItemSize />
            <FileUploadItemStatus />
          </span>
        </div>
        <FileUploadItemProgress />
      </div>
      <div className="-my-1 -mr-1 flex shrink-0 items-center gap-1 self-start">
        <FileUploadItemAction action="retry" />
        <FileUploadItemAction action="cancel" />
        <FileUploadItemAction action="remove" />
      </div>
    </>
  );
  const element = useRender({
    defaultTagName: "li",
    render,
    ref,
    props: {
      "data-slot": "file-upload-item",
      "data-status": item.status,
      className: cn(
        "group/file flex items-start gap-3 rounded-[var(--orbit-radius)] border border-[var(--orbit-border)] p-3",
        "bg-[color-mix(in_srgb,var(--orbit-card)_65%,transparent)] backdrop-blur-xl backdrop-saturate-150",
        "[[data-orbit-glass=off]_&]:bg-[var(--orbit-card)] [[data-orbit-glass=off]_&]:backdrop-blur-none",
        "data-[status=failed]:border-[color-mix(in_srgb,var(--orbit-destructive)_55%,var(--orbit-border))]",
        className
      ),
      children: content,
      ...props,
    },
  });
  return <ItemContext.Provider value={item}>{element}</ItemContext.Provider>;
});
FileUploadItem.displayName = "FileUploadItem";

const extensionOf = (name: string) => {
  const dot = name.lastIndexOf(".");
  return dot > 0 && dot < name.length - 1 ? name.slice(dot + 1, dot + 5).toUpperCase() : "";
};

const FileUploadItemIcon = React.forwardRef<HTMLDivElement, PartProps<HTMLDivElement>>(
  ({ className, render, children, ...props }, ref) => {
    const item = useItem("FileUploadItemIcon");
    const ext = extensionOf(item.name);
    return useRender({
      defaultTagName: "div",
      render,
      ref,
      props: {
        "data-slot": "file-upload-item-icon",
        "data-status": item.status,
        "aria-hidden": true,
        className: cn(
          "grid size-10 shrink-0 place-items-center rounded-[calc(var(--orbit-radius)*0.8)] bg-[var(--orbit-muted)] text-[11px] font-bold tracking-tight text-[var(--orbit-muted-foreground)]",
          className
        ),
        children: children ?? (ext || <Paperclip className="size-4" />),
        ...props,
      },
    });
  }
);
FileUploadItemIcon.displayName = "FileUploadItemIcon";

const FileUploadItemName = React.forwardRef<HTMLSpanElement, Omit<useRender.ComponentProps<"span">, "ref">>(
  ({ className, render, children, ...props }, ref) => {
    const item = useItem("FileUploadItemName");
    return useRender({
      defaultTagName: "span",
      render,
      ref,
      props: {
        "data-slot": "file-upload-item-name",
        title: item.name,
        className: cn("truncate text-sm font-semibold text-[var(--orbit-foreground)]", className),
        children: children ?? item.name,
        ...props,
      },
    });
  }
);
FileUploadItemName.displayName = "FileUploadItemName";

const FileUploadItemSize = React.forwardRef<HTMLSpanElement, Omit<useRender.ComponentProps<"span">, "ref">>(
  ({ className, render, children, ...props }, ref) => {
    const item = useItem("FileUploadItemSize");
    const element = useRender({
      defaultTagName: "span",
      render,
      ref,
      props: {
        "data-slot": "file-upload-item-size",
        className: cn("shrink-0 text-[var(--orbit-muted-foreground)] after:ml-1.5 after:content-['·']", className),
        children: children ?? (item.size != null ? formatFileSize(item.size) : null),
        ...props,
      },
    });
    return item.size == null && children == null ? null : element;
  }
);
FileUploadItemSize.displayName = "FileUploadItemSize";

const FileUploadItemStatus = React.forwardRef<HTMLSpanElement, Omit<useRender.ComponentProps<"span">, "ref">>(
  ({ className, render, children, ...props }, ref) => {
    const item = useItem("FileUploadItemStatus");
    const { labels } = useFileUploadContext("FileUploadItemStatus");
    const text =
      item.status === "waiting"
        ? labels.waiting
        : item.status === "uploading"
          ? labels.uploading(Math.round(item.progress ?? 0))
          : item.status === "done"
            ? labels.done
            : item.error || labels.failed;
    return useRender({
      defaultTagName: "span",
      render,
      ref,
      props: {
        "data-slot": "file-upload-item-status",
        "data-status": item.status,
        className: cn(
          "inline-flex min-w-0 items-center gap-1 truncate text-[var(--orbit-muted-foreground)] tabular-nums",
          "data-[status=done]:text-[var(--orbit-success,#169a4f)] data-[status=failed]:text-[var(--orbit-destructive)]",
          className
        ),
        children: children ?? (
          <>
            {item.status === "done" && <Check aria-hidden className="size-3.5 shrink-0" strokeWidth={3} />}
            <span className="truncate">{text}</span>
          </>
        ),
        ...props,
      },
    });
  }
);
FileUploadItemStatus.displayName = "FileUploadItemStatus";

export interface FileUploadItemProgressProps extends Omit<React.ComponentProps<typeof Progress>, "value" | "children"> {
  /** Draw the bar in every state, not only while uploading or after a failure. */
  always?: boolean;
}

const FileUploadItemProgress = React.forwardRef<HTMLDivElement, FileUploadItemProgressProps>(
  ({ className, always = false, size = "md", ...props }, ref) => {
    const item = useItem("FileUploadItemProgress");
    const { glass } = useFileUploadContext("FileUploadItemProgress");
    const show = always || item.status === "uploading" || (item.status === "failed" && (item.progress ?? 0) > 0);
    if (!show) return null;
    return (
      <Progress
        ref={ref}
        data-status={item.status}
        value={item.status === "uploading" && item.progress == null ? null : (item.progress ?? 0)}
        tone={item.status === "failed" ? "danger" : item.status === "done" ? "success" : "default"}
        size={size}
        glass={glass}
        aria-label={item.name}
        className={className}
        {...props}
      />
    );
  }
);
FileUploadItemProgress.displayName = "FileUploadItemProgress";

export interface FileUploadItemActionProps extends Omit<React.ComponentProps<typeof Button>, "onClick"> {
  action: "cancel" | "retry" | "remove";
  /** Show it in every state, not only where it makes sense (cancel while uploading,
   * retry after a failure, remove when not uploading). */
  force?: boolean;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
}

const FileUploadItemAction = React.forwardRef<HTMLButtonElement, FileUploadItemActionProps>(
  ({ action, force = false, className, children, onClick, ...props }, ref) => {
    const item = useItem("FileUploadItemAction");
    const ctx = useFileUploadContext("FileUploadItemAction");
    const visible = force || (action === "cancel" ? item.status === "uploading" : action === "retry" ? item.status === "failed" : item.status !== "uploading");
    if (!visible) return null;
    const label = action === "cancel" ? ctx.labels.cancel(item.name) : action === "retry" ? ctx.labels.retryItem(item.name) : ctx.labels.remove(item.name);
    const run = () => (action === "retry" ? ctx.retry(item.id) : action === "cancel" ? ctx.cancel(item.id) : ctx.remove(item.id));
    const keepFocus = (button: HTMLButtonElement) => {
      const root = button.closest('[data-slot="file-upload"]');
      const next = ctx.items[ctx.items.findIndex((entry) => entry.id === item.id) + 1]?.id;
      requestAnimationFrame(() => {
        // Still there (the app kept the file): focus never left it
        if (root && !button.isConnected) focusAfterAction(root, [item.id, next], action)?.focus();
      });
    };
    const text = action === "retry";
    return (
      <Button
        ref={ref}
        type="button"
        data-slot="file-upload-item-action"
        data-action={action}
        data-item-id={item.id}
        variant={text ? "secondary" : "ghost"}
        size={text ? "sm" : "icon"}
        aria-label={label}
        disabled={ctx.disabled}
        className={cn(
          text
            ? "max-md:min-h-11 text-[var(--orbit-destructive)]"
            : "size-11 text-[var(--orbit-muted-foreground)] md:size-8",
          className
        )}
        {...props}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          keepFocus(event.currentTarget);
          run();
        }}
      >
        {children ?? (text ? ctx.labels.retry : <X aria-hidden />)}
      </Button>
    );
  }
);
FileUploadItemAction.displayName = "FileUploadItemAction";

export {
  FileUpload,
  FileUploadDropzone,
  FileUploadTrigger,
  FileUploadList,
  FileUploadError,
  FileUploadItem,
  FileUploadItemIcon,
  FileUploadItemName,
  FileUploadItemSize,
  FileUploadItemStatus,
  FileUploadItemProgress,
  FileUploadItemAction,
};
