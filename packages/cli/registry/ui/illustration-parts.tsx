import * as React from "react";

/**
 * glass-orbit Illustration: shared paints and shapes.
 *
 * Used by illustration.tsx and illustration-scenes.tsx. Every paint reads a
 * CSS variable that <Illustration> sets on its root <svg>, so nothing here has
 * a fixed colour.
 */

/** The paints the drawings use. Each reads a variable set on the root <svg>. */
export const P = {
  a: "var(--illo-a)",
  b: "var(--illo-b)",
  soft: "var(--illo-soft)",
  ring: "var(--illo-ring)",
  surface: "var(--illo-surface)",
  muted: "var(--illo-muted)",
  line: "var(--illo-line)",
  ink: "var(--illo-ink)",
  on: "var(--illo-on)",
} as const;

/* ── Shared pieces ───────────────────────────────────────────────────── */

export type Draw = (fill: string) => React.ReactNode;

/** A four-point sparkle centred on x, y. */
export function sparkle(x: number, y: number, s: number) {
  const k = s * 0.22;
  return `M${x} ${y - s}C${x + k} ${y - k} ${x + k} ${y - k} ${x + s} ${y}C${x + k} ${y + k} ${x + k} ${y + k} ${x} ${y + s}C${x - k} ${y + k} ${x - k} ${y + k} ${x - s} ${y}C${x - k} ${y - k} ${x - k} ${y - k} ${x} ${y - s}Z`;
}

/** The glass-orbit backdrop: a soft halo, a dotted orbit with a planet, sparkles and a ground shadow. */
export function Backdrop({ ground = 150, groundRx = 56, fill }: { ground?: number; groundRx?: number; fill: string }) {
  return (
    <g data-part="backdrop">
      <circle data-part="halo" cx="120" cy="88" r="68" fill={P.soft} />
      <ellipse
        data-part="orbit"
        cx="120"
        cy="92"
        rx="100"
        ry="26"
        transform="rotate(-10 120 92)"
        fill="none"
        stroke={P.ring}
        strokeWidth="1.5"
        strokeDasharray="1 6"
        strokeLinecap="round"
      />
      <circle data-part="planet" cx="211" cy="67" r="5" fill={fill} />
      <circle data-part="moon" cx="29" cy="117" r="3" fill={P.b} />
      <path data-part="sparkle" d={sparkle(52, 44, 6)} fill={P.b} />
      <path data-part="sparkle" style={{ "--illo-delay": 1 } as React.CSSProperties} d={sparkle(190, 132, 4)} fill={P.a} fillOpacity="0.6" />
      {ground > 0 && <ellipse data-part="shadow" cx="120" cy={ground} rx={groundRx} ry="6" fill={P.line} fillOpacity="0.5" />}
    </g>
  );
}

/** A five-point star centred on x, y. */
export function star(x: number, y: number, outer: number, inner: number) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? inner : outer;
    const t = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(x + r * Math.cos(t)).toFixed(1)} ${(y + r * Math.sin(t)).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
}

/** A cog: a body, square teeth drawn as a dashed ring, and a hole. */
export function Gear({ x, y, r, fill, hole }: { x: number; y: number; r: number; fill: string; hole: string }) {
  const ring = r + r * 0.12;
  const c = 2 * Math.PI * ring;
  return (
    <>
      <circle cx={x} cy={y} r={ring} stroke={fill} strokeWidth={r * 0.36} strokeDasharray={`${c / 16} ${c / 16}`} />
      <circle cx={x} cy={y} r={r} fill={fill} />
      <circle cx={x} cy={y} r={r * 0.36} fill={hole} />
    </>
  );
}

