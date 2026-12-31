"use client";

import * as React from "react";
import {
  BufferingIndicator,
  CaptionsButton,
  Container,
  Controls,
  createPlayer,
  FullscreenButton,
  Gesture,
  Hotkey,
  MuteButton,
  PiPButton,
  PlayButton,
  Poster,
  StatusAnnouncer,
  Time,
  TimeSlider,
  useCaptionsOptions,
  useContainer,
  usePlaybackRateOptions,
  useTranslator,
  VolumeSlider,
} from "@videojs/react";
import { Video, videoFeatures } from "@videojs/react/video";
import {
  Captions,
  Maximize,
  Minimize,
  Pause,
  PictureInPicture2,
  Play,
  RotateCcw,
  RotateCw,
  Settings,
  VideoOff,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Popover, PopoverContent, PopoverHeader, PopoverTitle, PopoverTrigger } from "./popover";
import { RadioGroup, RadioGroupItem } from "./radio-group";
import { Spinner } from "./spinner";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

/**
 * glass-orbit VideoPlayer
 *
 * A video with its own glass controls. One import is enough:
 *
 * <VideoPlayer
 *   src="/tour.mp4"
 *   poster="/tour.jpg"
 *   title="Product tour"
 *   tracks={[{ src: "/tour.en.vtt", srcLang: "en", label: "English", default: true }]}
 * />
 *
 * Mobile first. A player narrower than 480px (measured on the player, not the window) has a
 * big play button in the middle and a short bar with 44px targets; captions, speed and
 * picture in picture are in the settings, a bottom sheet on phones. Wider, everything is in
 * one bar. The bar follows the theme and hides after 2 seconds of playing.
 *
 * Your own bar: give VideoPlayer a VideoPlayerControls with the parts you want.
 *
 * <VideoPlayer src="/tour.mp4">
 *   <VideoPlayerControls>
 *     <VideoPlayerPlayButton />
 *     <VideoPlayerTimeline />
 *     <VideoPlayerFullscreenButton />
 *   </VideoPlayerControls>
 * </VideoPlayer>
 *
 * HLS: pass a Video.js media element, so only apps that use it load it.
 *
 * import { HlsVideo } from "@videojs/react/media/hls-video";
 * <VideoPlayer media={<HlsVideo src="/live.m3u8" />} />
 *
 * Keys, with the focus in the player: Space or K plays, M mutes, F is full screen, C turns
 * subtitles on or off, left and right seek 5 seconds, up and down change the volume.
 *
 * On an iPhone, full screen is the system's own player: Safari has no full screen for
 * anything but the video itself. YouTube is not supported, because its rules forbid
 * controls on top of its player.
 *
 * Words come in English. `labels` changes them, and the Video.js I18nProvider around the
 * player translates the button names. glass={false} gives solid surfaces.
 *
 * Built on Video.js 10 (@videojs/react). Needs the `video-player` and `motion` styles.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/video-player
 */

const { Player, usePlayer, useMedia } = createPlayer({
  features: videoFeatures,
  displayName: "VideoPlayerProvider",
});

/** Below this player width (px) the bar is short and the play button sits in the middle. */
const COMPACT_WIDTH = 480;

const DEFAULT_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;

const RATIOS = { "16:9": "aspect-video", "9:16": "aspect-[9/16]", "1:1": "aspect-square" } as const;

export interface VideoPlayerTrack {
  /** WebVTT file. */
  src: string;
  /** Language of the text, such as "en". */
  srcLang: string;
  /** What people see in the settings, such as "English". */
  label: string;
  /** "captions" also describes sounds. Default: "subtitles" */
  kind?: "subtitles" | "captions";
  /** Shown from the start. */
  default?: boolean;
}

export interface VideoPlayerLabels {
  settings: string;
  speed: string;
  subtitles: string;
  /** The choice that hides the subtitles. */
  off: string;
  pictureInPicture: string;
  /** Read by screen readers while the video loads. */
  loading: string;
  errorTitle: string;
  errorDescription: string;
  retry: string;
}

