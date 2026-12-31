import {
  VideoPlayer,
  VideoPlayerControls,
  VideoPlayerFullscreenButton,
  VideoPlayerPlayButton,
  VideoPlayerTime,
  VideoPlayerTimeline,
} from "@registry/video-player";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const tracks = [
  { src: "/demo/lake.en.vtt", srcLang: "en", label: "English", default: true },
  { src: "/demo/lake.id.vtt", srcLang: "id", label: "Bahasa Indonesia" },
];

const note = "mt-4 text-sm text-[var(--orbit-muted-foreground)]";

export default function VideoPlayerPage() {
  return (
    <DocPage
      usage={{
        use: ["A product tour, a lesson or a recording in the page", "Short vertical clips, with ratio 9:16"],
        avoid: [
          "YouTube videos: YouTube does not allow controls on top of its player, so embed it as it is",
          "A silent moving background: use a plain video element with autoplay, muted and loop",
        ],
      }}
      accessibility={[
        "Everything works from the keyboard: Space or K plays, M mutes, F is full screen, C turns subtitles on or off, left and right seek 5 seconds, up and down change the volume. The keys only work while the focus is in the player.",
        "The timeline and the volume are sliders that say their value in words, and playing, pausing and seeking are read out.",
        "The bar stays while something in it has keyboard focus, while the video is paused and while the settings are open.",
        "Give the player a title and add subtitles: people often watch without sound.",
        "The bar appears and hides without a fade when the device asks for reduced motion.",
      ]}
      title="Video Player"
      description="A video with its own glass controls: play, timeline, volume, subtitles, speed, picture in picture and full screen. On a phone the play button is big and in the middle, and the settings open from the bottom. Built on Video.js 10."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<VideoPlayer
  src="/demo/lake.mp4"
  poster="/demo/lake.webp"
  title="A quiet lake"
  tracks={[
    { src: "/demo/lake.en.vtt", srcLang: "en", label: "English", default: true },
    { src: "/demo/lake.id.vtt", srcLang: "id", label: "Bahasa Indonesia" },
  ]}
/>`}
        >
          <VideoPlayer src="/demo/lake.mp4" poster="/demo/lake.webp" title="A quiet lake" tracks={tracks} />
        </ComponentPreview>
        <p className={note}>
          A player narrower than 480px gets the short bar, on a desktop too: the size of the player decides, not the window.
          Subtitles, speed and picture in picture are then in the settings.
        </p>
      </DocSection>

      <DocSection title="Shapes">
        <ComponentPreview
          code={`<VideoPlayer src="/demo/lake.mp4" ratio="1:1" fit="cover" />
<VideoPlayer src="/demo/lake.mp4" ratio="9:16" fit="cover" />`}
        >
          <div className="grid w-full max-w-xl grid-cols-1 items-start gap-6 sm:grid-cols-2">
            <VideoPlayer src="/demo/lake.mp4" poster="/demo/lake.webp" title="Square clip" ratio="1:1" fit="cover" />
            <VideoPlayer src="/demo/lake.mp4" poster="/demo/lake.webp" title="Vertical clip" ratio="9:16" fit="cover" />
          </div>
        </ComponentPreview>
        <p className={note}>
          A number works too, such as ratio={"{21 / 9}"}. The default fit shows the whole picture with black bars; fit=&quot;cover&quot; fills
          the shape and cuts the edges.
        </p>
      </DocSection>

      <DocSection title="Your own bar">
        <ComponentPreview
          code={`<VideoPlayer src="/demo/lake.mp4" poster="/demo/lake.webp">
  <VideoPlayerControls>
    <VideoPlayerPlayButton />
    <VideoPlayerTime />
    <VideoPlayerTimeline />
    <VideoPlayerFullscreenButton />
  </VideoPlayerControls>
</VideoPlayer>`}
        >
          <VideoPlayer src="/demo/lake.mp4" poster="/demo/lake.webp" title="Short bar">
            <VideoPlayerControls>
              <VideoPlayerPlayButton />
              <VideoPlayerTime />
              <VideoPlayerTimeline />
              <VideoPlayerFullscreenButton />
            </VideoPlayerControls>
          </VideoPlayer>
        </ComponentPreview>
        <p className={note}>
          The other parts are VideoPlayerMuteButton, VideoPlayerVolume, VideoPlayerCaptionsButton, VideoPlayerSettings and
          VideoPlayerPipButton. For a button of your own, useVideoPlayer reads the state and the actions of the player, such as
          useVideoPlayer((state) =&gt; state.paused).
        </p>
      </DocSection>

      <DocSection title="Failed to load">
        <ComponentPreview code={`<VideoPlayer src="/missing.mp4" preload="auto" />`}>
          <VideoPlayer src="/demo/missing.mp4" preload="auto" title="Missing video" className="max-w-md" />
        </ComponentPreview>
        <p className={note}>Try again loads the video again and goes on from where it stopped.</p>
      </DocSection>

      <DocSection title="Without glass">
        <ComponentPreview code={`<VideoPlayer src="/demo/lake.mp4" poster="/demo/lake.webp" glass={false} />`}>
          <VideoPlayer src="/demo/lake.mp4" poster="/demo/lake.webp" title="Solid bar" glass={false} />
        </ComponentPreview>
      </DocSection>

      <InstallSection name="video-player" />

      <DocSection title="HLS streams">
        <p className="text-sm">
          Pass a Video.js media element instead of src. It comes with @videojs/react, and only apps that import it load it.
        </p>
        <CodeBlock className="mt-4" title="stream.tsx">{`import { HlsVideo } from "@videojs/react/media/hls-video";

<VideoPlayer
  title="Launch event"
  media={<HlsVideo src="https://example.com/launch.m3u8" />}
/>`}</CodeBlock>
      </DocSection>

      <DocSection title="Other languages">
        <p className="text-sm">
          The I18nProvider from Video.js translates the buttons, the settings and what screen readers hear, in more than 50
          languages. The words of the loading and failed states come from labels.
        </p>
        <CodeBlock className="mt-4" title="tour.tsx">{`import { I18nProvider } from "@videojs/react/i18n";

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
</I18nProvider>`}</CodeBlock>
      </DocSection>

      <DocSection title="Good to know">
        <ul className="list-disc space-y-2 pl-5 text-sm">
          <li>On an iPhone, full screen opens the system&apos;s own player, so the glass bar does not show there. In the page it does.</li>
          <li>The iPhone also keeps the volume to its own buttons, so the volume slider is not there; mute is.</li>
          <li>Browsers only start a video by themselves without sound: use autoPlay together with muted.</li>
          <li>Subtitles move up above the bar in Chrome, Edge and Safari. In Firefox the bar can cover them until it hides.</li>
          <li>Subtitles from another domain need crossOrigin=&quot;anonymous&quot; and CORS headers on that domain.</li>
        </ul>
      </DocSection>

      <ApiReference
        props={[
          { name: "src", type: "string", description: "Address of the video file (MP4 or WebM)." },
          { name: "media", type: "ReactElement", description: "Another Video.js media element instead of src, such as <HlsVideo src=\"…\" />." },
          { name: "poster", type: "string", description: "Image shown until the video starts." },
          { name: "title", type: "string", description: "Name of the player for screen readers." },
          { name: "tracks", type: "{ src, srcLang, label, kind?, default? }[]", default: "[]", description: "Subtitles and captions (WebVTT)." },
          { name: "ratio", type: '"16:9" | "9:16" | "1:1" | number', default: '"16:9"', description: "Shape of the player." },
          { name: "fit", type: '"contain" | "cover"', default: '"contain"', description: "Show the whole picture, or fill the shape and cut the edges." },
          { name: "speeds", type: "number[]", default: "[0.5, 0.75, 1, 1.25, 1.5, 2]", description: "Speeds in the settings." },
          { name: "autoPlay, muted, loop", type: "boolean", default: "false", description: "The same as on a video element." },
          { name: "preload", type: '"none" | "metadata" | "auto"', default: '"metadata"', description: "How much to load before play." },
          { name: "crossOrigin", type: '"anonymous" | "use-credentials"', description: "Needed when the subtitles come from another domain." },
          { name: "videoRef", type: "Ref<HTMLVideoElement>", description: "The video element." },
          { name: "videoProps", type: "video attributes", description: "Anything else for the video element, such as onEnded." },
          { name: "glass", type: "boolean", default: "true", description: "Frosted surfaces, or solid ones with false." },
          { name: "labels", type: "Partial<VideoPlayerLabels>", description: "Words on screen: settings, speed, subtitles, off, pictureInPicture, loading, errorTitle, errorDescription and retry." },
          { name: "children", type: "ReactNode", default: "every control", description: "Your own VideoPlayerControls." },
          { name: "--orbit-video-opacity", type: "CSS variable", default: "0.78 (dark: 0.68)", description: "How solid the glass bar is, from 0 to 1." },
        ]}
      />
    </DocPage>
  );
}
