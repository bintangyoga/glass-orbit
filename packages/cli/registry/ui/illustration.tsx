"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Backdrop, Gear, glass, ILLUSTRATION_MOTION_CSS, lineProps, MiniBackdrop, ml, Move, P, round, star, type Draw } from "./illustration-parts";
import { scenes } from "./illustration-scenes";

/**
 * glass-orbit Illustration
 *
 * Small spot illustrations for empty states, dialogs, onboarding and status
 * moments. Each one is a plain inline SVG drawn with your theme, so it reads in
 * light and dark mode and follows your brand colour:
 *
 * <Illustration name="no-results" className="w-48" />
 * <Illustration name="success" accent="green" title="Payment received" />
 * <Illustration name="celebrate" accent="#e11d48" accent2="#f97316" />
 * <Illustration name="empty-cart" variant="mini-spot" className="size-12" />
 *
 * The accent is a gradient from `accent` to `accent2`. Leave both out to use the
 * theme (--orbit-primary to --orbit-gradient-highlight), pick a preset
 * ("blue", "green", "red", "orange", "grey", or the gradients "ocean", "sunset",
 * "emerald", "aurora"), or pass any CSS colour. A single colour gets a lighter
 * tint of itself as its second stop. To recolour every illustration at once, set
 * --orbit-illustration-accent (and -accent-2) on any parent.
 *
 * Each illustration also comes as a mini spot (variant="mini-spot"): square, with one idea
 * and few parts, so it still reads in a list row, a toast or a small card.
 * illustrations lists every drawing with a label and search keywords, and
 * searchIllustrations() finds them by any word.
 *
 * Each one also has 5 more scenes: the same subject in another moment, such as a
 * folder with files or a locked folder. Pass scene={1} to scene={5};
 * illustrationScenes lists their labels. The scenes live in
 * illustration-scenes.tsx and the shared paints in illustration-parts.tsx.
 *
 * Neutral parts use --orbit-background and --orbit-foreground. In dark mode set
 * --orbit-illustration-surface, -muted, -line and -ink (the dark theme does) so
 * panels and outlines stand out from the page. Without `title` the picture is decorative (aria-hidden); with it,
 * screen readers announce the title.
 *
 * illustrationToSvg() turns a rendered illustration into a standalone SVG file
 * with real colours (no CSS variables), for copying or downloading.
 *
 * @see https://orbit.bintangyoga.dev/docs/illustrations
 */

/* ── Colours ─────────────────────────────────────────────────────────── */

export const illustrationAccents = {
  blue: ["#0090fe"],
  green: ["#16a34a"],
  red: ["#e11d48"],
  orange: ["#ea580c"],
  grey: ["#64748b"],
  ocean: ["#0090fe", "#7c3aed"],
  sunset: ["#e11d48", "#f59e0b"],
  emerald: ["#059669", "#06b6d4"],
  aurora: ["#7c3aed", "#ec4899"],
} as const satisfies Record<string, readonly string[]>;

export type IllustrationAccent = keyof typeof illustrationAccents;

function accentVars(accent?: string, accent2?: string): Record<string, string> {
  const preset = accent && accent in illustrationAccents
    ? (illustrationAccents[accent as IllustrationAccent] as readonly string[])
    : undefined;
  const a = preset ? preset[0] : accent;
  const b = accent2 ?? (preset ? preset[1] : undefined) ?? (a ? `color-mix(in oklab, ${a} 68%, white)` : undefined);
  const vars: Record<string, string> = {};
  if (a) vars["--illo-a"] = a;
  if (b) vars["--illo-b"] = b;
  return vars;
}

/* ── The drawings (viewBox 0 0 240 180) ─────────────────────────────── */