interface PlayerContextValue {
  labels: VideoPlayerLabels;
  glass: boolean;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
}

const PlayerContext = React.createContext<PlayerContextValue | null>(null);

function usePlayerContext(part: string) {
  const context = React.useContext(PlayerContext);
  if (!context) throw new Error(`${part} must be inside VideoPlayer`);
  return context;
}

/** The glass of the bar and the round button: more see-through than a menu, still readable on any frame. */
const GLASS = [
  "border border-[color-mix(in_srgb,var(--orbit-foreground)_10%,transparent)] text-[var(--orbit-popover-foreground)]",
  "bg-[color-mix(in_srgb,var(--orbit-popover)_calc(var(--orbit-video-opacity,0.78)*100%),transparent)]",
  "backdrop-blur-xl backdrop-saturate-150",
  "[[data-orbit-glass=off]_&]:bg-[var(--orbit-popover)] [[data-orbit-glass=off]_&]:backdrop-blur-none",
].join(" ");

const FOCUS = "outline-none focus-visible:ring-[3px] focus-visible:ring-[color-mix(in_srgb,var(--orbit-ring)_55%,transparent)]";

/** An icon button in the bar: 44px in a short bar and for fingers, 36px in a wide bar with a mouse. */
const BAR_BUTTON = [
  "relative inline-flex size-11 shrink-0 cursor-[var(--orbit-cursor,pointer)] items-center justify-center rounded-[var(--orbit-radius)]",
  "[@container(min-width:480px)]:size-9 [@container(min-width:480px)]:[@media(pointer:coarse)]:size-11",
  "transition-colors duration-150 [@media(hover:hover)]:hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_9%,transparent)]",
  "data-[popup-open]:bg-[color-mix(in_srgb,var(--orbit-foreground)_9%,transparent)]",
  "disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-5 [&_svg]:shrink-0",
  FOCUS,
].join(" ");

/** Parts only a wide player has room for. */
const WIDE_ONLY = "hidden [@container(min-width:480px)]:inline-flex";

// ── Root ──
export interface VideoPlayerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Address of the video file (MP4 or WebM). */
  src?: string;
  /** Another Video.js media element instead of `src`, such as <HlsVideo src="…" />. */
  media?: React.ReactElement<React.ComponentProps<"video">>;
  /** Image shown until the video starts. */
  poster?: string;
  /** Name of the player for screen readers. */
  title?: string;
  /** Subtitles and captions (WebVTT). */
  tracks?: readonly VideoPlayerTrack[];
  /** Shape of the player: "16:9" (default), "9:16", "1:1" or a number (width / height). */
  ratio?: keyof typeof RATIOS | number;
  /** Show the whole picture with black bars (default) or fill the shape and cut the edges. */
  fit?: "contain" | "cover";
  /** Speeds in the settings. Default: 0.5, 0.75, 1, 1.25, 1.5 and 2 */
  speeds?: readonly number[];
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  /** How much to load before play. Default: "metadata" */
  preload?: "none" | "metadata" | "auto";
  /** Needed when the subtitles come from another domain. */
  crossOrigin?: "anonymous" | "use-credentials";
  /** The <video> element. With `media`, put a ref on that element instead. */
  videoRef?: React.Ref<HTMLVideoElement>;
  /** Anything else for the <video> element, such as onEnded. */
  videoProps?: Omit<React.ComponentProps<"video">, "src" | "children" | "ref">;
  /** Frosted surfaces (default) or solid ones. */
  glass?: boolean;
  labels?: Partial<VideoPlayerLabels>;
  /** Your own <VideoPlayerControls>. Default: every control. */
  children?: React.ReactNode;
}

const VideoPlayer = React.forwardRef<HTMLDivElement, VideoPlayerProps>(
  ({ poster, speeds = DEFAULT_SPEEDS, ...props }, ref) => (
    <Player poster={poster} defaultPlaybackRates={speeds}>
      <VideoPlayerFrame ref={ref} poster={poster} {...props} />
    </Player>
  )
);
VideoPlayer.displayName = "VideoPlayer";

