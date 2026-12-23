import { useRef } from "react";
import { Button } from "@registry/button";
import { ProgressCircle } from "@registry/progress";
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadError,
  FileUploadItem,
  FileUploadItemAction,
  FileUploadItemIcon,
  FileUploadItemName,
  FileUploadItemProgress,
  FileUploadItemSize,
  FileUploadItemStatus,
  FileUploadList,
  FileUploadTrigger,
  type FileUploadItemData,
  type UploadContext,
  type UseFileUploadReturn,
} from "@registry/file-upload";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

/** Fake upload for the demos: 2 seconds of progress, and files named "fail" are rejected. */
function fakeUpload(file: File, { onProgress, signal }: UploadContext) {
  return new Promise<void>((resolve, reject) => {
    let pct = 0;
    const id = setInterval(() => {
      pct += 10;
      onProgress(pct);
      if (pct >= 100) {
        clearInterval(id);
        if (file.name.toLowerCase().includes("fail")) reject(new Error("Server said no"));
        else resolve();
      }
    }, 200);
    signal.addEventListener("abort", () => {
      clearInterval(id);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}

const SAMPLE: FileUploadItemData[] = [
  { id: "s1", name: "report.pdf", size: 2_400_000, type: "application/pdf", status: "done" },
]

const FAKE = `const upload = (file, { onProgress, signal }) =>
  uploadFile("/api/files", file, { onProgress, signal })`;

export default function FileUploadPage() {
  const controller = useRef<UseFileUploadReturn>(null);
  return (
    <DocPage
      usage={{
        use: ["Letting people add one or many files by drop, pick or paste, with progress", "Anywhere you want your own look: every piece is a part you can replace"],
        avoid: ["Picking from a list of files that already exist: use a Select or Combobox", "Images the user edits before sending: put an editor around the result"],
      }}
      accessibility={[
        "The dropzone is a real button for a hidden file input, so keyboard and screen reader users pick files normally.",
        "Added, rejected, failed and finished files are announced in a polite live region; change the words with the labels prop.",
        "Every progress bar is a progressbar named after its file. Cancel, retry and remove buttons name the file too.",
        "On a phone the dropzone is just the button (no drag target), 44px tall.",
      ]}
      title="File Upload"
      description="A dropzone, a file list and per-file progress, built from parts. Give it onUpload and it runs the uploads; leave the children out for the default layout or compose your own."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<FileUpload
  accept=".pdf,.png,.jpg"
  maxSize={5 * 1024 * 1024}
  description="PDF, PNG or JPG, up to 5 MB"
  onUpload={upload}
/>

${FAKE}`}
        >
          <FileUpload
            accept=".pdf,.png,.jpg"
            maxSize={5 * 1024 * 1024}
            description="PDF, PNG or JPG, up to 5 MB"
            onUpload={fakeUpload}
            className="w-full max-w-lg"
          />
        </ComponentPreview>
        <p className="mt-3 text-sm text-muted-foreground">
          Try a file with "fail" in its name to see the failed state and Retry.
        </p>
      </DocSection>

      <DocSection title="Compose your own">
        <p className="mb-3 text-sm text-muted-foreground">
          With children, nothing is added for you. Place the parts where you want them, swap markup with{" "}
          <code>render</code>, and give any part your own classes.
        </p>
        <ComponentPreview
          code={`<FileUpload multiple onUpload={upload}>
  <FileUploadTrigger variant="outline">Choose files</FileUploadTrigger>
  <FileUploadError />
  <FileUploadList>
    {(item) => (
      <FileUploadItem key={item.id} item={item}>
        <FileUploadItemIcon />
        <div className="min-w-0 flex-1">
          <FileUploadItemName />
          <FileUploadItemProgress size="sm" />
        </div>
        <FileUploadItemSize />
        <FileUploadItemAction action="cancel" />
      </FileUploadItem>
    )}
  </FileUploadList>
</FileUpload>`}
        >
          <FileUpload multiple onUpload={fakeUpload} className="w-full max-w-lg">
            <FileUploadTrigger variant="outline">Choose files</FileUploadTrigger>
            <FileUploadError />
            <FileUploadList>
              {(item) => (
                <FileUploadItem key={item.id} item={item}>
                  <FileUploadItemIcon />
                  <div className="min-w-0 flex-1">
                    <FileUploadItemName />
                    <FileUploadItemProgress size="sm" />
                  </div>
                  <FileUploadItemSize />
                  <FileUploadItemStatus />
                  <FileUploadItemAction action="cancel" />
                </FileUploadItem>
              )}
            </FileUploadList>
          </FileUpload>
        </ComponentPreview>
      </DocSection>

      <DocSection title="One file">
        <p className="mb-3 text-sm text-muted-foreground">
          <code>multiple={"{false}"}</code> keeps one file: a new pick replaces the old one. Here it is a compact picker with a ring.
        </p>
        <ComponentPreview
          code={`<FileUpload multiple={false} accept="image/*" onUpload={upload}>
  <FileUploadList>
    {(item) => (
      <FileUploadItem key={item.id} item={item}>
        <ProgressCircle value={item.status === "done" ? 100 : item.progress ?? 0} diameter={36} thickness={4} />
        <FileUploadItemName />
        <FileUploadItemAction action="remove" />
      </FileUploadItem>
    )}
  </FileUploadList>
  <FileUploadTrigger variant="outline">Choose a photo</FileUploadTrigger>
</FileUpload>`}
        >
          <FileUpload multiple={false} accept="image/*" onUpload={fakeUpload} className="w-full max-w-sm">
            <FileUploadList>
              {(item) => (
                <FileUploadItem key={item.id} item={item}>
                  <ProgressCircle
                    value={item.status === "done" ? 100 : (item.progress ?? 0)}
                    tone={item.status === "failed" ? "danger" : item.status === "done" ? "success" : "default"}
                    diameter={36}
                    thickness={4}
                    aria-label={item.name}
                  />
                  <FileUploadItemName />
                  <FileUploadItemAction action="remove" />
                </FileUploadItem>
              )}
            </FileUploadList>
            <FileUploadTrigger variant="outline">Choose a photo</FileUploadTrigger>
          </FileUpload>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Start it yourself">
        <p className="mb-3 text-sm text-muted-foreground">
          With <code>autoUpload={"{false}"}</code> files wait in the list. Pick two files, then press Upload all.
        </p>
        <ComponentPreview
          code={`const ref = useRef<UseFileUploadReturn>(null)

<FileUpload autoUpload={false} controllerRef={ref} onUpload={upload} />
<Button onClick={() => ref.current?.start()}>Upload all</Button>`}
        >
          <div className="grid w-full max-w-lg gap-3">
            <FileUpload autoUpload={false} controllerRef={controller} onUpload={fakeUpload} />
            <Button className="justify-self-start" onClick={() => controller.current?.start()}>
              Upload all
            </Button>
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Glass off">
        <p className="mb-3 text-sm text-muted-foreground">The first one is glass, the second has <code>glass={"{false}"}</code>: solid surfaces, same borders and radius.</p>
        <ComponentPreview
          code={`<FileUpload description="Glass" defaultValue={files} onUpload={upload} />
<FileUpload glass={false} description="Solid" defaultValue={files} onUpload={upload} />`}
        >
          <div className="grid w-full gap-4 rounded-2xl bg-gradient-to-br from-sky-300 via-fuchsia-300 to-amber-200 p-4 dark:from-sky-900 dark:via-fuchsia-900 dark:to-amber-900 sm:grid-cols-2">
            <FileUpload description="Glass" defaultValue={SAMPLE} onUpload={fakeUpload} />
            <FileUpload glass={false} description="Solid" defaultValue={SAMPLE} onUpload={fakeUpload} />
          </div>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="file-upload" />

      <DocSection title="Real uploads">
        <p className="mb-3 text-sm text-muted-foreground">
          <code>uploadFile</code> sends the file with XMLHttpRequest, so progress is real. Use <code>raw</code> to PUT the file to a signed URL.
        </p>
        <CodeBlock>{`import { FileUpload, uploadFile } from "@/components/glass-orbit/file-upload"

<FileUpload
  onUpload={(file, { onProgress, signal }) =>
    uploadFile("/api/files", file, { onProgress, signal })}
/>`}</CodeBlock>
      </DocSection>

      <DocSection title="Controlled and headless">
        <p className="mb-3 text-sm text-muted-foreground">
          Pass <code>value</code> and <code>onValueChange</code> to own the list. For fully custom markup, use{" "}
          <code>useFileUpload</code>: it returns the items and the props for your input, button and dropzone.
        </p>
        <CodeBlock>{`const upload = useFileUpload({ accept: "image/*", onUpload })

<div {...upload.getDropzoneProps()}>
  <input {...upload.getInputProps()} />
  <button {...upload.getTriggerProps()}>Pick</button>
  {upload.items.map((item) => <p key={item.id}>{item.name} {item.progress}%</p>)}
</div>`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "onUpload", type: "(file, { onProgress, signal }) => Promise", description: "does the upload; resolve when done (optionally { url }) or reject to fail" },
          { name: "accept", type: "string", description: 'like the input: ".pdf,.docx" or "image/*"' },
          { name: "maxSize", type: "number", description: "largest file in bytes" },
          { name: "maxFiles", type: "number", description: "most files in the list" },
          { name: "multiple", type: "boolean", description: "default true; false makes a new file replace the old one" },
          { name: "autoUpload", type: "boolean", description: "default true; false waits for start()" },
          { name: "value, defaultValue, onValueChange", type: "FileUploadItemData[]", description: "controlled or uncontrolled list" },
          { name: "onReject", type: "(rejections) => void", description: "files turned away, with reason type, size or count" },
          { name: "description", type: "ReactNode", description: "line under the dropzone button" },
          { name: "labels", type: "Partial<FileUploadLabels>", description: "all words and announcements, for translation" },
          { name: "controllerRef", type: "Ref<UseFileUploadReturn>", description: "read and drive the upload from outside" },
          { name: "glass", type: "boolean", description: "false gives solid surfaces" },
          { name: "invalid, disabled", type: "boolean", description: "error styling and off state" },
          { name: "FileUploadDropzone, FileUploadTrigger", type: "parts", description: "drop area and the pick button" },
          { name: "FileUploadList, FileUploadError", type: "parts", description: "the files (children can be a function) and the rejection message" },
          { name: "FileUploadItem item", type: "FileUploadItemData", description: "one row; its parts read the item from context" },
          { name: "FileUploadItemIcon, Name, Size, Status, Progress", type: "parts", description: "pieces of a row" },
          { name: "FileUploadItemAction action", type: '"cancel" | "retry" | "remove"', description: "button that acts on the row; shows only when it applies unless force" },
          { name: "render", type: "element | function", description: "on every part: swap the element it renders" },
        ]}
      />
    </DocPage>
  );
}
