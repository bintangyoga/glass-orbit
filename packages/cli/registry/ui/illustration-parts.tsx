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
      <circle cx="120" cy="88" r="68" fill={P.soft} />
      <ellipse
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
      <circle cx="211" cy="67" r="5" fill={fill} />
      <circle cx="29" cy="117" r="3" fill={P.b} />
      <path d={sparkle(52, 44, 6)} fill={P.b} />
      <path d={sparkle(190, 132, 4)} fill={P.a} fillOpacity="0.6" />
      {ground > 0 && <ellipse cx="120" cy={ground} rx={groundRx} ry="6" fill={P.line} fillOpacity="0.5" />}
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
  return <circle data-part="backdrop" cx="48" cy="48" r="42" fill={P.soft} />;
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