const VideoPlayerFrame = React.forwardRef<HTMLDivElement, Omit<VideoPlayerProps, "speeds">>(
  (
    {
      className,
      style,
      src,
      media,
      poster,
      title,
      tracks = [],
      ratio = "16:9",
      fit = "contain",
      autoPlay,
      muted,
      loop,
      preload = "metadata",
      crossOrigin,
      videoRef,
      videoProps,
      glass = true,
      labels: labelsProp,
      children = <VideoPlayerControls />,
      ...props
    },
    ref
  ) => {
    const t = useTranslator();
    const [settingsOpen, setSettingsOpen] = React.useState(false);
    const labels: VideoPlayerLabels = {
      settings: t("menu.settings", { default: "Settings" }),
      speed: t("menu.speed", { default: "Speed" }),
      subtitles: t("menu.subtitles", { default: "Subtitles" }),
      off: t("menu.off", { default: "Off" }),
      pictureInPicture: t("status.pip", { default: "Picture in picture" }),
      loading: "Loading video",
      errorTitle: "This video can’t play",
      errorDescription: "Check your connection and try again.",
      retry: "Try again",
      ...labelsProp,
    };
    const error = usePlayer((state) => state.error);
    const locked = settingsOpen || error != null;

    const videoClass = cn("absolute inset-0 size-full", fit === "cover" ? "object-cover" : "object-contain");
    const trackElements = tracks.map((track) => (
      <track
        key={`${track.srcLang}-${track.src}`}
        kind={track.kind ?? "subtitles"}
        src={track.src}
        srcLang={track.srcLang}
        label={track.label}
        default={track.default}
      />
    ));

    return (
      <PlayerContext.Provider value={{ labels, glass, settingsOpen, setSettingsOpen }}>
        <Container
          ref={ref}
          data-slot="video-player"
          data-orbit-glass={glass ? undefined : "off"}
          aria-label={title}
          className={cn(
            "orbit-video-player relative isolate block w-full select-none overflow-hidden bg-black [container-type:inline-size]",
            "rounded-[calc(var(--orbit-radius)*1.5)] text-sm text-[var(--orbit-foreground)]",
            "outline-none focus-visible:ring-[3px] focus-visible:ring-[color-mix(in_srgb,var(--orbit-ring)_55%,transparent)]",
            "[&:not([data-controls-visible])]:cursor-none",
            // No black edge around these two
            "[&:has([data-slot=video-player-error])]:bg-[var(--orbit-card)] [&:has([data-slot=video-player-loading])]:bg-[var(--orbit-muted)]",
            typeof ratio === "string" && RATIOS[ratio],
            "[&:fullscreen]:aspect-auto [&:fullscreen]:size-full [&:fullscreen]:rounded-none",
            className
          )}
          style={typeof ratio === "number" ? { aspectRatio: String(ratio), ...style } : style}
          {...props}
        >
          {media ? (
            React.cloneElement(
              media,
              { playsInline: true, ...media.props, className: cn(videoClass, media.props.className) },
              ...trackElements,
              media.props.children
            )
          ) : (
            <Video
              playsInline
              {...videoProps}
              ref={videoRef}
              src={src}
              autoPlay={autoPlay}
              muted={muted}
              loop={loop}
              preload={preload}
              crossOrigin={crossOrigin}
              className={cn(videoClass, videoProps?.className)}
            >
              {trackElements}
            </Video>
          )}

          {poster && (
            <Poster.Root className="pointer-events-none absolute inset-0 transition-opacity duration-200 motion-reduce:transition-none [&:not([data-visible])]:opacity-0">
              <Poster.Image className="size-full object-cover" />
            </Poster.Root>
          )}

          <VideoPlayerCenter hasPoster={poster != null} />
          {children}
          <VideoPlayerError />

          {/* One tap pauses with a mouse and shows the bar with a finger */}
          <Gesture type="tap" action="togglePaused" pointer="mouse" disabled={locked} />
          <Gesture type="tap" action="toggleControls" pointer="touch" disabled={locked} />
          <Gesture type="doubletap" action="toggleFullscreen" pointer="mouse" disabled={locked} />
          <Hotkey keys="Space" action="togglePaused" disabled={locked} />
          <Hotkey keys="k" action="togglePaused" disabled={locked} />
          <Hotkey keys="m" action="toggleMuted" disabled={locked} />
          <Hotkey keys="f" action="toggleFullscreen" disabled={locked} />
          <Hotkey keys="c" action="toggleSubtitles" disabled={locked} />
          <Hotkey keys="ArrowLeft" action="seekStep" value={-5} disabled={locked} />
          <Hotkey keys="ArrowRight" action="seekStep" value={5} disabled={locked} />
          <Hotkey keys="ArrowUp" action="volumeStep" value={0.05} disabled={locked} />
          <Hotkey keys="ArrowDown" action="volumeStep" value={-0.05} disabled={locked} />
          <StatusAnnouncer className="sr-only" />
        </Container>
      </PlayerContext.Provider>
    );
  }
);
VideoPlayerFrame.displayName = "VideoPlayerFrame";

