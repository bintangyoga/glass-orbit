import { useState } from "react";
import {
  ImagePreview,
  ImagePreviewCaption,
  ImagePreviewClose,
  ImagePreviewContent,
  ImagePreviewCounter,
  ImagePreviewFooter,
  ImagePreviewHandle,
  ImagePreviewHeader,
  ImagePreviewStage,
  ImagePreviewTrigger,
  type ImagePreviewItem,
} from "@registry/image-preview";
import { Button } from "@registry/button";
import { ImageUpload, type ImageUploadItem } from "@registry/image-upload";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const photo = (name: string, alt: string, title: string, description: string): ImagePreviewItem => ({
  src: `/image-preview/${name}.webp`,
  thumbnail: `/image-preview/${name}-small.webp`,
  width: 1600,
  height: 1200,
  alt,
  title,
  description,
});

const PHOTOS: ImagePreviewItem[] = [
  photo("vase", "White vase with dried red flowers", "Ceramic vase, matte white", "24 cm, for dried flowers"),
  photo("mug", "Green mug of coffee on a wooden table", "Stoneware mug, moss green", "350 ml, dishwasher safe"),
  photo("plant", "Leafy plant in a terracotta pot", "Terracotta pot", "16 cm, with a drainage hole"),
  photo("lamp", "Lit table lamp in a dark room", "Brass table lamp", "Warm light, dimmable"),
  photo("hills", "Mountains at sunset", "Mountain print", "50 x 40 cm, unframed"),
];

const SAVED: ImageUploadItem[] = PHOTOS.slice(1, 4).map(({ src, alt }, index) => ({ id: `photo-${index}`, src, alt }));

function UploadExample() {
  const [photos, setPhotos] = useState(SAVED);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  return (
    <div className="w-full max-w-xl">
      <ImageUpload
        value={photos}
        onValueChange={setPhotos}
        onPreview={(_, position) => {
          setIndex(position);
          setOpen(true);
        }}
      />
      <ImagePreview images={photos} open={open} onOpenChange={setOpen} index={index} onIndexChange={setIndex}>
        <ImagePreviewContent />
      </ImagePreview>
    </div>
  );
}