const drawings = {
  folder: (g) => (
    <>
      <Backdrop ground={146} fill={g} />
      <path d="M70 52h34l8 10h58a6 6 0 0 1 6 6v64a6 6 0 0 1-6 6H70a6 6 0 0 1-6-6V58a6 6 0 0 1 6-6Z" fill={g} />
      <Move motion="bob" part="paper">
        <rect x="82" y="58" width="76" height="52" rx="5" fill={P.surface} {...lineProps} />
        <rect x="92" y="68" width="40" height="5" rx="2.5" fill={P.muted} />
        <rect x="92" y="78" width="54" height="5" rx="2.5" fill={P.muted} />
      </Move>
      <path d="M62 82h116a6 6 0 0 1 6 6.8l-5.4 43a6 6 0 0 1-6 5.2H67.4a6 6 0 0 1-6-5.2l-5.4-43A6 6 0 0 1 62 82Z" {...glass} {...lineProps} />
      <rect x="104" y="100" width="32" height="6" rx="3" fill={P.b} />
    </>
  ),
  "no-results": (g) => (
    <>
      <Backdrop ground={152} fill={g} />
      <rect x="58" y="40" width="96" height="100" rx="12" {...glass} {...lineProps} />
      <rect x="72" y="58" width="44" height="6" rx="3" fill={P.muted} />
      <rect x="72" y="72" width="62" height="6" rx="3" fill={P.muted} />
      <rect x="72" y="86" width="36" height="6" rx="3" fill={P.muted} />
      <Move motion="sweep" part="lens">
        <path d="M168 120l18 18" stroke={g} strokeWidth="11" {...round} />
        <circle cx="150" cy="102" r="25" fill={P.surface} fillOpacity="0.72" stroke={g} strokeWidth="8" />
        <path d="M143 95l14 14M157 95l-14 14" stroke={P.ink} strokeWidth="4" {...round} />
      </Move>
    </>
  ),
  "no-messages": (g) => (
    <>
      <Backdrop ground={150} fill={g} />
      <Move motion="bob" part="reply">
        <path d="M126 46h48a14 14 0 0 1 14 14v20a14 14 0 0 1-14 14h-2v10l-12-10h-34a14 14 0 0 1-14-14V60a14 14 0 0 1 14-14Z" fill={g} />
        {[136, 150, 164].map((x, i) => (
          <Move key={x} motion="blink" part="dot" delay={i}>
            <circle cx={x} cy="70" r="4" fill={P.on} />
          </Move>
        ))}
      </Move>
      <path d="M70 78h56a14 14 0 0 1 14 14v24a14 14 0 0 1-14 14H82l-14 10v-10.5A14 14 0 0 1 56 116V92a14 14 0 0 1 14-14Z" {...glass} {...lineProps} />
      <rect x="70" y="96" width="50" height="6" rx="3" fill={P.muted} />
      <rect x="70" y="110" width="32" height="6" rx="3" fill={P.muted} />
    </>
  ),
  empty: (g) => (
    <>
      <Backdrop ground={148} fill={g} />
      <path d="M68 92 80 72h80l12 20Z" fill={P.muted} {...lineProps} {...round} />
      <Move motion="wiggle" part="flap">
        <path d="M68 92 80 72 58 63 46 83Z" fill={P.surface} {...lineProps} {...round} />
      </Move>
      <Move motion="wiggle" part="flap" delay={2}>
        <path d="M172 92 160 72l22-9 12 20Z" fill={P.surface} {...lineProps} {...round} />
      </Move>
      <path d="M68 92h104v44a6 6 0 0 1-6 6H74a6 6 0 0 1-6-6Z" fill={g} />
      <rect x="80" y="104" width="30" height="6" rx="3" fill={P.on} fillOpacity="0.6" />
      <rect x="80" y="116" width="18" height="6" rx="3" fill={P.on} fillOpacity="0.35" />
    </>
  ),
  "no-events": (g) => (
    <>
      <Backdrop ground={150} fill={g} />
      <rect x="64" y="44" width="112" height="98" rx="12" {...glass} {...lineProps} />
      <path d="M76 44h88a12 12 0 0 1 12 12v10H64V56a12 12 0 0 1 12-12Z" fill={g} />
      <rect x="88" y="36" width="6" height="16" rx="3" fill={P.ink} />
      <rect x="146" y="36" width="6" height="16" rx="3" fill={P.ink} />
      {[0, 1, 2].map((r) =>
        [0, 1, 2, 3, 4].map((c) =>
          r === 1 && c === 2 ? null : (
            <rect key={`${r}${c}`} x={78 + c * 18} y={78 + r * 18} width="12" height="10" rx="3" fill={P.muted} />
          ),
        ),
      )}
      <Move motion="blink" part="slot">
        <rect x="114" y="96" width="12" height="10" rx="3" fill="none" stroke={P.a} strokeWidth="1.5" strokeDasharray="2 2" />
      </Move>
      <Move motion="pulse" part="clock">
        <circle cx="172" cy="128" r="16" fill={g} />
        <path d="M172 120v8l5 4" stroke={P.on} strokeWidth="3" fill="none" {...round} />
      </Move>
    </>
  ),
  "not-found": (g) => (
    <>
      <Backdrop ground={146} fill={g} />
      <path d="M80 62 58 100h34M84 78v40" stroke={P.ink} strokeWidth="11" fill="none" {...round} />
      <path d="M168 62l-22 38h34M172 78v40" stroke={P.ink} strokeWidth="11" fill="none" {...round} />
      <circle cx="120" cy="90" r="24" fill={g} />
      <Move motion="wiggle" part="ring">
        <ellipse cx="120" cy="90" rx="38" ry="10" transform="rotate(-20 120 90)" fill="none" stroke={P.a} strokeWidth="2.5" />
      </Move>
      <circle cx="112" cy="82" r="5" fill={P.on} fillOpacity="0.5" />
    </>
  ),
  "no-connection": (g) => (
    <>
      <Backdrop ground={146} fill={g} />
      <path d="M86 122a22 22 0 0 1 2-44 30 30 0 0 1 56-6 24 24 0 0 1 10 50Z" {...glass} {...lineProps} />
      <Move motion="blink" part="signal">
        <path d="M103 99a24 24 0 0 1 34 0M110 106a13 13 0 0 1 20 0" stroke={P.ink} strokeWidth="4" fill="none" {...round} />
        <circle cx="120" cy="113" r="3.5" fill={P.ink} />
      </Move>
      <path d="M80 58l84 78" stroke={P.surface} strokeWidth="15" {...round} />
      <path d="M80 58l84 78" stroke={g} strokeWidth="8" {...round} />
    </>
  ),
  upload: (g) => (
    <>
      <Backdrop ground={146} fill={g} />
      <rect x="50" y="88" width="32" height="40" rx="6" fill={P.surface} {...lineProps} />
      <rect x="57" y="98" width="18" height="4" rx="2" fill={P.muted} />
      <rect x="57" y="107" width="12" height="4" rx="2" fill={P.muted} />
      <path d="M92 124a22 22 0 0 1 2-44 30 30 0 0 1 56-6 24 24 0 0 1 10 50Z" fill={g} />
      <Move motion="bob" part="arrow">
        <path d="M126 114V86M114 98l12-12 12 12" stroke={P.on} strokeWidth="7" fill="none" {...round} />
      </Move>
    </>
  ),
  trash: (g) => (
    <>
      <Backdrop ground={150} fill={g} />
      <path d="M84 74h72l-6 62a8 8 0 0 1-8 7h-44a8 8 0 0 1-8-7Z" {...glass} {...lineProps} />
      <path d="M104 88l2 40M120 88v40M136 88l-2 40" stroke={P.muted} strokeWidth="5" {...round} />
      <Move motion="wiggle" part="lid">
        <g transform="rotate(-10 120 64)">
          <rect x="108" y="48" width="24" height="12" rx="5" fill="none" stroke={P.a} strokeWidth="4" />
          <rect x="76" y="58" width="88" height="11" rx="5.5" fill={g} />
        </g>
      </Move>
    </>
  ),
  "get-started": (g) => (
    <>
      <Backdrop ground={152} groundRx={30} fill={g} />
      <Move motion="bob" part="rocket">
        <Move motion="pulse" part="flame">
          <path d="M108 102h24c0 14-6 24-12 32-6-8-12-18-12-32Z" fill={P.b} />
        </Move>
        <path d="M98 84 84 104v12l18-8Z" fill={g} />
        <path d="M142 84l14 20v12l-18-8Z" fill={g} />
        <path d="M120 34c18 14 26 38 22 66H98c-4-28 4-52 22-66Z" fill={P.surface} {...lineProps} />
        <circle cx="120" cy="68" r="10" fill={g} stroke={P.surface} strokeWidth="3" />
      </Move>
      <Move motion="blink" part="lines">
        <path d="M70 70h14M64 86h12M160 60h12" stroke={P.ring} strokeWidth="3" {...round} />
      </Move>
    </>
  ),
  "no-data": (g) => (
    <>
      <Backdrop ground={150} fill={g} />
      <rect x="56" y="48" width="128" height="94" rx="12" {...glass} {...lineProps} />
      <path d="M72 126h96" stroke={P.line} strokeWidth="2" {...round} />
      {[
        [80, 98],
        [104, 82],
        [128, 106],
        [150, 72],
      ].map(([x, y], i) => (
        <Move key={x} motion="blink" part="bar" delay={i}>
          <rect x={x} y={y} width="14" height={126 - y - 6} rx="4" fill="none" stroke={P.ink} strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="3 3" />
        </Move>
      ))}
      <Move motion="pulse" part="badge">
        <circle cx="178" cy="54" r="14" fill={g} />
        <path d="M172 54h12" stroke={P.on} strokeWidth="3.5" {...round} />
      </Move>
    </>
  ),
  locked: (g) => (
    <>
      <Backdrop ground={148} fill={g} />
      <Move motion="bob" part="shackle">
        <path d="M98 84V68a22 22 0 0 1 44 0v16" stroke={P.ink} strokeWidth="9" fill="none" {...round} />
      </Move>
      <rect x="84" y="80" width="72" height="58" rx="14" fill={g} />
      <rect x="92" y="86" width="56" height="7" rx="3.5" fill={P.on} fillOpacity="0.28" />
      <circle cx="120" cy="105" r="7" fill={P.on} />
      <rect x="117" y="107" width="6" height="16" rx="3" fill={P.on} />
    </>
  ),
  success: (g) => (
    <>
      <Backdrop ground={150} fill={g} />
      <Move motion="pulse" part="ring">
        <circle cx="120" cy="88" r="52" fill="none" stroke={P.ring} strokeWidth="2" />
      </Move>
      <circle cx="120" cy="88" r="40" fill={g} />
      <Move motion="draw" part="check">
        <path d="M102 89l13 13 25-26" pathLength="1" stroke={P.on} strokeWidth="9" fill="none" {...round} />
      </Move>
      <Move motion="twinkle" part="confetti">
        <rect x="168" y="44" width="8" height="8" rx="2" transform="rotate(20 172 48)" fill={P.b} />
      </Move>
      <Move motion="twinkle" part="confetti" delay={2}>
        <circle cx="70" cy="52" r="4" fill={P.a} />
      </Move>
    </>
  ),
  warning: (g) => (
    <>
      <Backdrop ground={148} fill={g} />
      <Move motion="pulse" part="sign">
        <path d="M120 44 166 126H74Z" fill={g} stroke={g} strokeWidth="14" strokeLinejoin="round" />
        <rect x="115.5" y="72" width="9" height="32" rx="4.5" fill={P.on} />
        <circle cx="120" cy="115" r="5.5" fill={P.on} />
      </Move>
    </>
  ),
  celebrate: (g) => (
    <>
      <Backdrop ground={148} groundRx={40} fill={g} />
      <Move motion="wiggle" part="popper">
        <path d="M78 138 104 74l40 40Z" fill={g} stroke={g} strokeWidth="6" strokeLinejoin="round" />
        <ellipse cx="124" cy="94" rx="29" ry="9" transform="rotate(45 124 94)" fill={P.b} />
        <path d="M95 96l20 20M88 114l12 12" stroke={P.on} strokeOpacity="0.5" strokeWidth="4" {...round} />
      </Move>
      <Move motion="draw" part="streamers">
        <path d="M126 70c8-10 18-6 22-18M150 96c10-4 16 6 28 0" pathLength="1" stroke={P.b} strokeWidth="4" fill="none" {...round} />
        <path d="M114 58c-2-8 4-14 0-22" pathLength="1" stroke={P.ink} strokeWidth="3" fill="none" {...round} />
      </Move>
      <Move motion="pop" part="confetti">
        <circle cx="164" cy="60" r="5" fill={P.a} />
      </Move>
      <Move motion="pop" part="confetti" delay={1}>
        <rect x="136" y="38" width="9" height="9" rx="2" transform="rotate(25 140 42)" fill={P.b} />
      </Move>
      <Move motion="pop" part="confetti" delay={2}>
        <circle cx="178" cy="112" r="3.5" fill={P.ink} />
      </Move>
      <Move motion="pop" part="confetti" delay={3}>
        <rect x="160" y="76" width="7" height="7" rx="1.5" transform="rotate(-20 163 80)" fill={P.a} />
      </Move>
    </>
  ),
  "no-notifications": (g) => (
    <>
      <Backdrop ground={146} fill={g} />
      <Move motion="swing" part="bell">
        <circle cx="120" cy="42" r="6" fill={g} />
        <path d="M120 46c-20 0-32 16-32 34v20l-10 14h84l-10-14V80c0-18-12-34-32-34Z" {...glass} {...lineProps} strokeLinejoin="round" />
        <circle cx="120" cy="124" r="8" fill={g} />
      </Move>
      <Move motion="rise" part="zzz">
        <path d="M146 52h11l-11 13h11M164 38h7l-7 8h7" stroke={P.a} strokeWidth="3" fill="none" {...round} />
      </Move>
    </>
  ),
  "no-users": (g) => (
    <>
      <Backdrop ground={148} fill={g} />
      <circle cx="148" cy="66" r="16" {...glass} {...lineProps} />
      <path d="M118 134c0-20 13-34 30-34s30 14 30 34Z" {...glass} {...lineProps} />
      <circle cx="104" cy="72" r="19" fill={g} />
      <path d="M68 142c0-24 16-40 36-40s36 16 36 40Z" fill={g} />
      <Move motion="pulse" part="badge">
        <circle cx="172" cy="120" r="15" fill={P.surface} stroke={P.a} strokeWidth="3" />
        <path d="M172 112v16M164 120h16" stroke={P.a} strokeWidth="3.5" {...round} />
      </Move>
    </>
  ),
  "no-documents": (g) => (
    <>
      <Backdrop ground={150} fill={g} />
      <Move motion="wiggle" part="sheet">
        <rect x="98" y="40" width="70" height="92" rx="9" transform="rotate(9 133 86)" fill={P.muted} {...lineProps} />
      </Move>
      <path d="M80 44h46l22 22v70a7 7 0 0 1-7 7H80a7 7 0 0 1-7-7V51a7 7 0 0 1 7-7Z" {...glass} {...lineProps} />
      <path d="M126 44v15a7 7 0 0 0 7 7h15" fill={P.muted} {...lineProps} {...round} />
      <rect x="86" y="60" width="26" height="9" rx="4.5" fill={g} />
      <rect x="86" y="82" width="46" height="6" rx="3" fill={P.muted} />
      <rect x="86" y="96" width="52" height="6" rx="3" fill={P.muted} />
      <rect x="86" y="110" width="32" height="6" rx="3" fill={P.muted} />
    </>
  ),
  "empty-cart": (g) => (
    <>
      <Backdrop ground={150} fill={g} />
      <Move motion="bob" part="ghost">
        <rect x="108" y="40" width="30" height="24" rx="6" stroke={P.a} strokeWidth="2.5" strokeDasharray="4 4" />
      </Move>
      <path d="M84 72h84l-12 44H94Z" fill={g} fillOpacity="0.9" />
      <path d="M100 84v20M120 84v20M140 84v20" stroke={P.on} strokeOpacity="0.45" strokeWidth="4" {...round} />
      <path d="M54 58h16l16 62h68" stroke={P.ink} strokeWidth="6" {...round} />
      <circle cx="96" cy="134" r="8" fill={P.surface} stroke={P.ink} strokeWidth="5" />
      <circle cx="146" cy="134" r="8" fill={P.surface} stroke={P.ink} strokeWidth="5" />
    </>
  ),
  "no-payments": (g) => (
    <>
      <Backdrop ground={150} fill={g} />
      <Move motion="bob" part="card">
        <g transform="rotate(-12 124 72)">
          <rect x="80" y="42" width="94" height="60" rx="10" fill={g} />
          <rect x="80" y="56" width="94" height="11" fill={P.ink} fillOpacity="0.4" />
          <rect x="90" y="80" width="28" height="6" rx="3" fill={P.on} fillOpacity="0.6" />
        </g>
      </Move>
      <rect x="62" y="80" width="116" height="62" rx="12" {...glass} {...lineProps} />
      <path d="M148 98h30v26h-30a13 13 0 0 1 0-26Z" fill={P.muted} {...lineProps} />
      <circle cx="150" cy="111" r="5" fill={g} />
      <rect x="76" y="96" width="42" height="6" rx="3" fill={P.muted} />
    </>
  ),
  "no-tasks": (g) => (
    <>
      <Backdrop ground={152} fill={g} />
      <rect x="74" y="44" width="92" height="102" rx="12" {...glass} {...lineProps} />
      <rect x="100" y="36" width="40" height="16" rx="7" fill={g} />
      <rect x="88" y="66" width="15" height="15" rx="4.5" fill={g} />
      <Move motion="draw" part="check">
        <path d="M91.5 73.5l3 3 5.5-6" pathLength="1" stroke={P.on} strokeWidth="2.5" {...round} />
      </Move>
      <rect x="88" y="90" width="15" height="15" rx="4.5" stroke={P.ink} strokeOpacity="0.6" strokeWidth="2" />
      <rect x="88" y="114" width="15" height="15" rx="4.5" stroke={P.ink} strokeOpacity="0.6" strokeWidth="2" />
      <rect x="112" y="71" width="40" height="6" rx="3" fill={P.muted} />
      <rect x="112" y="95" width="28" height="6" rx="3" fill={P.muted} />
      <rect x="112" y="119" width="36" height="6" rx="3" fill={P.muted} />
    </>
  ),
  "no-images": (g) => (
    <>
      <Backdrop ground={150} fill={g} />
      <rect x="90" y="40" width="92" height="72" rx="10" transform="rotate(10 136 76)" fill={P.muted} {...lineProps} />
      <rect x="58" y="54" width="108" height="84" rx="12" {...glass} {...lineProps} />
      <path d="M68 128l28-32 18 20 12-12 30 24Z" fill={g} strokeLinejoin="round" />
      <Move motion="pulse" part="sun">
        <circle cx="138" cy="78" r="9" fill={P.b} />
      </Move>
    </>
  ),
  maintenance: (g) => (
    <>
      <Backdrop ground={148} fill={g} />
      <Move motion="spin" part="gear">
        <Gear x={102} y={94} r={30} fill={g} hole={P.surface} />
      </Move>
      <Move motion="wiggle" part="wrench">
      <g transform="rotate(38 146 96)">
        <path d="M140 52.2A17 17 0 1 0 152 52.2V62h-12Z" fill={P.ink} stroke={P.surface} strokeWidth="3" strokeLinejoin="round" />
        <rect x="140.5" y="80" width="11" height="60" rx="5.5" fill={P.ink} stroke={P.surface} strokeWidth="3" />
      </g>
      </Move>
    </>
  ),
  "server-error": (g) => (
    <>
      <Backdrop ground={150} fill={g} />
      <rect x="70" y="48" width="100" height="38" rx="10" {...glass} {...lineProps} />
      <rect x="70" y="94" width="100" height="38" rx="10" {...glass} {...lineProps} />
      <Move motion="blink" part="light">
        <circle cx="87" cy="67" r="5" fill={P.b} />
      </Move>
      <circle cx="87" cy="113" r="5" fill={P.ink} fillOpacity="0.5" />
      <rect x="101" y="64" width="44" height="6" rx="3" fill={P.muted} />
      <rect x="101" y="110" width="30" height="6" rx="3" fill={P.muted} />
      <Move motion="pulse" part="badge">
        <circle cx="168" cy="128" r="19" fill={g} stroke={P.surface} strokeWidth="3" />
        <path d="M168 118v11" stroke={P.on} strokeWidth="4.5" {...round} />
        <circle cx="168" cy="137.5" r="2.8" fill={P.on} />
      </Move>
    </>
  ),
  "no-favorites": (g) => (
    <>
      <Backdrop ground={148} fill={g} />
      <path d={star(114, 92, 46, 20)} {...glass} {...lineProps} strokeLinejoin="round" />
      <path d={star(114, 92, 22, 10)} fill={P.muted} />
      <Move motion="pulse" part="heart">
        <path d="M166 76c-11-7-16-12-16-18a8 8 0 0 1 16-2 8 8 0 0 1 16 2c0 6-5 11-16 18Z" fill={g} />
      </Move>
    </>
  ),
  "inbox-zero": (g) => (
    <>
      <Backdrop ground={150} fill={g} />
      <path d="M66 100l18-46h72l18 46v32a8 8 0 0 1-8 8H74a8 8 0 0 1-8-8Z" {...glass} {...lineProps} strokeLinejoin="round" />
      <Move motion="bob" part="lines">
        <path d="M98 72h44M104 86h32" stroke={P.muted} strokeWidth="6" {...round} />
      </Move>
      <path d="M66 100h30l6 13h36l6-13h30v32a8 8 0 0 1-8 8H74a8 8 0 0 1-8-8Z" fill={g} />
    </>
  ),
  "email-sent": (g) => (
    <>
      <Backdrop ground={148} groundRx={34} fill={g} />
      <Move motion="blink" part="trail">
        <path d="M44 132c16 8 34 4 46-8" stroke={P.ring} strokeWidth="2.5" strokeDasharray="2 6" {...round} />
      </Move>
      <Move motion="sweep" part="plane">
        <path d="M58 92 180 44 118 106Z" {...glass} {...lineProps} strokeLinejoin="round" />
        <path d="M118 106 180 44l-32 90Z" fill={g} />
        <path d="M118 106l-6 26 18-15Z" fill={P.b} />
      </Move>
    </>
  ),
  "no-location": (g) => (
    <>
      <Backdrop ground={0} fill={g} />
      <path d="M56 120l34-10 32 10 32-10 30 8v26l-30-8-32 10-32-10-34 10Z" {...glass} {...lineProps} strokeLinejoin="round" />
      <path d="M90 110v26M122 120v26M154 110v26" stroke={P.line} strokeWidth="2" />
      <Move motion="pulse" part="spot">
        <ellipse cx="120" cy="120" rx="16" ry="5" stroke={P.a} strokeWidth="2" strokeDasharray="3 3" />
      </Move>
      <Move motion="bob" part="pin">
        <path d="M120 34a27 27 0 0 1 27 27c0 22-27 49-27 49s-27-27-27-49a27 27 0 0 1 27-27Z" fill={g} />
        <circle cx="120" cy="61" r="10" fill={P.surface} />
      </Move>
    </>
  ),
  secure: (g) => (
    <>
      <Backdrop ground={150} groundRx={40} fill={g} />
      <path d="M120 36l42 15v31c0 29-19 48-42 58-23-10-42-29-42-58V51Z" fill={g} />
      <path d="M120 48l30 11v23c0 21-12 36-30 45Z" fill={P.on} fillOpacity="0.18" />
      <Move motion="draw" part="check">
        <path d="M103 89l12 12 22-24" pathLength="1" stroke={P.on} strokeWidth="8" {...round} />
      </Move>
    </>
  ),
  expired: (g) => (
    <>
      <Backdrop ground={152} groundRx={42} fill={g} />
      <Move motion="wiggle" part="hourglass">
        <path d="M92 46h56c0 24-20 30-20 44s20 20 20 44H92c0-24 20-30 20-44s-20-20-20-44Z" {...glass} {...lineProps} />
        <path d="M104 62h32c-3 9-11 13-16 19-5-6-13-10-16-19Z" fill={g} />
        <path d="M100 132c3-14 13-19 20-19s17 5 20 19Z" fill={g} />
        <Move motion="blink" part="sand">
          <path d="M120 92v16" stroke={P.a} strokeWidth="2.5" strokeDasharray="2 4" {...round} />
        </Move>
        <rect x="82" y="36" width="76" height="11" rx="5.5" fill={P.ink} />
        <rect x="82" y="133" width="76" height="11" rx="5.5" fill={P.ink} />
      </Move>
    </>
  ),
  error: (g) => (
    <>
      <Backdrop ground={150} fill={g} />
      <circle cx="120" cy="88" r="52" stroke={P.ring} strokeWidth="2" />
      <circle cx="120" cy="88" r="40" fill={g} />
      <Move motion="wiggle" part="mark">
        <path d="M106 74l28 28M134 74l-28 28" stroke={P.on} strokeWidth="9" {...round} />
      </Move>
      <Move motion="twinkle" part="confetti">
        <rect x="166" y="46" width="8" height="8" rx="2" transform="rotate(20 170 50)" fill={P.b} />
      </Move>
    </>
  ),
  "no-integrations": (g) => (
    <>
      <Backdrop ground={148} fill={g} />
      <Move motion="bob" part="piece">
        <path d="M62 62h46v16a9 9 0 1 1 0 18v16H62Z" transform="rotate(-8 85 87)" fill={g} strokeLinejoin="round" />
      </Move>
      <Move motion="bob" part="piece" delay={2}>
        <path d="M134 70h46v50h-46v-16a9 9 0 1 0 0-18Z" transform="rotate(10 157 95)" {...glass} {...lineProps} strokeLinejoin="round" />
      </Move>
      <Move motion="blink" part="link">
        <path d="M112 96c4-10 12-10 18-4" stroke={P.ring} strokeWidth="2.5" strokeDasharray="2 5" {...round} />
      </Move>
    </>
  ),
} satisfies Record<string, Draw>;

