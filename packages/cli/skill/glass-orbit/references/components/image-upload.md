# Image Upload

Photos for a product: pick or drop them, see them right away, remove one and put them in order. The first photo is the cover.

Docs: https://orbit.bintangyoga.dev/docs/components/image-upload

- Add: `npx glass-orbit add image-upload`
- Import from: `@/components/glass-orbit/image-upload` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`, `lucide-react`

Exports of `image-upload.tsx`:

- Components and helpers: `ImageUpload`, `acceptsFile`, `validateImageFiles`, `moveItem`, `createImageItems`, `rejectionMessages`

## Default

```tsx
const [photos, setPhotos] = useState<ImageUploadItem[]>([]);

<Field>
  <FieldLabel>Photos</FieldLabel>
  <ImageUpload
    value={photos}
    onValueChange={setPhotos}
    onAdd={(added) => added.forEach(upload)}
    maxFiles={8}
    maxSize={5 * 1024 * 1024}
    description="JPG, PNG or WebP, up to 5 MB"
  />
  <FieldDescription>The first photo is the cover.</FieldDescription>
</Field>
```

On phones, tap the add tile and use the arrows on a photo to move it. On desktop you can also drop files on the grid and drag photos into place. Every move and removal is read out to screen readers. Files that cannot be added get a short message under the grid. Pass `onReject` to show your own instead.

## Uploading

The component keeps the list; the upload is yours. New items carry the `file` and a preview URL. Set `status` and `progress` while it uploads, then swap `src` for the stored URL. Saved photos are items with just an `id` and a `src`.

```
async function upload(item: ImageUploadItem) {
  update(item.id, { status: "uploading", progress: 0 });
  try {
    const url = await putToStorage(item.file!, (p) => update(item.id, { progress: p }));
    update(item.id, { status: "done", src: url });
  } catch {
    update(item.id, { status: "error", error: "Upload failed" });
  }
}
```

## Open a photo

With `onPreview` each photo can be pressed. Open it in [Image Preview](image-preview.md), which you add on its own.

```tsx
<ImageUpload
  value={photos}
  onValueChange={setPhotos}
  onPreview={(photo, index) => openPreview(index)}
/>
```

## Words

```tsx
<ImageUpload
  labels={{
    add: "Tambah foto",
    addHint: "atau taruh di sini",
    cover: "Sampul",
    remove: (n) => `Hapus foto ${n}`,
    preview: (n) => `Lihat foto ${n}`,
    moveEarlier: (n) => `Geser foto ${n} ke depan`,
    moveLater: (n) => `Geser foto ${n} ke belakang`,
    moved: (n, total) => `Foto dipindah ke urutan ${n} dari ${total}`,
    rejected: {
      type: (names) => `Bukan foto: ${names.join(", ")}`,
      size: (names) => `Terlalu besar: ${names.join(", ")}`,
      count: (names) => `Terlalu banyak foto: ${names.length} tidak ditambahkan`,
    },
  }}
/>
```

## Installation

```bash
npx glass-orbit add image-upload
```

## Usage

```tsx
import { ImageUpload, type ImageUploadItem } from "@/components/glass-orbit/image-upload"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `value / defaultValue` | `ImageUploadItem[]` | { id, src, file?, alt?, status?, progress?, error? } |
| `onValueChange` | `(items) => void` | after an add, remove or move |
| `onAdd` | `(added) => void` | the new items only, to start their uploads |
| `onReject` | `(rejected) => void` | { file, reason: "type" \| "size" \| "count" }[]; replaces the built-in message |
| `onPreview` | `(item, index) => void` | makes each photo a button, for example to open it in Image Preview |
| `showRejected` | `boolean` | show the built-in message; default: when there is no onReject |
| `accept` | `string` | default "image/*" |
| `maxFiles` | `number` | default 10 |
| `maxSize` | `number` | largest file in bytes |
| `description` | `ReactNode` | under the add text while the list is empty |
| `labels` | `Partial<ImageUploadLabels>` | every word on screen and for screen readers |
| `disabled / invalid` | `boolean` | also set by a Field around it |
| `inputId` | `string` | id of the file input, for a label of your own; a Field label links by itself |