// ── Middle of the picture: play before it starts, and in a short player all the time ──

/** True while the first data loads. A browser that waits for a tap (preload="none", data saver) is not loading. */
function useFirstLoad() {
  const media = useMedia() as unknown as HTMLVideoElement | null;
  const subscribe = React.useCallback(
    (onChange: () => void) => {
      const events = ["loadstart", "loadedmetadata", "suspend", "stalled", "emptied", "error"];
      events.forEach((name) => media?.addEventListener?.(name, onChange));
      return () => events.forEach((name) => media?.removeEventListener?.(name, onChange));
    },
    [media]
  );
  return React.useSyncExternalStore(
    subscribe,
    () => media != null && media.readyState === 0 && media.networkState === 2,
    () => false
  );
}

function VideoPlayerCenter({ hasPoster }: { hasPoster: boolean }) {
  const { labels } = usePlayerContext("VideoPlayerCenter");
  const container = useContainer();
  const started = usePlayer((state) => state.started || state.autoplaying);
  const ended = usePlayer((state) => state.ended);
  const visible = usePlayer((state) => state.controlsVisible);
  const duration = usePlayer((state) => state.duration);
  const failed = usePlayer((state) => state.error != null);
  const loading = useFirstLoad();
  if (failed) return null;

  const always = !started || ended;
  // This button can go away once the video starts: the keys go on from the player
  const focusPlayer = () => {
    if (always) container?.focus({ preventScroll: true });
  };
  const circle = cn(GLASS, "flex size-16 items-center justify-center rounded-full [@container(min-width:480px)]:size-[72px]");

  if (loading && !started && !hasPoster) {
    return (
      <div data-slot="video-player-loading" className="absolute inset-0 grid place-items-center rounded-[inherit] border border-[var(--orbit-border)] bg-[var(--orbit-muted)]">
        <Spinner size="lg" label={labels.loading} hideLabel />
      </div>
    );
  }
  return (
    <>
      <BufferingIndicator
        render={(props, state) => (
          <div {...props} data-slot="video-player-center" className="pointer-events-none absolute inset-0 grid place-items-center">
            {state.visible && (
              <div className={circle}>
                <Spinner label={labels.loading} hideLabel />
              </div>
            )}
            {!state.visible && (
              <PlayButton
                type="button"
                data-slot="video-player-big-play"
                onClick={focusPlayer}
                onKeyDown={(event) => event.key === "Enter" && focusPlayer()}
                onKeyUp={(event) => event.key === " " && focusPlayer()}
                className={cn(
                  circle,
                  FOCUS,
                  "pointer-events-auto cursor-[var(--orbit-cursor,pointer)] transition-opacity duration-200 motion-reduce:transition-none [&_svg]:size-7",
                  // A wide player has play in its bar once the video runs
                  !always && "[@container(min-width:480px)]:invisible",
                  !always && !visible && "pointer-events-none opacity-0 focus-visible:pointer-events-auto focus-visible:opacity-100"
                )}
              >
                <PlayIcon />
              </PlayButton>
            )}
          </div>
        )}
      />
      {!started && duration > 0 && (
        <div className={cn(GLASS, "pointer-events-none absolute bottom-2.5 right-2.5 rounded-[calc(var(--orbit-radius)*0.75)] px-2 py-1 text-xs font-medium tabular-nums")}>
          <Time.Value type="duration" />
        </div>
      )}
    </>
  );
}