export type IllustrationName = keyof typeof drawings;

/* ── Mini spots (viewBox 0 0 96 96) ─────────────────────────────────── */
/* One idea each, big shapes and few parts, so they still read at 32 to 64px. */

const minis: Record<IllustrationName, Draw> = {
  folder: (g) => (
    <>
      <path d="M22 28h18l5 6h29a4 4 0 0 1 4 4v8H18V32a4 4 0 0 1 4-4Z" fill={g} />
      <path d="M18 42h60a4 4 0 0 1 4 4.5l-3 22a4 4 0 0 1-4 3.5H21a4 4 0 0 1-4-3.5l-3-22A4 4 0 0 1 18 42Z" {...glass} {...ml} />
      <Move motion="pulse" part="label">
        <rect x="38" y="54" width="20" height="7" rx="3.5" fill={P.b} />
      </Move>
    </>
  ),
  "no-results": (g) => (
    <>
      <Move motion="sweep" part="lens">
        <path d="M57 57l14 14" stroke={g} strokeWidth="10" {...round} />
        <circle cx="42" cy="42" r="20" fill={P.surface} fillOpacity="0.8" stroke={g} strokeWidth="7" />
        <path d="M35 35l14 14M49 35 35 49" stroke={P.ink} strokeWidth="4.5" {...round} />
      </Move>
    </>
  ),
  "no-messages": (g) => (
    <>
      <path d="M26 24h44a10 10 0 0 1 10 10v20a10 10 0 0 1-10 10H46l-14 11V64h-6a10 10 0 0 1-10-10V34a10 10 0 0 1 10-10Z" fill={g} />
      {[36, 48, 60].map((x, i) => (
        <Move key={x} motion="blink" part="dot" delay={i}>
          <circle cx={x} cy="44" r="4.5" fill={P.on} />
        </Move>
      ))}
    </>
  ),
  empty: (g) => (
    <>
      <path d="M22 46 30 34h36l8 12Z" fill={P.muted} {...ml} {...round} />
      <Move motion="wiggle" part="flap">
        <path d="M22 46 30 34 16 28 9 40Z" fill={P.surface} {...ml} {...round} />
      </Move>
      <Move motion="wiggle" part="flap" delay={2}>
        <path d="M74 46 66 34l14-6 7 12Z" fill={P.surface} {...ml} {...round} />
      </Move>
      <path d="M22 46h52v26a5 5 0 0 1-5 5H27a5 5 0 0 1-5-5Z" fill={g} />
    </>
  ),
  "no-events": (g) => (
    <>
      <rect x="18" y="24" width="60" height="54" rx="10" {...glass} {...ml} />
      <path d="M28 24h40a10 10 0 0 1 10 10v7H18v-7a10 10 0 0 1 10-10Z" fill={g} />
      <rect x="30" y="17" width="6" height="13" rx="3" fill={P.ink} />
      <rect x="60" y="17" width="6" height="13" rx="3" fill={P.ink} />
      <Move motion="blink" part="slot">
        <rect x="39" y="50" width="18" height="16" rx="4.5" stroke={P.a} strokeWidth="2.5" strokeDasharray="3.5 3.5" />
      </Move>
    </>
  ),
  "not-found": (g) => (
    <>
      <circle cx="48" cy="48" r="22" fill={g} />
      <Move motion="wiggle" part="ring">
        <ellipse cx="48" cy="48" rx="36" ry="9" transform="rotate(-20 48 48)" stroke={P.a} strokeWidth="3" />
      </Move>
      <path d="M42 42a6.5 6.5 0 1 1 9.5 5.8c-2 1-3.5 2.6-3.5 5" stroke={P.on} strokeWidth="4.5" {...round} />
      <circle cx="48" cy="61" r="2.8" fill={P.on} />
    </>
  ),
  "no-connection": (g) => (
    <>
      <path d="M30 70a14 14 0 0 1 1-28 19 19 0 0 1 35-4 15 15 0 0 1 5 32Z" {...glass} {...ml} />
      <Move motion="blink" part="slash">
        <path d="M24 24l48 48" stroke={P.surface} strokeWidth="12" {...round} />
        <path d="M24 24l48 48" stroke={g} strokeWidth="7" {...round} />
      </Move>
    </>
  ),
  upload: (g) => (
    <>
      <path d="M30 72a14 14 0 0 1 1-28 19 19 0 0 1 35-4 15 15 0 0 1 5 32Z" fill={g} />
      <Move motion="bob" part="arrow">
        <path d="M49 63V44M40 52l9-9 9 9" stroke={P.on} strokeWidth="5.5" {...round} />
      </Move>
    </>
  ),
  trash: (g) => (
    <>
      <path d="M28 38h40l-4 36a5 5 0 0 1-5 4H37a5 5 0 0 1-5-4Z" {...glass} {...ml} />
      <path d="M42 50v18M54 50v18" stroke={P.muted} strokeWidth="5" {...round} />
      <Move motion="wiggle" part="lid">
        <g transform="rotate(-10 48 28)">
          <rect x="40" y="18" width="16" height="9" rx="4" stroke={P.a} strokeWidth="3" />
          <rect x="22" y="26" width="52" height="9" rx="4.5" fill={g} />
        </g>
      </Move>
    </>
  ),
  "get-started": (g) => (
    <>
      <Move motion="bob" part="rocket">
        <Move motion="pulse" part="flame">
          <path d="M41 58h14c0 8-3 14-7 19-4-5-7-11-7-19Z" fill={P.b} />
        </Move>
        <path d="M36 46l-9 13v9l12-5Z" fill={g} />
        <path d="M60 46l9 13v9l-12-5Z" fill={g} />
        <path d="M48 14c12 9 16 24 14 44H34c-2-20 2-35 14-44Z" fill={P.surface} {...ml} />
        <circle cx="48" cy="37" r="7" fill={g} stroke={P.surface} strokeWidth="2" />
      </Move>
    </>
  ),
  "no-data": (g) => (
    <>
      <rect x="16" y="22" width="64" height="54" rx="10" {...glass} {...ml} />
      <path d="M26 66h44" stroke={P.line} strokeWidth="2.5" {...round} />
      <Move motion="blink" part="bar">
        <rect x="30" y="48" width="9" height="13" rx="3" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="3 3" />
      </Move>
      <Move motion="blink" part="bar" delay={1}>
        <rect x="44" y="36" width="9" height="25" rx="3" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="3 3" />
      </Move>
      <rect x="58" y="42" width="9" height="19" rx="3" fill={g} />
    </>
  ),
  locked: (g) => (
    <>
      <Move motion="bob" part="shackle">
        <path d="M35 44v-8a13 13 0 0 1 26 0v8" stroke={P.ink} strokeWidth="6.5" {...round} />
      </Move>
      <rect x="25" y="42" width="46" height="36" rx="10" fill={g} />
      <circle cx="48" cy="56" r="5" fill={P.on} />
      <rect x="46" y="57" width="4" height="11" rx="2" fill={P.on} />
    </>
  ),
  success: (g) => (
    <>
      <circle cx="48" cy="48" r="28" fill={g} />
      <Move motion="draw" part="check">
        <path d="M36 49l8 8 16-17" pathLength="1" stroke={P.on} strokeWidth="7" {...round} />
      </Move>
    </>
  ),
  warning: (g) => (
    <>
      <Move motion="pulse" part="sign">
        <path d="M48 20 75 68H21Z" fill={g} stroke={g} strokeWidth="9" strokeLinejoin="round" />
        <rect x="45" y="36" width="6" height="19" rx="3" fill={P.on} />
        <circle cx="48" cy="62" r="3.8" fill={P.on} />
      </Move>
    </>
  ),
  celebrate: (g) => (
    <>
      <Move motion="wiggle" part="popper">
        <path d="M22 78 37 40l23 23Z" fill={g} stroke={g} strokeWidth="4" strokeLinejoin="round" />
        <ellipse cx="49" cy="51" rx="17" ry="5.5" transform="rotate(45 49 51)" fill={P.b} />
      </Move>
      <Move motion="draw" part="streamers">
        <path d="M54 34c5-6 11-3 13-11M64 52c6-2 9 3 17 0" pathLength="1" stroke={P.b} strokeWidth="4" {...round} />
      </Move>
      <Move motion="pop" part="confetti">
        <circle cx="71" cy="38" r="4.5" fill={P.a} />
      </Move>
    </>
  ),
  "no-notifications": (g) => (
    <>
      <Move motion="swing" part="bell">
        <circle cx="46" cy="19" r="4.5" fill={g} />
        <path d="M46 22c-13 0-20 10-20 22v11l-7 10h54l-7-10V44c0-12-7-22-20-22Z" {...glass} {...ml} strokeLinejoin="round" />
        <circle cx="46" cy="72" r="6.5" fill={g} />
      </Move>
      <Move motion="rise" part="zzz">
        <path d="M66 16h10l-10 11h10" stroke={P.a} strokeWidth="3.5" {...round} />
      </Move>
    </>
  ),
  "no-users": (g) => (
    <>
      <circle cx="42" cy="34" r="13" fill={g} />
      <path d="M18 76c0-16 11-27 24-27s24 11 24 27Z" fill={g} />
      <Move motion="pulse" part="badge">
        <circle cx="70" cy="62" r="12" fill={P.surface} stroke={P.a} strokeWidth="3" />
        <path d="M70 56v12M64 62h12" stroke={P.a} strokeWidth="3.5" {...round} />
      </Move>
    </>
  ),
  "no-documents": (g) => (
    <>
      <path d="M30 16h26l15 15v44a5 5 0 0 1-5 5H30a5 5 0 0 1-5-5V21a5 5 0 0 1 5-5Z" {...glass} {...ml} />
      <path d="M56 16v11a4 4 0 0 0 4 4h11" fill={P.muted} {...ml} {...round} />
      <Move motion="pulse" part="label">
        <rect x="33" y="44" width="30" height="7" rx="3.5" fill={g} />
      </Move>
      <rect x="33" y="58" width="20" height="7" rx="3.5" fill={P.muted} />
    </>
  ),
  "empty-cart": (g) => (
    <>
      <Move motion="wiggle" part="cart">
        <path d="M33 34h47l-8 28H40Z" fill={g} />
        <path d="M14 24h10l11 40h40" stroke={P.ink} strokeWidth="5.5" {...round} />
        <circle cx="40" cy="75" r="5.5" fill={P.surface} stroke={P.ink} strokeWidth="4" />
        <circle cx="68" cy="75" r="5.5" fill={P.surface} stroke={P.ink} strokeWidth="4" />
      </Move>
    </>
  ),
  "no-payments": (g) => (
    <Move motion="wiggle" part="card">
      <g transform="rotate(-10 48 48)">
        <rect x="14" y="26" width="68" height="44" rx="9" fill={g} />
        <rect x="14" y="36" width="68" height="9" fill={P.ink} fillOpacity="0.4" />
        <rect x="23" y="54" width="18" height="7" rx="3.5" fill={P.on} fillOpacity="0.7" />
      </g>
    </Move>
  ),
  "no-tasks": (g) => (
    <>
      <rect x="22" y="22" width="52" height="58" rx="10" {...glass} {...ml} />
      <rect x="36" y="15" width="24" height="12" rx="5.5" fill={g} />
      <rect x="32" y="37" width="14" height="14" rx="4" fill={g} />
      <Move motion="draw" part="check">
        <path d="M35.5 44l3 3 4.5-5.5" pathLength="1" stroke={P.on} strokeWidth="2.5" {...round} />
      </Move>
      <rect x="32" y="58" width="14" height="14" rx="4" stroke={P.ink} strokeOpacity="0.6" strokeWidth="2.5" />
      <rect x="51" y="41" width="15" height="6" rx="3" fill={P.muted} />
      <rect x="51" y="62" width="12" height="6" rx="3" fill={P.muted} />
    </>
  ),
  "no-images": (g) => (
    <>
      <rect x="16" y="22" width="64" height="52" rx="10" {...glass} {...ml} />
      <path d="M23 67l17-20 11 12 8-8 15 16Z" fill={g} strokeLinejoin="round" />
      <Move motion="pulse" part="sun">
        <circle cx="63" cy="37" r="6.5" fill={P.b} />
      </Move>
    </>
  ),
  maintenance: (g) => (
    <Move motion="spin" part="gear">
      <Gear x={48} y={48} r={22} fill={g} hole={P.surface} />
    </Move>
  ),
  "server-error": (g) => (
    <>
      <rect x="16" y="24" width="56" height="22" rx="7" {...glass} {...ml} />
      <rect x="16" y="52" width="56" height="22" rx="7" {...glass} {...ml} />
      <Move motion="blink" part="light">
        <circle cx="27" cy="35" r="4" fill={P.b} />
      </Move>
      <circle cx="27" cy="63" r="4" fill={P.ink} fillOpacity="0.5" />
      <Move motion="pulse" part="badge">
        <circle cx="70" cy="68" r="14" fill={g} stroke={P.surface} strokeWidth="3" />
        <path d="M70 61v8" stroke={P.on} strokeWidth="4" {...round} />
        <circle cx="70" cy="74.5" r="2.3" fill={P.on} />
      </Move>
    </>
  ),
  "no-favorites": (g) => (
    <>
      <path d={star(44, 52, 30, 13)} {...glass} {...ml} strokeLinejoin="round" />
      <Move motion="pulse" part="heart">
        <path d="M71 34c-8-5-12-9-12-13a6 6 0 0 1 12-1.5 6 6 0 0 1 12 1.5c0 4-4 8-12 13Z" fill={g} />
      </Move>
    </>
  ),
  "inbox-zero": (g) => (
    <>
      <path d="M16 50l11-28h42l11 28v20a5 5 0 0 1-5 5H21a5 5 0 0 1-5-5Z" {...glass} {...ml} strokeLinejoin="round" />
      <path d="M16 50h18l4 9h20l4-9h18v20a5 5 0 0 1-5 5H21a5 5 0 0 1-5-5Z" fill={g} />
    </>
  ),
  "email-sent": (g) => (
    <>
      <Move motion="sweep" part="plane">
        <path d="M14 46 82 18 48 56Z" {...glass} {...ml} strokeLinejoin="round" />
        <path d="M48 56 82 18 62 76Z" fill={g} />
        <path d="M48 56l-3 18 11-10Z" fill={P.b} />
      </Move>
    </>
  ),
  "no-location": (g) => (
    <>
      <Move motion="pulse" part="spot">
        <ellipse cx="48" cy="75" rx="15" ry="4.5" stroke={P.a} strokeWidth="2.5" strokeDasharray="3.5 3.5" />
      </Move>
      <Move motion="bob" part="pin">
        <path d="M48 14a20 20 0 0 1 20 20c0 17-20 38-20 38S28 51 28 34a20 20 0 0 1 20-20Z" fill={g} />
        <circle cx="48" cy="34" r="7.5" fill={P.surface} />
      </Move>
    </>
  ),
  secure: (g) => (
    <>
      <path d="M48 14l28 10v21c0 19-13 32-28 38-15-6-28-19-28-38V24Z" fill={g} />
      <Move motion="draw" part="check">
        <path d="M37 47l8 8 15-16" pathLength="1" stroke={P.on} strokeWidth="6.5" {...round} />
      </Move>
    </>
  ),
  expired: (g) => (
    <>
      <Move motion="wiggle" part="hourglass">
        <path d="M33 24h30c0 15-12 18-12 24s12 9 12 24H33c0-15 12-18 12-24s-12-9-12-24Z" {...glass} {...ml} />
        <path d="M39 33h18c-2 5-7 8-9 11-2-3-7-6-9-11Z" fill={g} />
        <path d="M37 71c2-8 8-11 11-11s9 3 11 11Z" fill={g} />
        <rect x="27" y="17" width="42" height="8" rx="4" fill={P.ink} />
        <rect x="27" y="71" width="42" height="8" rx="4" fill={P.ink} />
      </Move>
    </>
  ),
  error: (g) => (
    <>
      <circle cx="48" cy="48" r="28" fill={g} />
      <Move motion="wiggle" part="mark">
        <path d="M38 38l20 20M58 38 38 58" stroke={P.on} strokeWidth="7" {...round} />
      </Move>
    </>
  ),
  "no-integrations": (g) => (
    <>
      <Move motion="bob" part="piece">
        <path d="M12 30h28v11a7 7 0 1 1 0 14v11H12Z" transform="rotate(-8 26 48)" fill={g} />
      </Move>
      <Move motion="bob" part="piece" delay={2}>
        <path d="M56 32h28v32H56V55a7 7 0 1 0 0-14Z" transform="rotate(10 70 48)" {...glass} {...ml} strokeLinejoin="round" />
      </Move>
    </>
  ),
};

