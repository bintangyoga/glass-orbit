import { useState } from "react";
import { ImageUpload, type ImageUploadItem } from "@registry/image-upload";
import { Field, FieldDescription, FieldLabel } from "@registry/field";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function ImageUploadPage() {
  const [photos, setPhotos] = useState<ImageUploadItem[]>([]);

  // A pretend upload, so the progress bar shows
  const fakeUpload = (added: ImageUploadItem[]) => {
    added.forEach((item) => {
      let progress = 0;
      const tick = () => {
        progress += 20;
        setPhotos((list) =>
          list.map((p) =>
            p.id === item.id ? { ...p, status: progress >= 100 ? "done" : "uploading", progress: Math.min(progress, 100) } : p
          )
        );
        if (progress < 100) setTimeout(tick, 300);
      };
      setTimeout(tick, 150);
    });
  };

  return (
    <DocPage
      usage={{ use: ["One or several images chosen from the device", "A preview before the user submits"], avoid: ["Other file types: use File Upload", "Image editing"] }}
      accessibility={["The add tile is a real file input, so the keyboard can open the picker. In a Field, the label, hint and error are linked to it.", "Each photo has buttons to move and remove it, with labels.", "Why a file was not added, such as too big, is read out."]}
      title="Image Upload"
      description="Photos for a product: pick or drop them, see them right away, remove one and put them in order. The first photo is the cover."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`const [photos, setPhotos] = useState<ImageUploadItem[]>([]);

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
</Field>`}
        >
          <Field className="w-full max-w-xl">
            <FieldLabel>Photos</FieldLabel>
            <ImageUpload
              value={photos}
              onValueChange={setPhotos}
              onAdd={fakeUpload}
              maxFiles={8}
              maxSize={5 * 1024 * 1024}
              description="JPG, PNG or WebP, up to 5 MB"
            />
            <FieldDescription>The first photo is the cover.</FieldDescription>
          </Field>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          On phones, tap the add tile and use the arrows on a photo to move it. On desktop you can also drop files on
          the grid and drag photos into place. Every move and removal is read out to screen readers. Files that cannot
          be added get a short message under the grid. Pass <code>onReject</code> to show your own instead.
        </p>
      </DocSection>

      <DocSection title="Uploading">
        <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
          The component keeps the list; the upload is yours. New items carry the <code>file</code> and a preview URL.
          Set <code>status</code> and <code>progress</code> while it uploads, then swap <code>src</code> for the stored
          URL. Saved photos are items with just an <code>id</code> and a <code>src</code>.
        </p>
        <CodeBlock>{`async function upload(item: ImageUploadItem) {
  update(item.id, { status: "uploading", progress: 0 });
  try {
    const url = await putToStorage(item.file!, (p) => update(item.id, { progress: p }));
    update(item.id, { status: "done", src: url });
  } catch {
    update(item.id, { status: "error", error: "Upload failed" });
  }
}`}</CodeBlock>
      </DocSection>

      <DocSection title="Open a photo">
        <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
          With <code>onPreview</code> each photo can be pressed. Open it in{" "}
          <a href="/docs/components/image-preview" className="text-[var(--orbit-primary)] hover:underline">Image Preview</a>,
          which you add on its own.
        </p>
        <CodeBlock>{`<ImageUpload
  value={photos}
  onValueChange={setPhotos}
  onPreview={(photo, index) => openPreview(index)}
/>`}</CodeBlock>
      </DocSection>

      <DocSection title="Words">
        <CodeBlock>{`<ImageUpload
  labels={{
    add: "Tambah foto",
    addHint: "atau taruh di sini",
    cover: "Sampul",
    remove: (n) => \`Hapus foto \${n}\`,
    preview: (n) => \`Lihat foto \${n}\`,
    moveEarlier: (n) => \`Geser foto \${n} ke depan\`,
    moveLater: (n) => \`Geser foto \${n} ke belakang\`,
    moved: (n, total) => \`Foto dipindah ke urutan \${n} dari \${total}\`,
    rejected: {
      type: (names) => \`Bukan foto: \${names.join(", ")}\`,
      size: (names) => \`Terlalu besar: \${names.join(", ")}\`,
      count: (names) => \`Terlalu banyak foto: \${names.length} tidak ditambahkan\`,
    },
  }}
/>`}</CodeBlock>
      </DocSection>

      <InstallSection name="image-upload" />

      <DocSection title="Usage">
        <CodeBlock>{`import { ImageUpload, type ImageUploadItem } from "@/components/glass-orbit/image-upload"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "value / defaultValue", type: "ImageUploadItem[]", description: "{ id, src, file?, alt?, status?, progress?, error? }" },
          { name: "onValueChange", type: "(items) => void", description: "after an add, remove or move" },
          { name: "onAdd", type: "(added) => void", description: "the new items only, to start their uploads" },
          { name: "onReject", type: "(rejected) => void", description: '{ file, reason: "type" | "size" | "count" }[]; replaces the built-in message' },
          { name: "onPreview", type: "(item, index) => void", description: "makes each photo a button, for example to open it in Image Preview" },
          { name: "showRejected", type: "boolean", description: "show the built-in message; default: when there is no onReject" },
          { name: "accept", type: "string", description: 'default "image/*"' },
          { name: "maxFiles", type: "number", description: "default 10" },
          { name: "maxSize", type: "number", description: "largest file in bytes" },
          { name: "description", type: "ReactNode", description: "under the add text while the list is empty" },
          { name: "labels", type: "Partial<ImageUploadLabels>", description: "every word on screen and for screen readers" },
          { name: "disabled / invalid", type: "boolean", description: "also set by a Field around it" },
          { name: "inputId", type: "string", description: "id of the file input, for a label of your own; a Field label links by itself" },
        ]}
      />
    </DocPage>
  );
}