function PlayIcon() {
  const paused = usePlayer((state) => state.paused && !state.autoplaying);
  const ended = usePlayer((state) => state.ended);
  if (ended) return <RotateCcw aria-hidden />;
  return paused ? <Play aria-hidden className="translate-x-px fill-current stroke-none" /> : <Pause aria-hidden className="fill-current stroke-none" />;
}

// ── The bar ──
export type VideoPlayerControlsProps = React.HTMLAttributes<HTMLDivElement>;

/** The glass bar. Without children it has every control, and drops some of them in a narrow player. */
const VideoPlayerControls = React.forwardRef<HTMLDivElement, VideoPlayerControlsProps>(
  ({ className, children, ...props }, ref) => {
    const failed = usePlayer((state) => state.error != null);
    const started = usePlayer((state) => state.started || state.autoplaying);
    if (failed || !started) return null;
    return (
      <Controls.Root>
        <Controls.Content
          ref={ref}
          data-slot="video-player-controls"
          // Video.js: a click on the bar itself does not pause the video
          data-interactive=""
          className={cn(
            GLASS,
            "absolute inset-x-2 bottom-2 flex h-12 items-center rounded-[calc(var(--orbit-radius)*1.5)] px-0.5",
            "[@container(min-width:480px)]:inset-x-3 [@container(min-width:480px)]:bottom-3 [@container(min-width:480px)]:px-2",
            "[@container(min-width:480px)]:[@media(pointer:coarse)]:h-14",
            // Full screen keeps clear of a phone's notch and home indicator
            "[:fullscreen>&]:bottom-[max(1rem,env(safe-area-inset-bottom))] [:fullscreen>&]:left-[max(1rem,env(safe-area-inset-left))] [:fullscreen>&]:right-[max(1rem,env(safe-area-inset-right))]",
            "transition-opacity duration-200 motion-reduce:transition-none",
            "[&:not([data-visible]):not(:has(:focus-visible))]:pointer-events-none [&:not([data-visible]):not(:has(:focus-visible))]:opacity-0",
            className
          )}
          {...props}
        >
          {children ?? (
            <>
              <VideoPlayerPlayButton className={WIDE_ONLY} />
              <VideoPlayerMuteButton />
              <VideoPlayerVolume />
              <VideoPlayerTime />
              <VideoPlayerTimeline />
              <VideoPlayerCaptionsButton className={WIDE_ONLY} />
              <VideoPlayerSettings />
              <VideoPlayerPipButton className={WIDE_ONLY} />
              <VideoPlayerFullscreenButton />
            </>
          )}
        </Controls.Content>
      </Controls.Root>
    );
  }
);
VideoPlayerControls.displayName = "VideoPlayerControls";

/** Buttons take `className` as a string and `label` to rename them for screen readers. */
type BarButtonProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> & { label?: string };

const VideoPlayerPlayButton = React.forwardRef<HTMLButtonElement, BarButtonProps>(({ className, ...props }, ref) => (
  <PlayButton ref={ref} type="button" data-slot="video-player-play" className={cn(BAR_BUTTON, className)} {...props}>
    <PlayIcon />
  </PlayButton>
));
VideoPlayerPlayButton.displayName = "VideoPlayerPlayButton";