/** Every illustration with a label, where it fits and search keywords, for galleries and pickers. */
/** Every illustration's extra scenes, by name: the label of scene 1, 2, … */
export const illustrationScenes: Partial<Record<IllustrationName, string[]>> = Object.fromEntries(
  Object.entries(scenes).map(([name, list]) => [name, list!.map((s) => s.label)]),
);

export const illustrations: { name: IllustrationName; label: string; use: string; keywords: string[] }[] = [
  {
    name: "folder",
    label: "Folder",
    use: "An empty folder or project",
    keywords: ["folder", "directory", "project", "workspace", "files", "storage", "organise", "archive", "drive", "collection", "nothing here"],
  },
  {
    name: "no-results",
    label: "No results",
    use: "A search or filter found nothing",
    keywords: ["search", "no results", "not found", "filter", "query", "lookup", "find", "nothing found", "no match", "empty search", "magnifier"],
  },
  {
    name: "no-messages",
    label: "No messages",
    use: "An empty inbox or chat",
    keywords: ["messages", "chat", "conversation", "inbox", "comments", "replies", "dm", "talk", "support", "speech bubble", "no messages"],
  },
  {
    name: "empty",
    label: "Empty",
    use: "Nothing here yet, in general",
    keywords: ["empty", "box", "nothing", "blank", "no items", "no content", "start", "placeholder", "open box", "zero", "package"],
  },
  {
    name: "no-events",
    label: "No events",
    use: "An empty calendar or schedule",
    keywords: ["calendar", "events", "schedule", "agenda", "booking", "appointment", "date", "meeting", "plan", "reminder", "no events", "free day"],
  },
  {
    name: "not-found",
    label: "404",
    use: "A page that does not exist",
    keywords: ["404", "not found", "missing page", "lost", "broken link", "error page", "dead end", "wrong url", "does not exist", "planet"],
  },
  {
    name: "no-connection",
    label: "No connection",
    use: "Offline or a failed request",
    keywords: ["offline", "no connection", "no internet", "wifi", "network", "disconnected", "cloud", "sync failed", "signal", "timeout"],
  },
  {
    name: "upload",
    label: "Upload",
    use: "A drop zone or first upload",
    keywords: ["upload", "cloud", "drop zone", "import", "attach", "file", "send", "backup", "sync", "drag and drop", "add file"],
  },
  {
    name: "trash",
    label: "Trash",
    use: "An empty bin, or before deleting",
    keywords: ["trash", "delete", "bin", "remove", "recycle", "garbage", "discard", "cleared", "empty trash", "rubbish"],
  },
  {
    name: "get-started",
    label: "Get started",
    use: "Onboarding and first steps",
    keywords: ["get started", "onboarding", "welcome", "launch", "rocket", "start", "first steps", "setup", "begin", "new project", "intro", "boost"],
  },
  {
    name: "no-data",
    label: "No data",
    use: "A chart or report with no data yet",
    keywords: ["chart", "data", "analytics", "report", "statistics", "graph", "dashboard", "metrics", "insights", "no data", "empty chart"],
  },
  {
    name: "locked",
    label: "Locked",
    use: "No access, or sign in to see this",
    keywords: ["locked", "lock", "private", "no access", "permission", "sign in", "login", "restricted", "password", "protected", "forbidden"],
  },
  {
    name: "success",
    label: "Success",
    use: "Done, saved or paid",
    keywords: ["success", "done", "complete", "check", "saved", "paid", "approved", "confirmed", "verified", "ok", "finished", "payment received"],
  },
  {
    name: "warning",
    label: "Warning",
    use: "Something needs attention",
    keywords: ["warning", "alert", "caution", "attention", "problem", "risk", "important", "notice", "exclamation", "issue"],
  },
  {
    name: "celebrate",
    label: "Celebrate",
    use: "A milestone or a finished setup",
    keywords: ["celebrate", "party", "congrats", "congratulations", "milestone", "achievement", "confetti", "winner", "launch", "birthday", "reward"],
  },
  {
    name: "no-notifications",
    label: "No notifications",
    use: "All caught up",
    keywords: ["notifications", "bell", "alerts", "all caught up", "quiet", "updates", "mute", "no notifications", "activity", "reminders"],
  },
  {
    name: "no-users",
    label: "No users",
    use: "No members, contacts or customers yet",
    keywords: ["users", "team", "members", "people", "contacts", "customers", "invite", "add user", "community", "friends", "group", "account"],
  },
  {
    name: "no-documents",
    label: "No documents",
    use: "No files, notes or reports yet",
    keywords: ["documents", "files", "notes", "paper", "report", "pdf", "page", "docs", "invoice", "contract", "text", "no files"],
  },
  {
    name: "empty-cart",
    label: "Empty cart",
    use: "A shopping cart with nothing in it",
    keywords: ["cart", "shopping", "empty cart", "basket", "store", "shop", "checkout", "order", "ecommerce", "buy", "products", "bag"],
  },
  {
    name: "no-payments",
    label: "No payments",
    use: "No transactions, cards or billing yet",
    keywords: ["payments", "card", "wallet", "billing", "transactions", "money", "credit card", "invoice", "finance", "purchase", "subscription", "bank"],
  },
  {
    name: "no-tasks",
    label: "No tasks",
    use: "An empty to-do list or checklist",
    keywords: ["tasks", "to-do", "todo", "checklist", "list", "clipboard", "jobs", "work", "backlog", "done list", "tickets", "plan"],
  },
  {
    name: "no-images",
    label: "No images",
    use: "No photos or media yet",
    keywords: ["images", "photos", "pictures", "gallery", "media", "album", "camera", "avatar", "image upload", "no photos", "thumbnail"],
  },
  {
    name: "maintenance",
    label: "Maintenance",
    use: "Under maintenance or being set up",
    keywords: ["maintenance", "settings", "gear", "wrench", "tools", "repair", "configure", "setup", "update", "under construction", "fix", "cog"],
  },
  {
    name: "server-error",
    label: "Server error",
    use: "Something broke on our side",
    keywords: ["server error", "500", "crash", "server", "database", "backend", "outage", "down", "bug", "failed", "error", "broken"],
  },
  {
    name: "no-favorites",
    label: "No favourites",
    use: "Nothing saved or starred yet",
    keywords: ["favourites", "favorites", "star", "saved", "bookmark", "like", "heart", "wishlist", "liked", "starred", "collection"],
  },
  {
    name: "inbox-zero",
    label: "Inbox zero",
    use: "An empty inbox or tray",
    keywords: ["inbox", "email", "mail", "tray", "inbox zero", "all read", "archive", "mailbox", "empty inbox", "messages"],
  },
  {
    name: "email-sent",
    label: "Email sent",
    use: "A message or invite was sent",
    keywords: ["email sent", "sent", "send", "paper plane", "mail", "message sent", "invite", "newsletter", "submitted", "delivered", "share"],
  },
  {
    name: "no-location",
    label: "No location",
    use: "No address, place or map result",
    keywords: ["location", "map", "pin", "place", "address", "gps", "delivery", "where", "store locator", "no location", "area", "directions"],
  },
  {
    name: "secure",
    label: "Secure",
    use: "Protected, verified or private",
    keywords: ["secure", "security", "shield", "protected", "privacy", "safe", "verified", "trust", "two-factor", "2fa", "encryption", "guard"],
  },
  {
    name: "expired",
    label: "Expired",
    use: "A link, code or trial ran out of time",
    keywords: ["expired", "time", "hourglass", "timeout", "wait", "pending", "deadline", "trial ended", "session expired", "later", "loading", "countdown"],
  },
  {
    name: "error",
    label: "Error",
    use: "Something failed",
    keywords: ["error", "failed", "fail", "cancel", "wrong", "denied", "rejected", "problem", "x", "close", "declined", "payment failed"],
  },
  {
    name: "no-integrations",
    label: "No integrations",
    use: "No apps or plugins connected yet",
    keywords: ["integrations", "apps", "plugins", "connect", "extensions", "puzzle", "add-ons", "api", "connected apps", "modules", "link"],
  },
];