export default function ImagePreviewPage() {
  return (
    <DocPage
      usage={{
        use: ["Looking at product photos, receipts or attachments up close", "A gallery that opens from small images"],
        avoid: ["Choosing or uploading images: use Image Upload", "Other content over the page: use Dialog"],
      }}
      accessibility={[
        "Focus moves into the preview, stays there while it is open and goes back to the image that opened it.",
        "Arrow keys change the image, or move it while it is zoomed. + and - zoom, 0 goes back to 100%, Escape closes.",
        "Give every image an alt text. The thumbnails and the name of each image use it.",
        "On phones the previous and next buttons are there for screen readers, though only swiping is shown.",
        "With reduced motion, images change and zoom without sliding.",
      ]}
      title="Image Preview"
      description="Opens an image or a gallery over the whole screen. Swipe, pinch and pull down to close on phones, arrows and a zoom toolbar on desktop."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`const photos = [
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
</ImagePreview>`}
        >
          <ImagePreview images={PHOTOS}>
            <div className="flex flex-wrap justify-center gap-3">
              {PHOTOS.map((item, index) => (
                <ImagePreviewTrigger key={item.src} index={index} className="size-24" />
              ))}
            </div>
            <ImagePreviewContent showDownload />
          </ImagePreview>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          On phones, swipe to the next image, pinch or double tap to zoom, and pull the image down to close it. On
          desktop, use the arrows, the mouse wheel to zoom and a click beside the image to close.
        </p>
      </DocSection>

      <DocSection title="Single image">
        <ComponentPreview
          code={`<ImagePreview images={[{ src: "/mug.webp", alt: "Green mug of coffee" }]}>
  <ImagePreviewTrigger render={<Button variant="outline" />}>View photo</ImagePreviewTrigger>
  <ImagePreviewContent />
</ImagePreview>`}
        >
          <ImagePreview images={[{ src: PHOTOS[1].src, alt: PHOTOS[1].alt }]}>
            <ImagePreviewTrigger render={<Button variant="outline" />}>View photo</ImagePreviewTrigger>
            <ImagePreviewContent />
          </ImagePreview>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          With one image there is no counter, no arrows and no thumbnails.
        </p>
      </DocSection>

      <DocSection title="With Image Upload">
        <ComponentPreview
          code={`const [photos, setPhotos] = useState<ImageUploadItem[]>(saved)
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
</ImagePreview>`}
        >
          <UploadExample />
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          <code>onPreview</code> makes each photo in Image Upload a button. The same props open the preview from anywhere
          else, without a trigger.
        </p>
      </DocSection>

      <DocSection title="Loading and errors">
        <ComponentPreview
          code={`<ImagePreview images={[{ src: "/missing.webp", alt: "A photo that is gone" }, ...photos]}>
  <ImagePreviewTrigger render={<Button variant="outline" />}>Open a missing image</ImagePreviewTrigger>
  <ImagePreviewContent />
</ImagePreview>`}
        >
          <ImagePreview images={[{ src: "/image-preview/missing.webp", alt: "A photo that is gone" }, ...PHOTOS]}>
            <ImagePreviewTrigger render={<Button variant="outline" />}>Open a missing image</ImagePreviewTrigger>
            <ImagePreviewContent />
          </ImagePreview>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          While an image loads its <code>thumbnail</code> shows blurred under a spinner. An image that does not load gets a
          message and a button to try again. The zoom and download buttons wait until it is there.
        </p>
      </DocSection>

      <DocSection title="Your own arrangement">
        <ComponentPreview
          code={`<ImagePreviewContent glass={false}>
  <ImagePreviewHandle />
  <ImagePreviewHeader>
    <ImagePreviewCounter />
    <ImagePreviewClose />
  </ImagePreviewHeader>
  <ImagePreviewStage />
  <ImagePreviewFooter>
    <ImagePreviewCaption />
  </ImagePreviewFooter>
</ImagePreviewContent>`}
        >
          <ImagePreview images={PHOTOS} loop>
            <ImagePreviewTrigger render={<Button variant="outline" />}>Open the simple one</ImagePreviewTrigger>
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
          </ImagePreview>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          <code>ImagePreviewContent</code> without children draws every part. With children you choose them and their
          order. The parts take <code>className</code>, and most take children in place of their icon or text.
        </p>
      </DocSection>

      <DocSection title="Words">
        <CodeBlock>{`<ImagePreview
  images={photos}
  labels={{
    dialog: "Pratinjau gambar",
    open: (alt, n) => (alt ? \`Lihat \${alt}\` : \`Lihat gambar \${n}\`),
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
    goTo: (n, total) => \`Gambar \${n} dari \${total}\`,
  }}
/>`}</CodeBlock>
      </DocSection>

      <InstallSection name="image-preview" />

      <DocSection title="Usage">
        <CodeBlock>{`import {
  ImagePreview,
  ImagePreviewContent,
  ImagePreviewTrigger,
} from "@/components/glass-orbit/image-preview"`}</CodeBlock>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          Swiping and zooming come from yet-another-react-lightbox (MIT), about 17 KB gzipped. The CLI installs it only when
          you add this component, and the component imports the library&apos;s small CSS file itself.
        </p>
      </DocSection>

      <ApiReference
        props={[
          { name: "images", type: "ImagePreviewItem[]", description: "ImagePreview: { src, alt?, thumbnail?, width?, height?, srcSet?, title?, description?, downloadUrl?, downloadName? }" },
          { name: "index / defaultIndex / onIndexChange", type: "number / number / (index) => void", description: "ImagePreview: which image shows, from 0" },
          { name: "open / defaultOpen / onOpenChange", type: "boolean / boolean / (open) => void", description: "ImagePreview: as in Dialog" },
          { name: "loop", type: "boolean", default: "false", description: "ImagePreview: after the last image comes the first" },
          { name: "labels", type: "Partial<ImagePreviewLabels>", description: "ImagePreview: every word on screen and for screen readers" },
          { name: "index", type: "number", default: "0", description: "ImagePreviewTrigger: the image it opens. Without children it shows that image" },
          { name: "glass", type: "boolean", default: "true", description: "ImagePreviewContent: solid surfaces when false" },
          { name: "showDownload", type: "boolean", default: "false", description: "ImagePreviewContent: adds a download button. Files on another domain open in a new tab instead" },
          { name: "showHandle / showCounter / showThumbnails", type: "boolean", default: "true", description: "ImagePreviewContent: parts of the default arrangement" },
          { name: "pullToClose", type: "boolean", default: "true", description: "ImagePreviewContent, ImagePreviewStage and ImagePreviewHandle: pull down to close on touch screens" },
          { name: "maxZoom", type: "number", default: "4", description: "ImagePreviewContent and ImagePreviewStage: how far to zoom; 4 is 400% of the size it opens at" },
          { name: "closeOnBackdropClick", type: "boolean", default: "true", description: "ImagePreviewStage: a mouse click beside the image closes the preview" },
        ]}
      />
    </DocPage>
  );
}