const VideoPlayerMuteButton = React.forwardRef<HTMLButtonElement, BarButtonProps>(({ className, ...props }, ref) => {
  const silent = usePlayer((state) => state.muted || state.volume === 0);
  const quiet = usePlayer((state) => state.volume < 0.5);
  return (
    <MuteButton ref={ref} type="button" data-slot="video-player-mute" className={cn(BAR_BUTTON, className)} {...props}>
      {silent ? <VolumeX aria-hidden /> : quiet ? <Volume1 aria-hidden /> : <Volume2 aria-hidden />}
    </MuteButton>
  );
});
VideoPlayerMuteButton.displayName = "VideoPlayerMuteButton";

const TRACK = "relative h-1 w-full overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--orbit-foreground)_18%,transparent)]";
const FILL = "absolute inset-y-0 left-0 w-[var(--media-slider-fill)] rounded-full bg-[var(--orbit-primary)]";
const THUMB = cn(
  "absolute left-[var(--media-slider-fill)] top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white",
  "shadow-[0_0_0_1px_rgb(0_0_0/0.18),0_1px_4px_rgb(0_0_0/0.3)]",
  FOCUS
);

/** Hidden in a narrow player, and where the system owns the volume (iPhone). */
const VideoPlayerVolume = React.forwardRef<HTMLDivElement, { className?: string; label?: string }>(
  ({ className, ...props }, ref) => (
    <VolumeSlider.Root
      ref={ref}
      data-slot="video-player-volume"
      className={cn("relative mx-2 h-9 w-[60px] shrink-0 cursor-[var(--orbit-cursor,pointer)] touch-none items-center", WIDE_ONLY, className)}
      {...props}
    >
      <VolumeSlider.Track className={TRACK}>
        <VolumeSlider.Fill className={FILL} />
      </VolumeSlider.Track>
      <VolumeSlider.Thumb className={cn(THUMB, "size-3")} />
    </VolumeSlider.Root>
  )
);
VideoPlayerVolume.displayName = "VideoPlayerVolume";

/** "0:42 / 3:15"; a narrow player shows only the first part. */
const VideoPlayerTime = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="video-player-time"
      className={cn("flex shrink-0 gap-1 text-[13px] font-medium tabular-nums [@container(min-width:480px)]:px-2", className)}
      {...props}
    >
      <Time.Value type="current" />
      <span className={cn(WIDE_ONLY, "gap-1 text-[var(--orbit-muted-foreground)]")}>
        <span aria-hidden>/</span>
        <Time.Value type="duration" />
      </span>
    </div>
  )
);
VideoPlayerTime.displayName = "VideoPlayerTime";

/** The timeline: what has played, what has loaded, and the time under the mouse. */
const VideoPlayerTimeline = React.forwardRef<HTMLDivElement, { className?: string; label?: string }>(
  ({ className, ...props }, ref) => (
    <TimeSlider.Root
      ref={ref}
      data-slot="video-player-timeline"
      className={cn(
        "group/timeline relative mx-3 flex h-11 min-w-0 flex-1 cursor-[var(--orbit-cursor,pointer)] touch-none items-center",
        className
      )}
      {...props}
    >
      <TimeSlider.Track className={TRACK}>
        <TimeSlider.Buffer className="absolute inset-y-0 left-0 w-[var(--media-slider-buffer)] rounded-full bg-[color-mix(in_srgb,var(--orbit-foreground)_24%,transparent)]" />
        <TimeSlider.Fill className={FILL} />
      </TimeSlider.Track>
      <TimeSlider.Thumb className={cn(THUMB, "size-4 [@container(min-width:480px)]:size-3.5")} />
      <TimeSlider.Preview className="pointer-events-none absolute bottom-full mb-1 opacity-0 transition-opacity duration-150 group-data-[pointing]/timeline:opacity-100 group-data-[dragging]/timeline:opacity-100">
        <TimeSlider.Value
          type="pointer"
          className={cn(GLASS, "block rounded-[calc(var(--orbit-radius)*0.75)] px-2 py-0.5 text-xs font-medium tabular-nums [--orbit-video-opacity:0.94]")}
        />
      </TimeSlider.Preview>
    </TimeSlider.Root>
  )
);
VideoPlayerTimeline.displayName = "VideoPlayerTimeline";

