# File Upload

A dropzone, a file list and per-file progress, built from parts. Give it onUpload and it runs the uploads; leave the children out for the default layout or compose your own.

Docs: https://orbit.bintangyoga.dev/docs/components/file-upload

- Add: `npx glass-orbit add file-upload`
- Import from: `@/components/glass-orbit/file-upload` (use the project's own components alias)
- Brings along: `utils`, `button`, `progress`
- npm packages: `@base-ui/react`, `lucide-react`

Exports of `file-upload.tsx`:

- Components and helpers: `FileUpload`, `FileUploadDropzone`, `FileUploadTrigger`, `FileUploadList`, `FileUploadError`, `FileUploadItem`, `FileUploadItemIcon`, `FileUploadItemName`, `FileUploadItemSize`, `FileUploadItemStatus`, `FileUploadItemProgress`, `FileUploadItemAction`, `acceptsFile`, `formatFileSize`, `uploadFile`, `useFileUpload`, `focusAfterAction`

## Default

```tsx
<FileUpload
  accept=".pdf,.png,.jpg"
  maxSize={5 * 1024 * 1024}
  description="PDF, PNG or JPG, up to 5 MB"
  onUpload={upload}
/>

const upload = (file, { onProgress, signal }) =>
  uploadFile("/api/files", file, { onProgress, signal })
```

Try a file with "fail" in its name to see the failed state and Retry.

## Compose your own

With children, nothing is added for you. Place the parts where you want them, swap markup with `render`, and give any part your own classes.

```tsx
<FileUpload multiple onUpload={upload}>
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
</FileUpload>
```

## One file

`multiple={false}` keeps one file: a new pick replaces the old one. Here it is a compact picker with a ring.

```tsx
<FileUpload multiple={false} accept="image/*" onUpload={upload}>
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
</FileUpload>
```

## Start it yourself

With `autoUpload={false}` files wait in the list. Pick two files, then press Upload all.

```tsx
const ref = useRef<UseFileUploadReturn>(null)

<FileUpload autoUpload={false} controllerRef={ref} onUpload={upload} />
<Button onClick={() => ref.current?.start()}>Upload all</Button>
```

## Glass off

The first one is glass, the second has `glass={false}`: solid surfaces, same borders and radius.

```tsx
<FileUpload description="Glass" defaultValue={files} onUpload={upload} />
<FileUpload glass={false} description="Solid" defaultValue={files} onUpload={upload} />
```

## Installation

```bash
npx glass-orbit add file-upload
```

## Real uploads

`uploadFile` sends the file with XMLHttpRequest, so progress is real. Use `raw` to PUT the file to a signed URL.

```tsx
import { FileUpload, uploadFile } from "@/components/glass-orbit/file-upload"

<FileUpload
  onUpload={(file, { onProgress, signal }) =>
    uploadFile("/api/files", file, { onProgress, signal })}
/>
```

## Controlled and headless

Pass `value` and `onValueChange` to own the list. For fully custom markup, use `useFileUpload`: it returns the items and the props for your input, button and dropzone.

```
const upload = useFileUpload({ accept: "image/*", onUpload })

<div {...upload.getDropzoneProps()}>
  <input {...upload.getInputProps()} />
  <button {...upload.getTriggerProps()}>Pick</button>
  {upload.items.map((item) => <p key={item.id}>{item.name} {item.progress}%</p>)}
</div>
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `onUpload` | `(file, { onProgress, signal }) => Promise` | does the upload; resolve when done (optionally { url }) or reject to fail |
| `accept` | `string` | like the input: ".pdf,.docx" or "image/*" |
| `maxSize` | `number` | largest file in bytes |
| `maxFiles` | `number` | most files in the list |
| `multiple` | `boolean` | default true; false makes a new file replace the old one |
| `autoUpload` | `boolean` | default true; false waits for start() |
| `value, defaultValue, onValueChange` | `FileUploadItemData[]` | controlled or uncontrolled list |
| `onReject` | `(rejections) => void` | files turned away, with reason type, size or count |
| `description` | `ReactNode` | line under the dropzone button |
| `labels` | `Partial<FileUploadLabels>` | all words and announcements, for translation |
| `controllerRef` | `Ref<UseFileUploadReturn>` | read and drive the upload from outside |
| `glass` | `boolean` | false gives solid surfaces |
| `invalid, disabled` | `boolean` | error styling and off state |
| `FileUploadDropzone, FileUploadTrigger` | `parts` | drop area and the pick button |
| `FileUploadList, FileUploadError` | `parts` | the files (children can be a function) and the rejection message |
| `FileUploadItem item` | `FileUploadItemData` | one row; its parts read the item from context |
| `FileUploadItemIcon, Name, Size, Status, Progress` | `parts` | pieces of a row |
| `FileUploadItemAction action` | `"cancel" \| "retry" \| "remove"` | button that acts on the row; shows only when it applies unless force |
| `render` | `element \| function` | on every part: swap the element it renders |