export type IllustrationInfo = (typeof illustrations)[number];

/**
 * Illustrations that match a search, best first. Every word must match the name,
 * label, use or a keyword: a whole word scores highest, then the start of a word,
 * then anywhere. An empty query returns the list as it is.
 */
export function searchIllustrations(query: string, list: readonly IllustrationInfo[] = illustrations): IllustrationInfo[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [...list];
  const scored: { item: IllustrationInfo; score: number; index: number }[] = [];
  list.forEach((item, index) => {
    const fields = [item.name.replace(/-/g, " "), item.label, item.use, ...item.keywords].map((f) => f.toLowerCase());
    let score = 0;
    for (const word of words) {
      let best = 0;
      for (const field of fields) {
        if (field === word) best = Math.max(best, 3);
        else if (field.split(/[\s-]+/).some((part) => part.startsWith(word))) best = Math.max(best, 2);
        else if (field.includes(word)) best = Math.max(best, 1);
      }
      if (!best) return;
      score += best;
    }
    scored.push({ item, score, index });
  });
  return scored.sort((a, b) => b.score - a.score || a.index - b.index).map((s) => s.item);
}

/* ── Component ───────────────────────────────────────────────────────── */

export type IllustrationVariant = "illustration" | "mini-spot";

export interface IllustrationProps extends Omit<React.SVGProps<SVGSVGElement>, "name" | "ref"> {
  /** Which drawing to show. */
  name: IllustrationName;
  /** A preset name or any CSS colour. Leave out to follow the theme. */
  accent?: IllustrationAccent | (string & {});
  /** The gradient's second colour. Defaults to the preset's, or a lighter tint of `accent`. */
  accent2?: string;
  /** "illustration" (default, 240 × 180) or "mini-spot", a square version with fewer parts for 32 to 96px. */
  variant?: IllustrationVariant;
  /** 0 (default) is the main scene; 1 to 5 show the same idea in another moment. See illustrationScenes. */
  scene?: number;
  /** Announced by screen readers. Without it the illustration is decorative. */
  title?: string;
  /**
   * When it moves: `true` plays as soon as it shows, "hover" while the pointer is on it
   * (or on the closest [data-illustration-trigger] parent, such as a card), "in-view"
   * while it is on screen. Leave out for a still picture.
   */
  animate?: boolean | "hover" | "in-view";
  /** Repeat the motion (default). `false` plays it once each time it starts, then rests. */
  loop?: boolean;
  /** Stop the motion where it is. For a play/pause button. */
  paused?: boolean;
  /** 1 is normal, 0.5 half speed, 2 double. Also settable with --orbit-illustration-speed. */
  speed?: number;
}

