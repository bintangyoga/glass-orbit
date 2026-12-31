// ImagePreview, and Image Upload's onPreview. Same setup as registry.test.mjs: Vite loads the
// sources and react-dom/server renders them. The portal does not render there, so the parts
// are rendered straight inside <ImagePreview>.
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let server;
let preview;
const h = (...args) => React.createElement(...args);
const html = (element) => renderToStaticMarkup(element);

before(async () => {
  server = await createServer({
    root,
    configFile: path.join(root, "vite.config.ts"),
    logLevel: "error",
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  preview = await server.ssrLoadModule("@registry/image-preview");
});

after(async () => {
  await server?.close();
});

const IMAGES = [
  { src: "/a.webp", thumbnail: "/a-small.webp", alt: "A mug", title: "Mug", description: "350 ml" },
  { src: "/b.webp", alt: "A vase", downloadUrl: "/b-original.png", downloadName: "vase.png" },
  { src: "/c.webp" },
];
/** Renders one part inside a preview. */
const part = (name, props, rootProps) =>
  html(h(preview.ImagePreview, { images: IMAGES, ...rootProps }, h(preview[name], props)));

describe("image-preview", () => {
  test("a pull closes when it is long or quick, and springs back otherwise", () => {
    const { shouldCloseOnPull } = preview;
    assert.equal(shouldCloseOnPull(130, 1000, 800), true, "long and slow");
    assert.equal(shouldCloseOnPull(60, 80, 800), true, "a flick");
    assert.equal(shouldCloseOnPull(60, 600, 800), false, "short and slow");
    assert.equal(shouldCloseOnPull(10, 5, 800), false, "a twitch");
    assert.equal(shouldCloseOnPull(80, 1000, 360), true, "a phone on its side needs less");
  });

  test("keeps the index inside the list", () => {
    const { clampIndex } = preview;
    assert.equal(clampIndex(-1, 3), 0);
    assert.equal(clampIndex(9, 3), 2);
    assert.equal(clampIndex(Number.NaN, 3), 0);
    assert.equal(clampIndex(0, 0), 0);
  });

  test("a trigger without children shows its image and says which one it opens", () => {
    const out = part("ImagePreviewTrigger", { index: 0 });
    assert.match(out, /aria-label="View A mug"/);
    assert.match(out, /src="\/a-small\.webp"/);
    assert.match(part("ImagePreviewTrigger", { index: 2 }), /aria-label="View image 3"/);
    // With children the children name it
    const own = part("ImagePreviewTrigger", { index: 0, children: "View photo" });
    assert.match(own, /View photo/);
    assert.doesNotMatch(own, /aria-label|<img/);
  });

  test("counter, arrows and their ends", () => {
    assert.match(part("ImagePreviewCounter", {}, { defaultIndex: 1 }), />2 \/ 3</);
    assert.match(part("ImagePreviewPrevious", {}), /aria-disabled="true"/);
    assert.doesNotMatch(part("ImagePreviewNext", {}), /aria-disabled="/);
    assert.match(part("ImagePreviewNext", {}, { defaultIndex: 2 }), /aria-disabled="true"/);
    assert.doesNotMatch(part("ImagePreviewNext", {}, { defaultIndex: 2, loop: true }), /aria-disabled="/);
    // Screen readers find the arrows on phones too
    assert.match(part("ImagePreviewNext", {}), /max-md:sr-only/);
  });

  test("a single image has no counter and no arrows", () => {
    const one = { images: [IMAGES[0]] };
    for (const name of ["ImagePreviewCounter", "ImagePreviewPrevious", "ImagePreviewNext"]) assert.equal(part(name, {}, one), "");
  });

  test("thumbnails mark the current image", () => {
    const out = part("ImagePreviewThumbnails", {}, { index: 1 });
    assert.equal((out.match(/<button/g) ?? []).length, 3);
    assert.match(out, /aria-label="Image 2 of 3: A vase" aria-current="true"/);
    assert.equal((out.match(/aria-current/g) ?? []).length, 1);
    assert.match(out, /aria-label="Image 3 of 3"/);
  });

  test("the caption keeps its room when only some images have one", () => {
    assert.match(part("ImagePreviewCaption", {}), /Mug.*350 ml/s);
    assert.match(part("ImagePreviewCaption", {}, { index: 2 }), /min-h-11[^>]*><\/div>/);
    assert.equal(part("ImagePreviewCaption", {}, { images: [IMAGES[1]] }), "");
  });

  test("download takes the original and never replaces the app", () => {
    const out = part("ImagePreviewDownload", {}, { index: 1 });
    assert.match(out, /href="\/b-original\.png"/);
    assert.match(out, /download="vase\.png"/);
    assert.match(out, /target="_blank" rel="noopener noreferrer"/);
    assert.match(part("ImagePreviewDownload", {}), /href="\/a\.webp"/);
  });

  test("words can be changed", () => {
    const labels = { next: "Gambar berikutnya", goTo: (n, total) => `Gambar ${n} dari ${total}` };
    assert.match(part("ImagePreviewNext", {}, { labels }), /aria-label="Gambar berikutnya"/);
    assert.match(part("ImagePreviewThumbnails", {}, { labels }), /aria-label="Gambar 1 dari 3: A mug"/);
    // The ones left out stay
    assert.match(part("ImagePreviewPrevious", {}, { labels }), /aria-label="Previous image"/);
  });

  test("a part outside ImagePreview says so", () => {
    assert.throws(() => html(h(preview.ImagePreviewCounter)), /inside <ImagePreview>/);
  });

  test("only this component brings the lightbox library", async () => {
    const { registryEntries } = await server.ssrLoadModule(path.join(root, "../cli/src/registry/items.ts"));
    const users = registryEntries.filter((entry) => entry.dependencies?.includes("yet-another-react-lightbox"));
    assert.deepEqual(users.map((entry) => entry.name), ["image-preview"]);
    assert.ok(!registryEntries.some((entry) => entry.registryDependencies?.includes("image-preview")));
  });

  test("no class reaches for a library name with an underscore, which Tailwind reads as a space", () => {
    const source = fs.readFileSync(path.join(root, "../cli/registry/ui/image-preview.tsx"), "utf8");
    assert.doesNotMatch(source, /\[&[^\]\s"]*yarl__/);
  });
});

describe("image-upload onPreview", () => {
  const items = [{ id: "1", src: "https://example.com/1.jpg" }, { id: "2", src: "https://example.com/2.jpg" }];
  test("photos become buttons only with onPreview", async () => {
    const { ImageUpload } = await server.ssrLoadModule("@registry/image-upload");
    const out = html(h(ImageUpload, { value: items, onPreview() {} }));
    assert.match(out, /role="button" tabindex="0" data-action="preview" aria-label="View photo 1"/);
    assert.match(out, /aria-label="View photo 2"/);
    assert.doesNotMatch(html(h(ImageUpload, { value: items })), /data-action="preview"/);
    assert.match(html(h(ImageUpload, { value: items, onPreview() {}, disabled: true })), /tabindex="-1" data-action="preview"/);
  });
});