/** Subtitles on or off. Not there when the video has none. */
const VideoPlayerCaptionsButton = React.forwardRef<HTMLButtonElement, BarButtonProps>(({ className, ...props }, ref) => {
  const on = usePlayer((state) => state.subtitlesShowing);
  return (
    <CaptionsButton
      ref={ref}
      type="button"
      data-slot="video-player-captions"
      className={cn(
        BAR_BUTTON,
        on && "text-[var(--orbit-primary)] after:absolute after:bottom-1 after:h-0.5 after:w-2.5 after:rounded-full after:bg-current",
        className
      )}
      {...props}
    >
      <Captions aria-hidden />
    </CaptionsButton>
  );
});
VideoPlayerCaptionsButton.displayName = "VideoPlayerCaptionsButton";

/** Not there where the browser has no picture in picture. */
const VideoPlayerPipButton = React.forwardRef<HTMLButtonElement, BarButtonProps>(({ className, ...props }, ref) => (
  <PiPButton ref={ref} type="button" data-slot="video-player-pip" className={cn(BAR_BUTTON, className)} {...props}>
    <PictureInPicture2 aria-hidden />
  </PiPButton>
));
VideoPlayerPipButton.displayName = "VideoPlayerPipButton";

const VideoPlayerFullscreenButton = React.forwardRef<HTMLButtonElement, BarButtonProps>(({ className, ...props }, ref) => {
  const full = usePlayer((state) => state.isFullscreen);
  return (
    <FullscreenButton ref={ref} type="button" data-slot="video-player-fullscreen" className={cn(BAR_BUTTON, className)} {...props}>
      {full ? <Minimize aria-hidden /> : <Maximize aria-hidden />}
    </FullscreenButton>
  );
});
VideoPlayerFullscreenButton.displayName = "VideoPlayerFullscreenButton";

// ── Settings: a bottom sheet on phones, a panel above the bar on desktop ──
const SECTION_LABEL = "text-[13px] font-medium text-[var(--orbit-muted-foreground)] md:text-xs";