/** Splits a drawing into its backdrop and the subject, so the subject can float on its own. */
function withSubject(node: React.ReactNode): React.ReactNode {
  const kids = React.isValidElement<{ children?: React.ReactNode }>(node) && node.type === React.Fragment
    ? React.Children.toArray(node.props.children)
    : React.Children.toArray(node);
  const back = kids.filter((k) => React.isValidElement(k) && k.type === Backdrop);
  const rest = kids.filter((k) => !(React.isValidElement(k) && k.type === Backdrop));
  return (
    <>
      {back}
      <g data-part="subject">{rest}</g>
    </>
  );
}

/** Whether the picture should be moving right now, for "hover" and "in-view". */
function useTrigger(ref: React.RefObject<SVGSVGElement | null>, mode: IllustrationProps["animate"]) {
  const [on, setOn] = React.useState(mode === true);
  React.useEffect(() => {
    const svg = ref.current;
    if (!svg || !mode) return;
    if (mode === true) return setOn(true);
    // Switching from "always" must not leave it playing while idle
    setOn(false);
    if (mode === "in-view") {
      const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.35 });
      io.observe(svg);
      return () => io.disconnect();
    }
    const host = (svg.closest("[data-illustration-trigger]") as HTMLElement | null) ?? svg.parentElement ?? svg;
    const start = () => setOn(true);
    const stop = () => setOn(false);
    host.addEventListener("pointerenter", start);
    host.addEventListener("pointerleave", stop);
    host.addEventListener("focusin", start);
    host.addEventListener("focusout", stop);
    return () => {
      host.removeEventListener("pointerenter", start);
      host.removeEventListener("pointerleave", stop);
      host.removeEventListener("focusin", start);
      host.removeEventListener("focusout", stop);
    };
  }, [ref, mode]);
  return on;
}

