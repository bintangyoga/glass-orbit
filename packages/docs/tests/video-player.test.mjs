// Tests for Video Player: what the server renders, the registry entry, and Popover's
// `container`. Playing, seeking and full screen need a real browser.
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const registryDir = path.join(root, "../cli/registry");
let server;
let Video;
const load = (file) => server.ssrLoadModule(file);
const h = (...args) => React.createElement(...args);
const html = (element) => renderToStaticMarkup(element);

before(async () => {
  server = await createServer({
    root,
    configFile: path.join(root, "vite.config.ts"),
    logLevel: "error",
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  Video = await load("@registry/video-player");
});

after(async () => {
  await server?.close();
});

const tracks = [
  { src: "/a.en.vtt", srcLang: "en", label: "English", default: true },
  { src: "/a.id.vtt", srcLang: "id", label: "Bahasa Indonesia", kind: "captions" },
];

describe("video player", () => {
  test("a named group with an inline video and a big play button before it starts", () => {
    const out = html(h(Video.VideoPlayer, { src: "/a.mp4", title: "Tour", poster: "/a.webp" }));
    assert.match(out, /role="group"[^>]*aria-label="Tour"/);
    assert.match(out, /<video[^>]*playsInline=""[^>]*src="\/a\.mp4"[^>]*preload="metadata"/);
    assert.match(out, /<button[^>]*aria-label="Play"[^>]*data-slot="video-player-big-play"/);
    assert.match(out, /<img[^>]*src="\/a\.webp"/);
    assert.doesNotMatch(out, /data-slot="video-player-controls"/, "the bar waits until the video starts");
    assert.doesNotMatch(out, /<video[^>]* controls/, "no browser controls under ours");
  });

  test("no button in the player submits a form around it", () => {
    const out = html(h(Video.VideoPlayer, { src: "/a.mp4" }));
    for (const button of out.match(/<button[^>]*>/g)) assert.match(button, /type="button"/);
  });

  test("subtitles become tracks, in order", () => {
    const out = html(h(Video.VideoPlayer, { src: "/a.mp4", tracks }));
    assert.match(out, /<track kind="subtitles" src="\/a\.en\.vtt" srcLang="en" label="English" default=""\/>/);
    assert.match(out, /<track kind="captions" src="\/a\.id\.vtt" srcLang="id" label="Bahasa Indonesia"\/>/);
  });

  test("ratio takes a name or a number, and fit cuts or keeps the picture", () => {
    assert.match(html(h(Video.VideoPlayer, { src: "/a.mp4" })), /aspect-video/);
    assert.match(html(h(Video.VideoPlayer, { src: "/a.mp4", ratio: "9:16" })), /aspect-\[9\/16\]/);
    assert.match(html(h(Video.VideoPlayer, { src: "/a.mp4", ratio: "1:1" })), /aspect-square/);
    const wide = html(h(Video.VideoPlayer, { src: "/a.mp4", ratio: 2.5, style: { maxWidth: 400 } }));
    assert.match(wide, /style="aspect-ratio:2\.5;max-width:400px"/);
    assert.match(html(h(Video.VideoPlayer, { src: "/a.mp4", fit: "cover" })), /<video[^>]*object-cover/);
  });

  test("glass={false} marks the player as solid", () => {
    assert.match(html(h(Video.VideoPlayer, { src: "/a.mp4", glass: false })), /data-orbit-glass="off"/);
    assert.doesNotMatch(html(h(Video.VideoPlayer, { src: "/a.mp4" })), / data-orbit-glass=/);
  });

  test("media replaces the video element and still gets the subtitles", () => {
    const Hls = ({ children, ...props }) => h("video", { ...props, "data-hls": "" }, children);
    const out = html(h(Video.VideoPlayer, { src: "/ignored.mp4", media: h(Hls, { src: "/a.m3u8", className: "mine" }), tracks }));
    assert.match(out, /<video[^>]*src="\/a\.m3u8"[^>]*data-hls=""/);
    assert.match(out, /playsInline=""/);
    assert.match(out, /class="[^"]*object-contain mine"/);
    assert.match(out, /<track kind="subtitles"/);
    assert.doesNotMatch(out, /ignored/);
  });

  test("parts outside a player say so", () => {
    assert.throws(() => html(h(Video.VideoPlayerSettings)), /VideoPlayerSettings must be inside VideoPlayer/);
  });

  test("it is in the registry with files that exist, and brings what it imports", async () => {
    const { registryEntries } = await load(path.join(root, "../cli/src/registry/items.ts"));
    const item = registryEntries.find((entry) => entry.name === "video-player");
    assert.ok(item.dependencies.includes("@videojs/react"));
    assert.ok(fs.existsSync(path.join(registryDir, item.css)));
    const source = fs.readFileSync(path.join(registryDir, item.files[0].source), "utf8");
    for (const [, name] of source.matchAll(/from "\.\/([a-z-]+)"/g)) {
      assert.ok(item.registryDependencies.includes(name), `${name} is a dependency`);
    }
  });

  test("only video-player brings Video.js into a project", async () => {
    const { registryEntries } = await load(path.join(root, "../cli/src/registry/items.ts"));
    const users = registryEntries.filter((entry) => entry.dependencies?.includes("@videojs/react")).map((entry) => entry.name);
    assert.deepEqual(users, ["video-player"]);
  });
});