const VideoPlayerSettings = React.forwardRef<HTMLButtonElement, { className?: string }>(({ className }, ref) => {
  const { labels, glass, settingsOpen, setSettingsOpen } = usePlayerContext("VideoPlayerSettings");
  const container = useContainer();
  const fullscreen = usePlayer((state) => state.isFullscreen);
  const lockControls = usePlayer((state) => state.requestControlsLock);
  const pipAvailable = usePlayer((state) => state.pictureInPictureAvailability === "available");
  const requestPip = usePlayer((state) => state.requestPictureInPicture);
  const rate = usePlaybackRateOptions();
  const captions = useCaptionsOptions();
  const [compact, setCompact] = React.useState(false);
  const speedId = React.useId();
  const subtitlesId = React.useId();

  // The bar stays while the settings are open
  React.useEffect(() => (settingsOpen ? lockControls() : undefined), [settingsOpen, lockControls]);

  const onOpenChange = (open: boolean) => {
    if (open) setCompact((container?.clientWidth ?? 0) < COMPACT_WIDTH);
    setSettingsOpen(open);
  };

  return (
    <Popover open={settingsOpen} onOpenChange={onOpenChange}>
      <PopoverTrigger ref={ref} aria-label={labels.settings} className={cn(BAR_BUTTON, className)}>
        <Settings aria-hidden />
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="end"
        sideOffset={14}
        variant={glass ? "glass" : "solid"}
        // Only what is inside a full screen element shows there
        container={fullscreen ? container : undefined}
        data-interactive=""
        data-orbit-glass={glass ? undefined : "off"}
        className="gap-5 md:w-[19rem] md:gap-4"
      >
        <PopoverHeader className="md:sr-only">
          <PopoverTitle>{labels.settings}</PopoverTitle>
        </PopoverHeader>
        {rate?.state.availability === "available" && (
          <div className="grid gap-2">
            <span id={speedId} className={SECTION_LABEL}>
              {labels.speed}
            </span>
            <ToggleGroup fullWidth size="sm" aria-labelledby={speedId} value={rate.value} onValueChange={rate.setValue}>
              {rate.options.map((option) => (
                <ToggleGroupItem key={option.value} value={option.value} className="px-0 tabular-nums md:px-0">
                  {option.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        )}
        {captions?.state.availability === "available" && (
          <div className="grid gap-1">
            <span id={subtitlesId} className={SECTION_LABEL}>
              {labels.subtitles}
            </span>
            <RadioGroup aria-labelledby={subtitlesId} value={captions.value} onValueChange={(value) => captions.setValue(String(value))}>
              {captions.options.map((option, index) => (
                <label key={option.value} className="flex min-h-11 cursor-[var(--orbit-cursor,pointer)] items-center gap-2.5 text-[15px] font-medium md:min-h-9 md:text-sm">
                  <RadioGroupItem value={option.value} disabled={option.disabled} />
                  {index === 0 ? labels.off : option.label}
                </label>
              ))}
            </RadioGroup>
          </div>
        )}
        {compact && pipAvailable && (
          <button
            type="button"
            className={cn(
              "-mb-1 flex min-h-12 w-full items-center gap-2.5 border-t border-[var(--orbit-border)] pt-1 text-left text-[15px] font-medium [&_svg]:size-5",
              FOCUS
            )}
            onClick={() => {
              // The browser can refuse; the video then just stays where it is
              requestPip().catch(() => {});
              setSettingsOpen(false);
            }}
          >
            <PictureInPicture2 aria-hidden />
            {labels.pictureInPicture}
          </button>
        )}
      </PopoverContent>
    </Popover>
  );
});
VideoPlayerSettings.displayName = "VideoPlayerSettings";

// ── Failed to load ──
function VideoPlayerError() {
  const { labels } = usePlayerContext("VideoPlayerError");
  const container = useContainer();
  const failed = usePlayer((state) => state.error != null);
  const started = usePlayer((state) => state.started);
  const media = useMedia() as unknown as HTMLVideoElement | null;
  // Where the video was, to go on from there
  const position = React.useRef(0);
  const time = usePlayer((state) => state.currentTime);
  React.useEffect(() => {
    if (time > 0) position.current = time;
  }, [time]);
  if (!failed) return null;

  const retry = () => {
    if (!media) return;
    // This button goes away while the video loads
    container?.focus({ preventScroll: true });
    const from = position.current;
    media.addEventListener("loadedmetadata", () => { if (from > 0) media.currentTime = from; }, { once: true });
    media.load();
    if (started) media.play()?.catch(() => {});
  };

  return (
    <div
      role="alert"
      data-slot="video-player-error"
      data-interactive=""
      className="absolute inset-0 flex cursor-auto flex-col items-center justify-center overflow-auto rounded-[inherit] border border-[var(--orbit-border)] bg-[var(--orbit-card)] p-4 text-center text-[var(--orbit-card-foreground)]"
    >
      <VideoOff aria-hidden className="size-7 shrink-0 text-[var(--orbit-muted-foreground)]" />
      <p className="mt-2 text-[15px] font-semibold">{labels.errorTitle}</p>
      <p className="mt-0.5 text-[13px] text-[var(--orbit-muted-foreground)]">{labels.errorDescription}</p>
      <Button variant="outline" size="sm" className="mt-3" onClick={retry}>
        <RotateCw aria-hidden />
        {labels.retry}
      </Button>
    </div>
  );
}

export {
  VideoPlayer,
  VideoPlayerControls,
  VideoPlayerPlayButton,
  VideoPlayerMuteButton,
  VideoPlayerVolume,
  VideoPlayerTime,
  VideoPlayerTimeline,
  VideoPlayerCaptionsButton,
  VideoPlayerSettings,
  VideoPlayerPipButton,
  VideoPlayerFullscreenButton,
  usePlayer as useVideoPlayer,
};