const Illustration = React.forwardRef<SVGSVGElement, IllustrationProps>(
  (
    { name, variant = "illustration", scene = 0, accent, accent2, title, animate, loop = true, paused, speed, className, style, ...props },
    ref,
  ) => {
    const id = "illo" + React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const own = React.useRef<SVGSVGElement | null>(null);
    React.useImperativeHandle(ref, () => own.current as SVGSVGElement);
    const triggered = useTrigger(own, animate);
    const playing = !!animate && triggered && !paused;
    const mini = variant === "mini-spot";
    const extra = scene > 0 ? scenes[name]?.[scene - 1] : undefined;
    const draw: Draw = extra ? (mini ? extra.mini : extra.draw) : mini ? minis[name] : drawings[name];
    const fill = `url(#${id}-a)`;
    return (
      <svg
        ref={own}
        viewBox={mini ? "0 0 96 96" : "0 0 240 180"}
        fill="none"
        role={title ? "img" : undefined}
        aria-hidden={title ? undefined : true}
        aria-labelledby={title ? `${id}-t` : undefined}
        data-illustration={name}
        data-variant={variant}
        data-scene={extra ? scene : undefined}
        data-animate={animate ? (animate === true ? "on" : animate) : undefined}
        data-loop={animate ? String(loop) : undefined}
        data-state={animate ? (!triggered ? "idle" : paused ? "paused" : "playing") : undefined}
        className={cn("block h-auto w-full", className)}
        style={
          {
            "--illo-a": "var(--orbit-illustration-accent, var(--orbit-primary, #0090fe))",
            "--illo-b": "var(--orbit-illustration-accent-2, var(--orbit-gradient-highlight, #7cc4ff))",
            "--illo-soft": "color-mix(in srgb, var(--illo-a) 13%, transparent)",
            "--illo-ring": "color-mix(in srgb, var(--illo-a) 45%, transparent)",
            "--illo-surface": "var(--orbit-illustration-surface, var(--orbit-background, #ffffff))",
            "--illo-muted": "var(--orbit-illustration-muted, color-mix(in srgb, var(--orbit-foreground, #0a0a0f) 9%, var(--orbit-background, #ffffff)))",
            "--illo-line": "var(--orbit-illustration-line, color-mix(in srgb, var(--orbit-foreground, #0a0a0f) 18%, var(--orbit-background, #ffffff)))",
            "--illo-ink": "var(--orbit-illustration-ink, color-mix(in srgb, var(--orbit-foreground, #0a0a0f) 45%, var(--orbit-background, #ffffff)))",
            "--illo-on": "#ffffff",
            ...(animate && {
              "--illo-speed": speed ?? "var(--orbit-illustration-speed, 1)",
              "--illo-play": playing ? "running" : "paused",
            }),
            ...accentVars(accent, accent2),
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        {title && <title id={`${id}-t`}>{title}</title>}
        <defs>
          <linearGradient id={`${id}-a`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={P.a} />
            <stop offset="1" stopColor={P.b} />
          </linearGradient>
        </defs>
        {animate && <style>{ILLUSTRATION_MOTION_CSS}</style>}
        {mini && <MiniBackdrop />}
        {withSubject(draw(fill))}
      </svg>
    );
  },
);
Illustration.displayName = "Illustration";

/* ── Export helpers ──────────────────────────────────────────────────── */

const PAINTS = [
  ["fill", "fill-opacity"],
  ["stroke", "stroke-opacity"],
  ["stop-color", "stop-opacity"],
] as const;

let probe: CanvasRenderingContext2D | null = null;

/** Any CSS colour the browser understands (color-mix, oklab, …) as hex plus alpha. */
function toHex(color: string): [string, number] {
  probe ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", {
    willReadFrequently: true,
  });
  if (!probe) return [color, 1];
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = "#000";
  probe.fillStyle = color;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
  const hex = "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("");
  return [hex, Math.round((a / 255) * 1000) / 1000];
}

/**
 * A rendered illustration as a standalone SVG file: CSS variables become the
 * colours they show right now (so light or dark mode and the accent are baked in),
 * and the gradient gets a fixed id. Runs in the browser.
 */
export function illustrationToSvg(svg: SVGSVGElement, { size = 480 }: { size?: number } = {}): string {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  const from = [svg, ...Array.from(svg.querySelectorAll("*"))];
  const to = [copy, ...Array.from(copy.querySelectorAll("*"))];
  const oldId = svg.querySelector("linearGradient")?.id;
  from.forEach((el, i) => {
    const out = to[i];
    const css = getComputedStyle(el);
    for (const [prop, opacityProp] of PAINTS) {
      const value = el.getAttribute(prop);
      if (!value || !/var\(|color-mix/.test(value)) continue;
      const [hex, alpha] = toHex(css.getPropertyValue(prop));
      out.setAttribute(prop, hex);
      if (alpha < 1) {
        const own = Number(el.getAttribute(opacityProp) ?? 1);
        out.setAttribute(opacityProp, String(Math.round(own * alpha * 1000) / 1000));
      }
    }
  });
  copy.removeAttribute("style");
  copy.removeAttribute("class");
  copy.removeAttribute("aria-hidden");
  // An animated file always plays: the hover, in-view and pause controls live in the page, not the file.
  if (copy.hasAttribute("data-animate")) copy.setAttribute("data-state", "playing");
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.setAttribute("width", String(size));
  const [, , vw, vh] = (svg.getAttribute("viewBox") ?? "0 0 240 180").split(" ").map(Number);
  copy.setAttribute("height", String(Math.round((size * vh) / vw)));
  let xml = new XMLSerializer().serializeToString(copy);
  if (oldId) xml = xml.split(oldId).join("illo-accent");
  return xml;
}

/** Saves a rendered illustration as an .svg file. Runs in the browser. */
export function downloadIllustration(
  svg: SVGSVGElement,
  filename = `${svg.dataset.illustration ?? "illustration"}${svg.dataset.scene ? `-scene-${svg.dataset.scene}` : ""}${svg.dataset.variant === "mini-spot" ? "-mini-spot" : ""}.svg`,
) {
  const url = URL.createObjectURL(new Blob([illustrationToSvg(svg)], { type: "image/svg+xml" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export { Illustration };