export const lineProps = { stroke: P.line, strokeWidth: 2 } as const;
export const glass = { fill: P.surface, fillOpacity: 0.86 } as const;
export const round = { strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const ml = { stroke: P.line, strokeWidth: 2.5 } as const;

export function MiniBackdrop() {
  return <circle data-part="backdrop halo" cx="48" cy="48" r="42" fill={P.soft} />;
}

/* ── Pieces used by scenes ───────────────────────────────────────────── */

/** A star or seal with n points, centred on x, y. */
export function burst(x: number, y: number, outer: number, inner: number, n: number) {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? inner : outer;
    const t = (Math.PI / n) * i - Math.PI / 2;
    pts.push(`${(x + r * Math.cos(t)).toFixed(1)} ${(y + r * Math.sin(t)).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
}

/** A small round badge with a white mark inside, used on scenes. */
export function Badge({ x, y, r, fill, children }: { x: number; y: number; r: number; fill: string; children: React.ReactNode }) {
  return (
    <>
      <circle cx={x} cy={y} r={r + 3} fill={P.surface} />
      <circle cx={x} cy={y} r={r} fill={fill} />
      {children}
    </>
  );
}

/* ── Motion ──────────────────────────────────────────────────────────── */

/** How a part moves. Each name is one keyframe set in ILLUSTRATION_MOTION_CSS. */
export type Motion =
  | "spin" // turns all the way round (gears, loaders)
  | "swing" // rocks from its top edge (bells, tags)
  | "wiggle" // small back and forth turn (tools, keys)
  | "bob" // moves up and down a little
  | "pulse" // grows a little and back (rings, badges)
  | "blink" // fades out and in (typing dots, lights)
  | "pop" // grows in from nothing, then rests
  | "draw" // the stroke draws itself (check marks, lines); give the path pathLength="1"
  | "sweep" // drifts in a small circle (magnifier, cursor)
  | "rise" // floats up and fades (zzz, steam, confetti)
  | "twinkle"; // shrinks and fades like a star

/**
 * One moving part. Wrap the shapes that move together; `delay` is in steps of
 * a quarter of the part's cycle, so dots in a row can take 0, 1, 2.
 */
export function Move({ motion, part, delay, children }: { motion: Motion; part?: string; delay?: number; children: React.ReactNode }) {
  return (
    <g data-motion={motion} data-part={part} style={delay ? ({ "--illo-delay": delay } as React.CSSProperties) : undefined}>
      {children}
    </g>
  );
}

/**
 * The motion styles. <Illustration animate> puts them in its <svg>, so they
 * also travel with a downloaded SVG. Every rule waits for [data-animate] and
 * stops for prefers-reduced-motion or data-orbit-motion="off" on any parent.
 * Durations divide by --illo-speed; play state reads --illo-play. data-state is
 * "idle" (still, at rest), "playing" or "paused" (frozen where it is).
 */
export const ILLUSTRATION_MOTION_CSS = `
[data-animate] [data-part="subject"],[data-animate] [data-part],[data-animate] [data-motion]{transform-box:fill-box;transform-origin:center}
[data-animate] *{animation-play-state:var(--illo-play,running);animation-timing-function:cubic-bezier(.45,0,.55,1);animation-iteration-count:var(--illo-count,infinite);animation-fill-mode:both}
[data-animate] [data-part="subject"]{animation-name:illo-float;animation-duration:calc(4.8s / var(--illo-speed,1))}
[data-animate] [data-part="shadow"]{animation-name:illo-shadow;animation-duration:calc(4.8s / var(--illo-speed,1))}
[data-animate] [data-part~="halo"]{animation-name:illo-breathe;animation-duration:calc(6s / var(--illo-speed,1))}
[data-animate] [data-part="orbit"]{animation-name:illo-orbit;animation-duration:calc(3s / var(--illo-speed,1));animation-timing-function:linear}
[data-animate] [data-part="planet"]{animation-name:illo-planet;animation-duration:calc(6s / var(--illo-speed,1))}
[data-animate] [data-part="moon"]{animation-name:illo-planet;animation-duration:calc(7s / var(--illo-speed,1));animation-direction:reverse}
[data-animate] [data-part="sparkle"],[data-animate] [data-motion="twinkle"]{animation-name:illo-twinkle;animation-duration:calc(2.4s / var(--illo-speed,1))}
[data-animate] [data-motion="spin"]{animation-name:illo-spin;animation-duration:calc(6s / var(--illo-speed,1));animation-timing-function:linear}
[data-animate] [data-motion="swing"]{transform-origin:50% 0;animation-name:illo-swing;animation-duration:calc(2.4s / var(--illo-speed,1))}
[data-animate] [data-motion="wiggle"]{animation-name:illo-wiggle;animation-duration:calc(2.4s / var(--illo-speed,1))}
[data-animate] [data-motion="bob"]{animation-name:illo-bob;animation-duration:calc(3s / var(--illo-speed,1))}
[data-animate] [data-motion="pulse"]{animation-name:illo-pulse;animation-duration:calc(2.4s / var(--illo-speed,1))}
[data-animate] [data-motion="blink"]{animation-name:illo-blink;animation-duration:calc(1.2s / var(--illo-speed,1))}
[data-animate] [data-motion="pop"]{animation-name:illo-pop;animation-duration:calc(3.6s / var(--illo-speed,1))}
[data-animate] [data-motion="draw"] path{stroke-dasharray:1;animation-name:illo-draw;animation-duration:calc(3.6s / var(--illo-speed,1))}
[data-animate] [data-motion="sweep"]{animation-name:illo-sweep;animation-duration:calc(4s / var(--illo-speed,1));animation-timing-function:linear}
[data-animate] [data-motion="rise"]{animation-name:illo-rise;animation-duration:calc(3s / var(--illo-speed,1));animation-timing-function:ease-out}
[data-animate] [style*="--illo-delay"]{animation-delay:calc(var(--illo-delay) * -.25 * 2.4s / var(--illo-speed,1))}
[data-animate] :is([data-motion="blink"],[data-motion="pop"])[style*="--illo-delay"]{animation-delay:calc(var(--illo-delay) * .2s / var(--illo-speed,1))}
[data-animate][data-loop="false"]{--illo-count:1}
[data-animate][data-loop="false"] [data-part="subject"]{animation-name:illo-enter;animation-duration:calc(.9s / var(--illo-speed,1));animation-timing-function:cubic-bezier(.22,1,.36,1)}
[data-animate][data-loop="false"] [data-part="backdrop"] *{animation:none}
[data-animate][data-state="idle"] *{animation:none}
@media (prefers-reduced-motion:reduce){[data-animate] *{animation:none!important}}
[data-orbit-motion="off"] [data-animate] *,[data-orbit-motion="off"][data-animate] *{animation:none!important}
@keyframes illo-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes illo-shadow{0%,100%{transform:scaleX(1);opacity:1}50%{transform:scaleX(.86);opacity:.7}}
@keyframes illo-breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}
@keyframes illo-orbit{to{stroke-dashoffset:-14}}
@keyframes illo-planet{0%,100%{transform:translate(0,0)}25%{transform:translate(-3px,3px)}50%{transform:translate(0,5px)}75%{transform:translate(3px,2px)}}
@keyframes illo-twinkle{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.55);opacity:.45}}
@keyframes illo-spin{to{transform:rotate(360deg)}}
@keyframes illo-swing{0%,100%{transform:rotate(0)}15%{transform:rotate(12deg)}35%{transform:rotate(-9deg)}55%{transform:rotate(5deg)}75%{transform:rotate(-2deg)}}
@keyframes illo-wiggle{0%,100%{transform:rotate(0)}25%{transform:rotate(-7deg)}75%{transform:rotate(7deg)}}
@keyframes illo-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes illo-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}
@keyframes illo-blink{0%,100%{opacity:1}50%{opacity:.25}}
@keyframes illo-pop{0%{transform:scale(0);opacity:0}18%{transform:scale(1.12);opacity:1}28%,100%{transform:scale(1);opacity:1}}
@keyframes illo-draw{0%{stroke-dashoffset:1}35%,100%{stroke-dashoffset:0}}
@keyframes illo-sweep{0%{transform:translate(0,0)}25%{transform:translate(-6px,-4px)}50%{transform:translate(-10px,2px)}75%{transform:translate(-4px,5px)}100%{transform:translate(0,0)}}
@keyframes illo-rise{0%{transform:translateY(4px);opacity:0}30%{opacity:1}100%{transform:translateY(-10px);opacity:0}}
@keyframes illo-enter{0%{transform:translateY(8px) scale(.96);opacity:0}100%{transform:none;opacity:1}}
`;
