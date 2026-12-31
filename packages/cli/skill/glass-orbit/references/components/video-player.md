# Video Player

A video with its own glass controls: play, timeline, volume, subtitles, speed, picture in picture and full screen. On a phone the play button is big and in the middle, and the settings open from the bottom. Built on Video.js 10.

Docs: https://orbit.bintangyoga.dev/docs/components/video-player

- Add: `npx glass-orbit add video-player`
- Import from: `@/components/glass-orbit/video-player` (use the project's own components alias)
- Brings along: `utils`, `button`, `popover`, `radio-group`, `spinner`, `toggle-group`
- npm packages: `@videojs/react`, `lucide-react`

Exports of `video-player.tsx`:

- Components and helpers: `VideoPlayer`, `VideoPlayerControls`, `VideoPlayerPlayButton`, `VideoPlayerMuteButton`, `VideoPlayerVolume`, `VideoPlayerTime`, `VideoPlayerTimeline`, `VideoPlayerCaptionsButton`, `VideoPlayerSettings`, `VideoPlayerPipButton`, `VideoPlayerFullscreenButton`, `useVideoPlayer`

## Default

```tsx
<VideoPlayer
  src="/demo/lake.mp4"
  poster="/demo/lake.webp"
  title="A quiet lake"
  tracks={[
    { src: "/demo/lake.en.vtt", srcLang: "en", label: "English", default: true },
    { src: "/demo/lake.id.vtt", srcLang: "id", label: "Bahasa Indonesia" },
  ]}
/>
```

A player narrower than 480px gets the short bar, on a desktop too: the size of the player decides, not the window. Subtitles, speed and picture in picture are then in the settings.

## Shapes

```tsx
<VideoPlayer src="/demo/lake.mp4" ratio="1:1" fit="cover" />
<VideoPlayer src="/demo/lake.mp4" ratio="9:16" fit="cover" />
```

A number works too, such as ratio={21 / 9}. The default fit shows the whole picture with black bars; fit="cover" fills the shape and cuts the edges.

## Your own bar

```tsx
<VideoPlayer src="/demo/lake.mp4" poster="/demo/lake.webp">
  <VideoPlayerControls>
    <VideoPlayerPlayButton />
    <VideoPlayerTime />
    <VideoPlayerTimeline />
    <VideoPlayerFullscreenButton />
  </VideoPlayerControls>
</VideoPlayer>
```

The other parts are VideoPlayerMuteButton, VideoPlayerVolume, VideoPlayerCaptionsButton, VideoPlayerSettings and VideoPlayerPipButton. For a button of your own, useVideoPlayer reads the state and the actions of the player, such as useVideoPlayer((state) => state.paused).

## Failed to load

```tsx
<VideoPlayer src="/missing.mp4" preload="auto" />
```

Try again loads the video again and goes on from where it stopped.

## Without glass

```tsx
<VideoPlayer src="/demo/lake.mp4" poster="/demo/lake.webp" glass={false} />
```

## Installation

```bash
npx glass-orbit add video-player
```

## HLS streams

Pass a Video.js media element instead of src. It comes with @videojs/react, and only apps that import it load it.

`stream.tsx`:

```tsx
import { HlsVideo } from "@videojs/react/media/hls-video";

<VideoPlayer
  title="Launch event"
  media={<HlsVideo src="https://example.com/launch.m3u8" />}
/>
```

## Other languages

The I18nProvider from Video.js translates the buttons, the settings and what screen readers hear, in more than 50 languages. The words of the loading and failed states come from labels.

`tour.tsx`:

```tsx
import { I18nProvider } from "@videojs/react/i18n";

<I18nProvider locale="id">
  <VideoPlayer
    src="/tour.mp4"
    labels={{
      loading: "Memuat video",
      errorTitle: "Video ini tidak bisa diputar",
      errorDescription: "Cek koneksimu, lalu coba lagi.",
      retry: "Coba lagi",
    }}
  />
</I18nProvider>
```

## Good to know

- On an iPhone, full screen opens the system's own player, so the glass bar does not show there. In the page it does.
- The iPhone also keeps the volume to its own buttons, so the volume slider is not there; mute is.
- Browsers only start a video by themselves without sound: use autoPlay together with muted.
- Subtitles move up above the bar in Chrome, Edge and Safari. In Firefox the bar can cover them until it hides.
- Subtitles from another domain need crossOrigin="anonymous" and CORS headers on that domain.

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `src` | `string` | Address of the video file (MP4 or WebM). |
| `media` | `ReactElement` | Another Video.js media element instead of src, such as <HlsVideo src="…" />. |
| `poster` | `string` | Image shown until the video starts. |
| `title` | `string` | Name of the player for screen readers. |
| `tracks` | `{ src, srcLang, label, kind?, default? }[]` | Subtitles and captions (WebVTT). |
| `ratio` | `"16:9" \| "9:16" \| "1:1" \| number` | Shape of the player. |
| `fit` | `"contain" \| "cover"` | Show the whole picture, or fill the shape and cut the edges. |
| `speeds` | `number[]` | Speeds in the settings. |
| `autoPlay, muted, loop` | `boolean` | The same as on a video element. |
| `preload` | `"none" \| "metadata" \| "auto"` | How much to load before play. |
| `crossOrigin` | `"anonymous" \| "use-credentials"` | Needed when the subtitles come from another domain. |
| `videoRef` | `Ref<HTMLVideoElement>` | The video element. |
| `videoProps` | `video attributes` | Anything else for the video element, such as onEnded. |
| `glass` | `boolean` | Frosted surfaces, or solid ones with false. |
| `labels` | `Partial<VideoPlayerLabels>` | Words on screen: settings, speed, subtitles, off, pictureInPicture, loading, errorTitle, errorDescription and retry. |
| `children` | `ReactNode` | Your own VideoPlayerControls. |
| `--orbit-video-opacity` | `CSS variable` | How solid the glass bar is, from 0 to 1. |
