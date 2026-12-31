# Image Preview

Opens an image or a gallery over the whole screen. Swipe, pinch and pull down to close on phones, arrows and a zoom toolbar on desktop.

Docs: https://orbit.bintangyoga.dev/docs/components/image-preview

- Add: `npx glass-orbit add image-preview`
- Import from: `@/components/glass-orbit/image-preview` (use the project's own components alias)
- Brings along: `utils`, `motion`, `spinner`
- npm packages: `@base-ui/react`, `lucide-react`, `yet-another-react-lightbox`

Exports of `image-preview.tsx`:

- Components and helpers: `ImagePreview`, `ImagePreviewTrigger`, `ImagePreviewContent`, `ImagePreviewHandle`, `ImagePreviewHeader`, `ImagePreviewCounter`, `ImagePreviewToolbar`, `ImagePreviewToolbarSeparator`, `ImagePreviewZoomControls`, `ImagePreviewDownload`, `ImagePreviewClose`, `ImagePreviewPrevious`, `ImagePreviewNext`, `ImagePreviewStage`, `ImagePreviewFooter`, `ImagePreviewCaption`, `ImagePreviewThumbnails`, `ImagePreviewZoomReset`, `shouldCloseOnPull`, `clampIndex`

## Default

```tsx
const photos = [
  {
    src: "/vase.webp",
    thumbnail: "/vase-small.webp",
    alt: "White vase with dried red flowers",
    title: "Ceramic vase, matte white",
    description: "24 cm, for dried flowers",
  },
  // ...
]

<ImagePreview images={photos}>
  <div className="flex flex-wrap gap-3">
    {photos.map((photo, index) => (
      <ImagePreviewTrigger key={photo.src} index={index} className="size-24" />
    ))}
  </div>
  <ImagePreviewContent showDownload />
</ImagePreview>
```

On phones, swipe to the next image, pinch or double tap to zoom, and pull the image down to close it. On desktop, use the arrows, the mouse wheel to zoom and a click beside the image to close.

## Single image

```tsx
<ImagePreview images={[{ src: "/mug.webp", alt: "Green mug of coffee" }]}>
  <ImagePreviewTrigger render={<Button variant="outline" />}>View photo</ImagePreviewTrigger>
  <ImagePreviewContent />
</ImagePreview>
```

With one image there is no counter, no arrows and no thumbnails.

## With Image Upload

```tsx
const [photos, setPhotos] = useState<ImageUploadItem[]>(saved)
const [open, setOpen] = useState(false)
const [index, setIndex] = useState(0)

<ImageUpload
  value={photos}
  onValueChange={setPhotos}
  onPreview={(photo, position) => {
    setIndex(position)
    setOpen(true)
  }}
/>
<ImagePreview images={photos} open={open} onOpenChange={setOpen} index={index} onIndexChange={setIndex}>
  <ImagePreviewContent />
</ImagePreview>
```

`onPreview` makes each photo in Image Upload a button. The same props open the preview from anywhere else, without a trigger.

## Loading and errors

```tsx
<ImagePreview images={[{ src: "/missing.webp", alt: "A photo that is gone" }, ...photos]}>
  <ImagePreviewTrigger render={<Button variant="outline" />}>Open a missing image</ImagePreviewTrigger>
  <ImagePreviewContent />
</ImagePreview>
```

While an image loads its `thumbnail` shows blurred under a spinner. An image that does not load gets a message and a button to try again. The zoom and download buttons wait until it is there.

## Your own arrangement

```tsx
<ImagePreviewContent glass={false}>
  <ImagePreviewHandle />
  <ImagePreviewHeader>
    <ImagePreviewCounter />
    <ImagePreviewClose />
  </ImagePreviewHeader>
  <ImagePreviewStage />
  <ImagePreviewFooter>
    <ImagePreviewCaption />
  </ImagePreviewFooter>
</ImagePreviewContent>
```

`ImagePreviewContent` without children draws every part. With children you choose them and their order. The parts take `className`, and most take children in place of their icon or text.

## Words

```tsx
<ImagePreview
  images={photos}
  labels={{
    dialog: "Pratinjau gambar",
    open: (alt, n) => (alt ? `Lihat ${alt}` : `Lihat gambar ${n}`),
    close: "Tutup",
    previous: "Gambar sebelumnya",
    next: "Gambar berikutnya",
    zoomIn: "Perbesar",
    zoomOut: "Perkecil",
    resetZoom: "Kembali ke ukuran awal",
    download: "Unduh",
    loading: "Memuat gambar",
    failed: "Gambar ini tidak bisa dimuat",
    retry: "Coba lagi",
    thumbnails: "Daftar gambar",
    goTo: (n, total) => `Gambar ${n} dari ${total}`,
  }}
/>
```

## Installation

```bash
npx glass-orbit add image-preview
```

## Usage

```tsx
import {
  ImagePreview,
  ImagePreviewContent,
  ImagePreviewTrigger,
} from "@/components/glass-orbit/image-preview"
```

Swiping and zooming come from yet-another-react-lightbox (MIT), about 17 KB gzipped. The CLI installs it only when you add this component, and the component imports the library's small CSS file itself.

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `images` | `ImagePreviewItem[]` | ImagePreview: { src, alt?, thumbnail?, width?, height?, srcSet?, title?, description?, downloadUrl?, downloadName? } |
| `index / defaultIndex / onIndexChange` | `number / number / (index) => void` | ImagePreview: which image shows, from 0 |
| `open / defaultOpen / onOpenChange` | `boolean / boolean / (open) => void` | ImagePreview: as in Dialog |
| `loop` | `boolean` | ImagePreview: after the last image comes the first |
| `labels` | `Partial<ImagePreviewLabels>` | ImagePreview: every word on screen and for screen readers |
| `index` | `number` | ImagePreviewTrigger: the image it opens. Without children it shows that image |
| `glass` | `boolean` | ImagePreviewContent: solid surfaces when false |
| `showDownload` | `boolean` | ImagePreviewContent: adds a download button. Files on another domain open in a new tab instead |
| `showHandle / showCounter / showThumbnails` | `boolean` | ImagePreviewContent: parts of the default arrangement |
| `pullToClose` | `boolean` | ImagePreviewContent, ImagePreviewStage and ImagePreviewHandle: pull down to close on touch screens |
| `maxZoom` | `number` | ImagePreviewContent and ImagePreviewStage: how far to zoom; 4 is 400% of the size it opens at |
| `closeOnBackdropClick` | `boolean` | ImagePreviewStage: a mouse click beside the image closes the preview |
