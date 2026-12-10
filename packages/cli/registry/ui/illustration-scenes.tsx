import * as React from "react";
import type { IllustrationName } from "./illustration";
import { Backdrop, Badge, burst, glass, lineProps, ml, P, round, sparkle, star, Gear, type Draw } from "./illustration-parts";

/* ── Scenes (other versions of the same idea) ───────────────────────── */
/* Each illustration can have more scenes: the same subject in another moment,
   such as a folder with files or a stack of folders. scene={1} to scene={5}. */

const FOLDER_BACK = "M70 52h34l8 10h58a6 6 0 0 1 6 6v64a6 6 0 0 1-6 6H70a6 6 0 0 1-6-6V58a6 6 0 0 1 6-6Z";
const FOLDER_FRONT = "M62 82h116a6 6 0 0 1 6 6.8l-5.4 43a6 6 0 0 1-6 5.2H67.4a6 6 0 0 1-6-5.2l-5.4-43A6 6 0 0 1 62 82Z";
const MINI_FOLDER_BACK = "M22 28h18l5 6h29a4 4 0 0 1 4 4v8H18V32a4 4 0 0 1 4-4Z";
const MINI_FOLDER_FRONT = "M18 42h60a4 4 0 0 1 4 4.5l-3 22a4 4 0 0 1-4 3.5H21a4 4 0 0 1-4-3.5l-3-22A4 4 0 0 1 18 42Z";

export type IllustrationScene = { label: string; draw: Draw; mini: Draw };

/* no-messages */
/** A speech bubble with its tail at the bottom left. */
const NOMSG_bubble = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}H${x + r + 12}l-14 10v-10.5A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
const NOMSG_MINI = "M26 24h44a10 10 0 0 1 10 10v20a10 10 0 0 1-10 10H46l-14 11V64h-6a10 10 0 0 1-10-10V34a10 10 0 0 1 10-10Z";
const NOMSG_BELL = "M0 -13a10 10 0 0 1 10 10v7l4 6h-28l4-6v-7a10 10 0 0 1 10-10Z";

/* empty */
const EMPTY_INSIDE = "M68 92 80 72h80l12 20Z";
const EMPTY_FLAP_L = "M68 92 80 72 58 63 46 83Z";
const EMPTY_FLAP_R = "M172 92 160 72l22-9 12 20Z";
const EMPTY_FRONT = "M68 92h104v44a6 6 0 0 1-6 6H74a6 6 0 0 1-6-6Z";
const EMPTY_M_INSIDE = "M22 46 30 34h36l8 12Z";
const EMPTY_M_FLAP_L = "M22 46 30 34 16 28 9 40Z";
const EMPTY_M_FLAP_R = "M74 46 66 34l14-6 7 12Z";
const EMPTY_M_FRONT = "M22 46h52v26a5 5 0 0 1-5 5H27a5 5 0 0 1-5-5Z";
/** A closed box: front x..x+w, y..y+h, with a lid that narrows by k over depth t. */
const EMPTY_lid = (x: number, y: number, w: number, k: number, t: number) => `M${x} ${y} ${x + k} ${y - t}h${w - 2 * k}l${k} ${t}Z`;
const EMPTY_tape = (cx: number, y: number, t: number, s: number) => `M${cx - s} ${y} ${cx - s * 0.7} ${y - t}h${s * 1.4}l${s * 0.3} ${t}Z`;
const EMPTY_front = (x: number, y: number, w: number, h: number, r: number) => `M${x} ${y}h${w}v${h - r}a${r} ${r} 0 0 1 ${-r} ${r}H${x + r}a${r} ${r} 0 0 1 ${-r} ${-r}Z`;

/* no-events */
/** A calendar page: glass body, accent header and two rings. */
const NOEVT_cal = (g: string, x: number, y: number, w: number, h: number, r: number, head: number, sw: number) => (
  <>
    <rect x={x} y={y} width={w} height={h} rx={r} {...glass} stroke={P.line} strokeWidth={sw} />
    <path d={`M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${head - r}H${x}v${head - r}a${r} ${r} 0 0 1 ${r} ${-r}Z`} fill={g} />
    <rect x={x + w * 0.22 - 3} y={y - 8} width="6" height="16" rx="3" fill={P.ink} />
    <rect x={x + w * 0.78 - 3} y={y - 8} width="6" height="16" rx="3" fill={P.ink} />
  </>
);
const NOEVT_BELL = "M0 -13a10 10 0 0 1 10 10v7l4 6h-28l4-6v-7a10 10 0 0 1 10-10Z";
const NOEVT_CURSOR = "M0 0V20l5.5-5 3.6 8.2 3.6-1.6-3.6-8H16Z";

/* not-found */
/** A question mark centred on 0, 0, about 20 tall. */
const NOTFOUND_Q = "M-6 -6a6.5 6.5 0 1 1 9.5 5.8c-2 1-3.5 2.6-3.5 5";
const NOTFOUND_PIN = "M0 0C-11 -13-16 -20-16 -28a16 16 0 0 1 32 0c0 8-5 15-16 28Z";
const NOTFOUND_ROCKET = "M0 -34C14 -22 16 -2 12 20H-12C-16 -2-14 -22 0 -34Z";
/** Short spark lines around x, y, square to a chain lying at angle a (degrees). */
const NOTFOUND_sparks = (x: number, y: number, a: number, r0: number, r1: number) =>
  [-25, 0, 25, 155, 180, 205]
    .map((d) => {
      const t = ((a + 90 + d) * Math.PI) / 180;
      return `M${(x + Math.cos(t) * r0).toFixed(1)} ${(y + Math.sin(t) * r0).toFixed(1)}L${(x + Math.cos(t) * r1).toFixed(1)} ${(y + Math.sin(t) * r1).toFixed(1)}`;
    })
    .join("");

/* no-connection */
const NOCONN_CLOUD = "M86 122a22 22 0 0 1 2-44 30 30 0 0 1 56-6 24 24 0 0 1 10 50Z";
const NOCONN_M_CLOUD = "M30 70a14 14 0 0 1 1-28 19 19 0 0 1 35-4 15 15 0 0 1 5 32Z";
/** An upward arc of radius r around x, y, as in a wifi mark. */
const NOCONN_arc = (x: number, y: number, r: number) => {
  const k = r * 0.7071;
  return `M${(x - k).toFixed(1)} ${(y - k).toFixed(1)}A${r} ${r} 0 0 1 ${(x + k).toFixed(1)} ${(y - k).toFixed(1)}`;
};

/* upload */
const UPLOAD_CLOUD = "M86 124a22 22 0 0 1 2-44 30 30 0 0 1 56-6 24 24 0 0 1 10 50Z";
const UPLOAD_M_CLOUD = "M30 72a14 14 0 0 1 1-28 19 19 0 0 1 35-4 15 15 0 0 1 5 32Z";
/** A page with a folded top-right corner. */
const UPLOAD_file = (x: number, y: number, w: number, h: number, f: number) =>
  `M${x + 6} ${y}h${w - 6 - f}l${f} ${f}v${h - f - 6}a6 6 0 0 1-6 6H${x + 6}a6 6 0 0 1-6-6V${y + 6}a6 6 0 0 1 6-6Z`;
const UPLOAD_fold = (x: number, y: number, w: number, f: number) => `M${x + w - f} ${y}v${f - 4}a4 4 0 0 0 4 4h${f - 4}`;
const UPLOAD_CURSOR = "M0 0V20l5.5-5 3.6 8.2 3.6-1.6-3.6-8H16Z";

/* trash */
const TRASH_BIN = "M84 74h72l-6 62a8 8 0 0 1-8 7h-44a8 8 0 0 1-8-7Z";
const TRASH_RIBS = "M104 88l2 40M120 88v40M136 88l-2 40";
const TRASH_M_BIN = "M28 38h40l-4 36a5 5 0 0 1-5 4H37a5 5 0 0 1-5-4Z";
/** A crumpled paper ball. */
const TRASH_ball = (x: number, y: number, r: number, sw: number) => (
  <>
    <circle cx={x} cy={y} r={r} fill={P.surface} stroke={P.line} strokeWidth={sw} />
    <path d={`M${x - r * 0.55} ${y - r * 0.1}l${r * 0.35} ${r * 0.35} ${r * 0.35} ${-r * 0.5} ${r * 0.35} ${r * 0.3}`} stroke={P.line} strokeWidth={sw} fill="none" {...round} />
  </>
);
const TRASH_file = (x: number, y: number, w: number, h: number) =>
  `M${x + 5} ${y}h${w - 17}l12 12v${h - 17}a5 5 0 0 1-5 5H${x + 5}a5 5 0 0 1-5-5V${y + 5}a5 5 0 0 1 5-5Z`;

/* get-started */
const START_FLAME = "M108 102h24c0 14-6 24-12 32-6-8-12-18-12-32Z";
const START_FINS = "M98 84 84 104v12l18-8ZM142 84l14 20v12l-18-8Z";
const START_BODY = "M120 34c18 14 26 38 22 66H98c-4-28 4-52 22-66Z";
const START_MINI_FLAME = "M41 58h14c0 8-3 14-7 19-4-5-7-11-7-19Z";
const START_MINI_FINS = "M36 46l-9 13v9l12-5ZM60 46l9 13v9l-12-5Z";
const START_MINI_BODY = "M48 14c12 9 16 24 14 44H34c-2-20 2-35 14-44Z";
const START_CLOUD = "M44 142h56a10 10 0 0 0 0-20a14 14 0 0 0-26-6a12 12 0 0 0-22 8a9 9 0 0 0-8 18Z";
const START_CURSOR = "M150 108v30l8-7 6 13 6-3-6-12.5 11-1.5Z";
const START_TINY_ROCKET = (x: number, y: number, s: number) =>
  `M${x} ${y - 10 * s}c${5 * s} ${4 * s} ${7 * s} ${10 * s} ${6 * s} ${17 * s}h${-12 * s}c${-1 * s} ${-7 * s} ${1 * s} ${-13 * s} ${6 * s} ${-17 * s}ZM${x - 6 * s} ${y + 1 * s}l${-4 * s} ${6 * s}v${3 * s}l${5 * s}-${2 * s}ZM${x + 6 * s} ${y + 1 * s}l${4 * s} ${6 * s}v${3 * s}l${-5 * s}-${2 * s}Z`;

/* no-data */
const NODATA_DASH = { fill: "none", stroke: P.ink, strokeOpacity: 0.55, strokeWidth: 1.5, strokeDasharray: "3 3" } as const;
const NODATA_MINI_DASH = { fill: "none", stroke: P.ink, strokeOpacity: 0.55, strokeWidth: 2, strokeDasharray: "3 3" } as const;
const NODATA_DB_BODY = "M84 60v60c0 8 14.3 14 32 14s32-6 32-14V60Z";
const NODATA_DB_BANDS = "M84 80c0 8 14.3 14 32 14s32-6 32-14M84 100c0 8 14.3 14 32 14s32-6 32-14";

/* locked */
const LOCKED_SHACKLE = "M98 84V68a22 22 0 0 1 44 0v16";
const LOCKED_MINI_SHACKLE = "M35 44v-8a13 13 0 0 1 26 0v8";

/* warning */
const WARN_TRI = (x: number, y: number, s: number) => `M${x} ${y - 13 * s}L${x + 14 * s} ${y + 11 * s}H${x - 14 * s}Z`;

/* celebrate */
const CELEB_RAYS = (x: number, y: number, r1: number, r2: number, n: number) =>
  Array.from({ length: n }, (_, i) => {
    const t = ((Math.PI * 2) / n) * i - Math.PI / 2;
    return { key: i, d: `M${(x + Math.cos(t) * r1).toFixed(1)} ${(y + Math.sin(t) * r1).toFixed(1)}L${(x + Math.cos(t) * r2).toFixed(1)} ${(y + Math.sin(t) * r2).toFixed(1)}` };
  });

/* no-notifications */
const NONOTIF_BELL = "M120 46c-20 0-32 16-32 34v20l-10 14h84l-10-14V80c0-18-12-34-32-34Z";
const NONOTIF_MINI_BELL = "M48 22c-13 0-20 10-20 22v11l-7 10h54l-7-10V44c0-12-7-22-20-22Z";
const NONOTIF_DASH = { fill: "none", stroke: P.ink, strokeOpacity: 0.55, strokeWidth: 1.5, strokeDasharray: "3 3" } as const;

/* no-users */
const NOUSERS_DASH = { fill: "none", stroke: P.ink, strokeOpacity: 0.55, strokeWidth: 1.5, strokeDasharray: "3 3" } as const;
const NOUSERS_AVATAR = (x: number, y: number, s: number) =>
  `M${x - 9 * s} ${y + 11 * s}c0-${6 * s} ${4 * s}-${10 * s} ${9 * s}-${10 * s}s${9 * s} ${4 * s} ${9 * s} ${10 * s}Z`;

/* no-documents */
/* A page with a folded corner: x, y, width, height, fold size, corner radius. */
const DOCS_DOC = (x: number, y: number, w: number, h: number, f = 22, r = 7) =>
  `M${x + r} ${y}h${w - r - f}l${f} ${f}v${h - f - r}a${r} ${r} 0 0 1-${r} ${r}H${x + r}a${r} ${r} 0 0 1-${r}-${r}V${y + r}a${r} ${r} 0 0 1 ${r}-${r}Z`;
const DOCS_FOLD = (x: number, y: number, w: number, f = 22, r = 7) => `M${x + w - f} ${y}v${f - r}a${r} ${r} 0 0 0 ${r} ${r}h${f - r}`;
const DOCS_DASH = { stroke: P.ink, strokeOpacity: 0.55, strokeWidth: 1.5, strokeDasharray: "4 4" } as const;
const DOCS_PERSON = (cx: number, cy: number, s: number) => (
  <>
    <circle cx={cx} cy={cy - s * 0.3} r={s * 0.32} fill={P.on} />
    <path d={`M${cx - s * 0.55} ${cy + s * 0.62}a${s * 0.55} ${s * 0.5} 0 0 1 ${s * 1.1} 0Z`} fill={P.on} />
  </>
);

/* empty-cart */
/* The cart from the main drawing, with an optional basket fill. */
const CART_BASKET = "M84 72h84l-12 44H94Z";
const CART_Cart = ({ g }: { g: string }) => (
  <>
    <path d={CART_BASKET} fill={g} fillOpacity="0.9" />
    <path d="M100 84v20M120 84v20M140 84v20" stroke={P.on} strokeOpacity="0.45" strokeWidth="4" {...round} />
    <path d="M54 58h16l16 62h68" stroke={P.ink} strokeWidth="6" {...round} />
    <circle cx="96" cy="134" r="8" fill={P.surface} stroke={P.ink} strokeWidth="5" />
    <circle cx="146" cy="134" r="8" fill={P.surface} stroke={P.ink} strokeWidth="5" />
  </>
);
const CART_MiniCart = ({ g }: { g: string }) => (
  <>
    <path d="M33 34h47l-8 28H40Z" fill={g} />
    <path d="M14 24h10l11 40h40" stroke={P.ink} strokeWidth="5.5" {...round} />
    <circle cx="40" cy="75" r="5.5" fill={P.surface} stroke={P.ink} strokeWidth="4" />
    <circle cx="68" cy="75" r="5.5" fill={P.surface} stroke={P.ink} strokeWidth="4" />
  </>
);
const CART_TAG = "M-20-28H36a7 7 0 0 1 7 7v42a7 7 0 0 1-7 7H-20a7 7 0 0 1-5.3-2.4L-42 4.6a7 7 0 0 1 0-9.2L-25.3-25.6A7 7 0 0 1-20-28Z";

/* no-payments */
const PAY_DASH = { stroke: P.ink, strokeOpacity: 0.55, strokeWidth: 1.5, strokeDasharray: "3 3" } as const;
/* A bank card filled with the accent: x, y, width, height. */
const PAY_Card = ({ x, y, w, h, g }: { x: number; y: number; w: number; h: number; g: string }) => (
  <>
    <rect x={x} y={y} width={w} height={h} rx={h * 0.16} fill={g} />
    <rect x={x} y={y + h * 0.22} width={w} height={h * 0.17} fill={P.ink} fillOpacity="0.4" />
    <rect x={x + w * 0.11} y={y + h * 0.58} width={w * 0.19} height={h * 0.2} rx={h * 0.05} fill={P.on} fillOpacity="0.7" />
    <rect x={x + w * 0.36} y={y + h * 0.65} width={w * 0.3} height={h * 0.08} rx={h * 0.04} fill={P.on} fillOpacity="0.45" />
  </>
);

/* no-tasks */
const TASKS_DASH = { stroke: P.ink, strokeOpacity: 0.55, strokeWidth: 1.5, strokeDasharray: "3 3" } as const;
const TASKS_PERSON = (cx: number, cy: number, s: number) => (
  <>
    <circle cx={cx} cy={cy - s * 0.3} r={s * 0.32} fill={P.on} />
    <path d={`M${cx - s * 0.55} ${cy + s * 0.62}a${s * 0.55} ${s * 0.5} 0 0 1 ${s * 1.1} 0Z`} fill={P.on} />
  </>
);

/* no-images */
const IMG_DASH = { stroke: P.ink, strokeOpacity: 0.55, strokeWidth: 1.5, strokeDasharray: "4 4" } as const;

/* maintenance */
/* Two arcs chasing each other around cx, cy, and their arrowheads. */
const MAINT_REFRESH = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 0 1 ${r * 1.707} ${-r * 0.707}M${cx + r} ${cy}a${r} ${r} 0 0 1 ${-r * 1.707} ${r * 0.707}`;
const MAINT_HEADS = (cx: number, cy: number, r: number) => {
  const s = r * 0.62;
  const head = (px: number, py: number, dx: number, dy: number) =>
    `M${px + dx * s * 0.75} ${py + dy * s * 0.75}L${px - dx * s * 0.35 - dy * s * 0.7} ${py - dy * s * 0.35 + dx * s * 0.7}L${px - dx * s * 0.35 + dy * s * 0.7} ${py - dy * s * 0.35 - dx * s * 0.7}Z`;
  const k = r * 0.707;
  return head(cx + k, cy - k, 0.707, 0.707) + head(cx - k, cy + k, -0.707, -0.707);
};

/* server-error */
/* A server unit: glass body, a light and a muted bar. */
const SRV_Unit = ({ x, y, w, h, light, bar }: { x: number; y: number; w: number; h: number; light: string; bar: number }) => (
  <>
    <rect x={x} y={y} width={w} height={h} rx={h * 0.26} {...glass} {...lineProps} />
    <circle cx={x + h * 0.45} cy={y + h / 2} r={h * 0.13} fill={light} />
    <rect x={x + h * 0.82} y={y + h / 2 - 3} width={bar} height="6" rx="3" fill={P.muted} />
  </>
);
/* Two arcs chasing each other around cx, cy, and their arrowheads. */
const SRV_REFRESH = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 0 1 ${r * 1.707} ${-r * 0.707}M${cx + r} ${cy}a${r} ${r} 0 0 1 ${-r * 1.707} ${r * 0.707}`;
const SRV_HEADS = (cx: number, cy: number, r: number) => {
  const s = r * 0.62;
  const head = (px: number, py: number, dx: number, dy: number) =>
    `M${px + dx * s * 0.75} ${py + dy * s * 0.75}L${px - dx * s * 0.35 - dy * s * 0.7} ${py - dy * s * 0.35 + dx * s * 0.7}L${px - dx * s * 0.35 + dy * s * 0.7} ${py - dy * s * 0.35 - dx * s * 0.7}Z`;
  const k = r * 0.707;
  return head(cx + k, cy - k, 0.707, 0.707) + head(cx - k, cy + k, -0.707, -0.707);
};

/* no-favorites */
const FAV_HEART = "M0 13c-11-7-16-12-16-18a8 8 0 0 1 16-2 8 8 0 0 1 16 2c0 6-5 11-16 18Z";
const FAV_RIBBON = "M130 30h28v52l-14-11-14 11Z";

/* inbox-zero */
const INBOX_TRAY = "M66 100l18-46h72l18 46v32a8 8 0 0 1-8 8H74a8 8 0 0 1-8-8Z";
const INBOX_FRONT = "M66 100h30l6 13h36l6-13h30v32a8 8 0 0 1-8 8H74a8 8 0 0 1-8-8Z";
const INBOX_MINI_TRAY = "M16 50l11-28h42l11 28v20a5 5 0 0 1-5 5H21a5 5 0 0 1-5-5Z";
const INBOX_MINI_FRONT = "M16 50h18l4 9h20l4-9h18v20a5 5 0 0 1-5 5H21a5 5 0 0 1-5-5Z";
const INBOX_MOON = "M3.1-9.5A10 10 0 1 0 9.6 2.9 8 8 0 0 1 3.1-9.5Z";

/* email-sent */
const SENT_PLANE_A = "M-61 3 61-45-1 17Z";
const SENT_PLANE_B = "M-1 17 61-45l-32 90Z";
const SENT_PLANE_C = "M-1 17l-6 26 18-15Z";
const SENT_FLAP = "M70 58h100a4 4 0 0 1 2.6 7l-46.6 40a9 9 0 0 1-12 0L67.4 65a4 4 0 0 1 2.6-7Z";

/* no-location */
const LOC_PIN = "M0-27a27 27 0 0 1 27 27c0 22-27 49-27 49S-27 22-27 0A27 27 0 0 1 0-27Z";

/* secure */
const SECURE_SHIELD = "M0-52l42 15v31c0 29-19 48-42 58-23-10-42-29-42-58V-37Z";

/* expired */
const EXP_LINK = "M-24-11h28a11 11 0 0 1 0 22h-28a11 11 0 0 1 0-22Z";

/* error */
const ERR_LEFT = "M68 42h54l-8 20 14 18-12 20 14 20-8 18H68a12 12 0 0 1-12-12V54a12 12 0 0 1 12-12Z";
const ERR_RIGHT = "M122 42h50a12 12 0 0 1 12 12v72a12 12 0 0 1-12 12h-50l8-18-14-20 12-20-14-18Z";
const ERR_CLOUD = "M88 128a24 24 0 0 1-3-47.8 34 34 0 0 1 65.6-7.2A28 28 0 0 1 152 128Z";

/* no-integrations */
const INT_LEFT = "M68 64h50v16a9 9 0 1 1 0 18v16H68Z";
const INT_RIGHT = "M118 64h50v50h-50V98a9 9 0 1 0 0-18Z";
const INT_PIECE = "M-25-25h50v16a9 9 0 1 1 0 18v16h-50Z";

export const scenes: Partial<Record<IllustrationName, IllustrationScene[]>> = {
  folder: [
    {
      label: "With files",
      draw: (g) => (
        <>
          <Backdrop ground={146} fill={g} />
          <path d={FOLDER_BACK} fill={g} />
          <g transform="rotate(-9 104 74)">
            <rect x="78" y="38" width="54" height="66" rx="5" fill={P.surface} {...lineProps} />
            <rect x="88" y="50" width="28" height="5" rx="2.5" fill={P.muted} />
            <rect x="88" y="60" width="34" height="5" rx="2.5" fill={P.muted} />
          </g>
          <g transform="rotate(8 138 74)">
            <rect x="110" y="40" width="54" height="66" rx="5" fill={P.surface} {...lineProps} />
            <rect x="120" y="52" width="20" height="16" rx="3" fill={P.b} />
            <rect x="120" y="74" width="30" height="5" rx="2.5" fill={P.muted} />
          </g>
          <path d={FOLDER_FRONT} {...glass} {...lineProps} />
          <rect x="104" y="100" width="32" height="6" rx="3" fill={P.b} />
        </>
      ),
      mini: (g) => (
        <>
          <path d={MINI_FOLDER_BACK} fill={g} />
          <g transform="rotate(-8 46 36)">
            <rect x="30" y="18" width="30" height="34" rx="3" fill={P.surface} {...ml} />
            <rect x="36" y="25" width="14" height="4" rx="2" fill={P.muted} />
          </g>
          <path d={MINI_FOLDER_FRONT} {...glass} {...ml} />
          <rect x="38" y="54" width="20" height="7" rx="3.5" fill={P.b} />
        </>
      ),
    },
    {
      label: "Stack of folders",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <path d={FOLDER_BACK} transform="translate(22 -18)" fill={P.b} fillOpacity="0.45" />
          <path d={FOLDER_BACK} transform="translate(11 -9)" fill={P.b} fillOpacity="0.8" />
          <path d={FOLDER_FRONT} transform="translate(11 -9)" fill={P.surface} {...lineProps} />
          <path d={FOLDER_BACK} fill={g} />
          <path d={FOLDER_FRONT} {...glass} {...lineProps} />
          <rect x="104" y="100" width="32" height="6" rx="3" fill={P.b} />
        </>
      ),
      mini: (g) => (
        <>
          <path d={MINI_FOLDER_BACK} transform="translate(8 -10)" fill={P.b} fillOpacity="0.5" />
          <path d={MINI_FOLDER_FRONT} transform="translate(8 -10)" fill={P.surface} {...ml} />
          <path d={MINI_FOLDER_BACK} transform="translate(-2 2)" fill={g} />
          <path d={MINI_FOLDER_FRONT} transform="translate(-2 2)" {...glass} {...ml} />
        </>
      ),
    },
    {
      label: "Searching a folder",
      draw: (g) => (
        <>
          <Backdrop ground={146} fill={g} />
          <g transform="translate(-14 0)">
            <path d={FOLDER_BACK} fill={g} />
            <rect x="82" y="58" width="76" height="52" rx="5" fill={P.surface} {...lineProps} />
            <rect x="92" y="68" width="40" height="5" rx="2.5" fill={P.muted} />
            <path d={FOLDER_FRONT} {...glass} {...lineProps} />
          </g>
          <path d="M178 128l14 14" stroke={g} strokeWidth="10" {...round} />
          <circle cx="164" cy="114" r="21" fill={P.surface} fillOpacity="0.8" stroke={g} strokeWidth="7" />
          <rect x="154" y="111" width="20" height="5" rx="2.5" fill={P.muted} />
        </>
      ),
      mini: (g) => (
        <>
          <g transform="translate(-8 -4)">
            <path d={MINI_FOLDER_BACK} fill={g} />
            <path d={MINI_FOLDER_FRONT} {...glass} {...ml} />
          </g>
          <path d="M74 74l8 8" stroke={g} strokeWidth="7" {...round} />
          <circle cx="66" cy="66" r="13" fill={P.surface} fillOpacity="0.85" stroke={g} strokeWidth="5" />
        </>
      ),
    },
    {
      label: "New folder",
      draw: (g) => (
        <>
          <Backdrop ground={146} fill={g} />
          <path d={FOLDER_BACK} fill={g} />
          <path d={FOLDER_FRONT} {...glass} {...lineProps} />
          <rect x="104" y="100" width="32" height="6" rx="3" fill={P.b} />
          <Badge x={178} y={62} r={17} fill={g}>
            <path d="M178 54v16M170 62h16" stroke={P.on} strokeWidth="4.5" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <g transform="translate(-4 4)">
            <path d={MINI_FOLDER_BACK} fill={g} />
            <path d={MINI_FOLDER_FRONT} {...glass} {...ml} />
          </g>
          <Badge x={72} y={26} r={12} fill={g}>
            <path d="M72 20v12M66 26h12" stroke={P.on} strokeWidth="4" {...round} />
          </Badge>
        </>
      ),
    },
    {
      label: "Locked folder",
      draw: (g) => (
        <>
          <Backdrop ground={146} fill={g} />
          <path d={FOLDER_BACK} fill={g} />
          <path d={FOLDER_FRONT} {...glass} {...lineProps} />
          <path d="M163 116v-8a9 9 0 0 1 18 0v8" stroke={P.ink} strokeWidth="5" {...round} />
          <rect x="156" y="113" width="32" height="26" rx="7" fill={g} stroke={P.surface} strokeWidth="3" />
          <circle cx="172" cy="124" r="3.5" fill={P.on} />
          <rect x="170.5" y="125" width="3" height="7" rx="1.5" fill={P.on} />
        </>
      ),
      mini: (g) => (
        <>
          <g transform="translate(-6 -2)">
            <path d={MINI_FOLDER_BACK} fill={g} />
            <path d={MINI_FOLDER_FRONT} {...glass} {...ml} />
          </g>
          <path d="M65 66v-6a6 6 0 0 1 12 0v6" stroke={P.ink} strokeWidth="4" {...round} />
          <rect x="59" y="63" width="24" height="20" rx="5" fill={g} stroke={P.surface} strokeWidth="2.5" />
          <circle cx="71" cy="73" r="3" fill={P.on} />
        </>
      ),
    },
  ],
  "no-results": [
    {
      label: "Empty search bar",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="44" y="50" width="152" height="36" rx="18" {...glass} {...lineProps} />
          <circle cx="66" cy="66" r="7" stroke={g} strokeWidth="3.5" />
          <path d="M71 71l5 5" stroke={g} strokeWidth="3.5" {...round} />
          <rect x="86" y="59" width="3" height="18" rx="1.5" fill={P.a} />
          {[104, 126].map((y, i) => (
            <rect key={y} x="60" y={y} width={[120, 84][i]} height="12" rx="6" stroke={P.ink} strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="3 3" />
          ))}
        </>
      ),
      mini: (g) => (
        <>
          <rect x="10" y="32" width="76" height="30" rx="15" {...glass} {...ml} />
          <circle cx="27" cy="46" r="6" stroke={g} strokeWidth="3.5" />
          <path d="M31 50l5 5" stroke={g} strokeWidth="3.5" {...round} />
          <rect x="44" y="38" width="3.5" height="16" rx="1.75" fill={P.a} />
        </>
      ),
    },
    {
      label: "Nothing in the list",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="56" y="40" width="112" height="100" rx="12" {...glass} {...lineProps} />
          {[58, 80, 102].map((y) => (
            <React.Fragment key={y}>
              <circle cx="76" cy={y + 6} r="6" stroke={P.ink} strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="2.5 2.5" />
              <rect x="90" y={y} width="62" height="12" rx="6" stroke={P.ink} strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="3 3" />
            </React.Fragment>
          ))}
          <path d="M176 128l16 16" stroke={g} strokeWidth="10" {...round} />
          <circle cx="160" cy="112" r="22" fill={P.soft} stroke={g} strokeWidth="7" />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="14" y="18" width="56" height="60" rx="9" {...glass} {...ml} />
          <rect x="24" y="30" width="34" height="8" rx="4" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="3 3" />
          <rect x="24" y="46" width="24" height="8" rx="4" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="3 3" />
          <path d="M74 74l9 9" stroke={g} strokeWidth="7" {...round} />
          <circle cx="65" cy="65" r="13" fill={P.surface} fillOpacity="0.85" stroke={g} strokeWidth="5" />
        </>
      ),
    },
    {
      label: "Filter left nothing",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <circle cx="96" cy="34" r="6" fill={P.b} />
          <circle cx="120" cy="28" r="6" fill={P.a} fillOpacity="0.6" />
          <circle cx="144" cy="36" r="6" fill={P.b} />
          <path d="M72 50h96a4 4 0 0 1 3 6.6L134 98v26a4 4 0 0 1-2.2 3.6l-16 8A4 4 0 0 1 110 132V98L69 56.6A4 4 0 0 1 72 50Z" fill={g} />
          <path d="M84 60h72" stroke={P.on} strokeOpacity="0.4" strokeWidth="4" {...round} />
          <circle cx="156" cy="128" r="9" stroke={P.ink} strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="3 3" />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M20 22h56a3 3 0 0 1 2.2 5L56 52v18a3 3 0 0 1-1.7 2.7l-10 5A3 3 0 0 1 40 75V52L17.8 27A3 3 0 0 1 20 22Z" fill={g} />
          <path d="M28 30h40" stroke={P.on} strokeOpacity="0.4" strokeWidth="3.5" {...round} />
        </>
      ),
    },
    {
      label: "Not sure what to find",
      draw: (g) => (
        <>
          <Backdrop ground={152} fill={g} />
          <rect x="62" y="40" width="96" height="100" rx="12" {...glass} {...lineProps} />
          <rect x="76" y="58" width="44" height="6" rx="3" fill={P.muted} />
          <rect x="76" y="72" width="60" height="6" rx="3" fill={P.muted} />
          <rect x="76" y="86" width="32" height="6" rx="3" fill={P.muted} />
          <Badge x={160} y={114} r={22} fill={g}>
            <path d="M153 108a7.5 7.5 0 1 1 10.5 6.9c-2.3 1-3.5 2.8-3.5 5.1" stroke={P.on} strokeWidth="4.5" {...round} />
            <circle cx="160" cy="127" r="2.8" fill={P.on} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <rect x="16" y="14" width="46" height="58" rx="8" {...glass} {...ml} />
          <rect x="25" y="26" width="24" height="5" rx="2.5" fill={P.muted} />
          <rect x="25" y="36" width="18" height="5" rx="2.5" fill={P.muted} />
          <Badge x={64} y={64} r={17} fill={g}>
            <path d="M58.5 59a6 6 0 1 1 8.5 5.4c-1.8.9-2.8 2.2-2.8 4" stroke={P.on} strokeWidth="4" {...round} />
            <circle cx="64.2" cy="74" r="2.3" fill={P.on} />
          </Badge>
        </>
      ),
    },
    {
      label: "Looking far",
      draw: (g) => (
        <>
          <Backdrop ground={148} groundRx={44} fill={g} />
          <rect x="112" y="78" width="16" height="14" rx="4" fill={P.ink} />
          <circle cx="94" cy="98" r="26" fill={g} />
          <circle cx="146" cy="98" r="26" fill={g} />
          <circle cx="94" cy="98" r="15" fill={P.surface} fillOpacity="0.8" stroke={P.on} strokeOpacity="0.5" strokeWidth="2" />
          <circle cx="146" cy="98" r="15" fill={P.surface} fillOpacity="0.8" stroke={P.on} strokeOpacity="0.5" strokeWidth="2" />
          <path d="M88 92a8 8 0 0 1 8-6M140 92a8 8 0 0 1 8-6" stroke={P.b} strokeWidth="3" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="42" y="34" width="12" height="10" rx="3" fill={P.ink} />
          <circle cx="31" cy="52" r="18" fill={g} />
          <circle cx="65" cy="52" r="18" fill={g} />
          <circle cx="31" cy="52" r="10" fill={P.surface} fillOpacity="0.85" />
          <circle cx="65" cy="52" r="10" fill={P.surface} fillOpacity="0.85" />
        </>
      ),
    },
  ],
  "no-messages": [
    {
      label: "Typing",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <path d={NOMSG_bubble(64, 40, 80, 44, 16)} {...glass} {...lineProps} />
          {[84, 104, 124].map((x, i) => (
            <circle key={x} cx={x} cy={i === 1 ? 59 : 62} r="6" fill={P.a} fillOpacity={[1, 0.65, 0.35][i]} />
          ))}
          <rect x="50" y="104" width="140" height="32" rx="16" {...glass} {...lineProps} />
          <rect x="66" y="117" width="42" height="6" rx="3" fill={P.muted} />
          <rect x="113" y="112" width="3" height="16" rx="1.5" fill={P.a} />
          <circle cx="172" cy="120" r="12" fill={g} />
          <path d="M172 126v-12M167 119l5-5 5 5" stroke={P.on} strokeWidth="3" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <path d={NOMSG_MINI} {...glass} {...ml} />
          {[34, 48, 62].map((x, i) => (
            <circle key={x} cx={x} cy={i === 1 ? 41 : 45} r="5" fill={i === 0 ? g : P.a} fillOpacity={[1, 0.65, 0.35][i]} />
          ))}
        </>
      ),
    },
    {
      label: "Message sent",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <g transform="translate(240 0) scale(-1 1)">
            <path d={NOMSG_bubble(66, 46, 108, 62, 16)} fill={g} />
          </g>
          <rect x="84" y="64" width="60" height="7" rx="3.5" fill={P.on} fillOpacity="0.7" />
          <rect x="84" y="80" width="40" height="7" rx="3.5" fill={P.on} fillOpacity="0.4" />
          <rect x="96" y="129" width="28" height="5" rx="2.5" fill={P.muted} />
          <path d="M130 131l5 5 10-11M142 135l1 1 10-11" stroke={P.a} strokeWidth="3.5" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <g transform="translate(96 0) scale(-1 1)">
            <path d={NOMSG_MINI} fill={g} />
          </g>
          <path d="M29 44l6 6 11-12M45 49l1 1 11-12" stroke={P.on} strokeWidth="4.5" {...round} />
        </>
      ),
    },
    {
      label: "New message",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <path d="M66 80l54-36 54 36Z" fill={P.b} />
          <rect x="84" y="50" width="72" height="62" rx="5" fill={P.surface} {...lineProps} />
          <rect x="96" y="62" width="34" height="6" rx="3" fill={P.muted} />
          <rect x="96" y="74" width="48" height="6" rx="3" fill={P.muted} />
          <path d="M66 82l54 32 54-32v50a8 8 0 0 1-8 8H74a8 8 0 0 1-8-8Z" fill={g} />
          <path d="M70 134l36-26M170 134l-36-26" stroke={P.on} strokeOpacity="0.4" strokeWidth="3" {...round} />
          <Badge x={174} y={64} r={14} fill={g}>
            <path d="M171 59l4-3v16" stroke={P.on} strokeWidth="3.5" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <path d="M16 40l32-22 32 22Z" fill={P.b} />
          <rect x="26" y="24" width="44" height="34" rx="3" fill={P.surface} {...ml} />
          <rect x="33" y="32" width="22" height="5" rx="2.5" fill={P.muted} />
          <path d="M16 42l32 20 32-20v28a5 5 0 0 1-5 5H21a5 5 0 0 1-5-5Z" fill={g} />
        </>
      ),
    },
    {
      label: "Start a chat",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <path d={NOMSG_bubble(56, 48, 112, 70, 18)} {...glass} {...lineProps} />
          <rect x="76" y="68" width="66" height="10" rx="5" stroke={P.ink} strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="3 3" />
          <rect x="76" y="88" width="42" height="10" rx="5" stroke={P.ink} strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="3 3" />
          <Badge x={168} y={118} r={20} fill={g}>
            <path d="M168 109v18M159 118h18" stroke={P.on} strokeWidth="5" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <path d={NOMSG_MINI} transform="translate(-4 -4)" {...glass} {...ml} />
          <Badge x={66} y={64} r={15} fill={g}>
            <path d="M66 57v14M59 64h14" stroke={P.on} strokeWidth="4.5" {...round} />
          </Badge>
        </>
      ),
    },
    {
      label: "Muted chat",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <path d={NOMSG_bubble(58, 46, 100, 66, 16)} {...glass} {...lineProps} />
          <rect x="76" y="64" width="54" height="6" rx="3" fill={P.muted} />
          <rect x="76" y="78" width="64" height="6" rx="3" fill={P.muted} />
          <rect x="76" y="92" width="34" height="6" rx="3" fill={P.muted} />
          <Badge x={164} y={112} r={22} fill={g}>
            <g transform="translate(164 112) scale(0.95)">
              <path d={NOMSG_BELL} fill={P.on} />
              <circle cx="0" cy="13" r="3.5" fill={P.on} />
            </g>
            <path d="M151 99l26 26" stroke={g} strokeWidth="7" {...round} />
            <path d="M151 99l26 26" stroke={P.on} strokeWidth="3" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <path d={NOMSG_MINI} fill={g} />
          <g transform="translate(48 45) scale(0.95)">
            <path d={NOMSG_BELL} fill={P.on} />
            <circle cx="0" cy="13" r="3.5" fill={P.on} />
          </g>
          <path d="M35 31l26 26" stroke={g} strokeWidth="7" {...round} />
          <path d="M35 31l26 26" stroke={P.on} strokeWidth="3" {...round} />
        </>
      ),
    },
  ],
  "empty": [
    {
      label: "Box with items",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <path d={EMPTY_INSIDE} fill={P.muted} {...lineProps} {...round} />
          <g transform="rotate(-12 104 76)">
            <rect x="84" y="44" width="40" height="52" rx="5" fill={P.surface} {...lineProps} />
            <rect x="92" y="54" width="20" height="5" rx="2.5" fill={P.muted} />
            <rect x="92" y="64" width="24" height="5" rx="2.5" fill={P.muted} />
          </g>
          <circle cx="144" cy="78" r="16" fill={P.b} />
          <circle cx="139" cy="73" r="4" fill={P.on} fillOpacity="0.6" />
          <path d={EMPTY_FLAP_L} fill={P.surface} {...lineProps} {...round} />
          <path d={EMPTY_FLAP_R} fill={P.surface} {...lineProps} {...round} />
          <path d={EMPTY_FRONT} fill={g} />
          <rect x="80" y="104" width="30" height="6" rx="3" fill={P.on} fillOpacity="0.6" />
        </>
      ),
      mini: (g) => (
        <>
          <path d={EMPTY_M_INSIDE} fill={P.muted} {...ml} {...round} />
          <g transform="rotate(-12 40 34)">
            <rect x="30" y="16" width="22" height="30" rx="3" fill={P.surface} {...ml} />
          </g>
          <circle cx="60" cy="38" r="9" fill={P.b} />
          <path d={EMPTY_M_FLAP_L} fill={P.surface} {...ml} {...round} />
          <path d={EMPTY_M_FLAP_R} fill={P.surface} {...ml} {...round} />
          <path d={EMPTY_M_FRONT} fill={g} />
        </>
      ),
    },
    {
      label: "Closed box",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <path d={EMPTY_lid(68, 92, 104, 12, 22)} {...glass} {...lineProps} {...round} />
          <path d={EMPTY_tape(120, 92, 22, 8)} fill={P.b} />
          <path d={EMPTY_FRONT} fill={g} />
          <rect x="112" y="92" width="16" height="20" fill={P.b} />
          <rect x="136" y="118" width="24" height="14" rx="3" fill={P.on} fillOpacity="0.6" />
          <rect x="80" y="124" width="22" height="6" rx="3" fill={P.on} fillOpacity="0.35" />
        </>
      ),
      mini: (g) => (
        <>
          <path d={EMPTY_lid(20, 46, 56, 7, 14)} {...glass} {...ml} {...round} />
          <path d={EMPTY_tape(48, 46, 14, 5)} fill={P.b} />
          <path d={EMPTY_front(20, 46, 56, 30, 5)} fill={g} />
          <rect x="43" y="46" width="10" height="13" fill={P.b} />
        </>
      ),
    },
    {
      label: "Stack of boxes",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          {[60, 122].map((x) => (
            <React.Fragment key={x}>
              <path d={EMPTY_lid(x, 108, 58, 6, 12)} {...glass} {...lineProps} {...round} />
              <path d={EMPTY_tape(x + 29, 108, 12, 5)} fill={P.b} />
              <path d={EMPTY_front(x, 108, 58, 34, 5)} fill={g} />
              <rect x={x + 8} y="128" width="16" height="5" rx="2.5" fill={P.on} fillOpacity="0.6" />
            </React.Fragment>
          ))}
          <g transform="rotate(-4 120 90)">
            <path d={EMPTY_lid(90, 78, 60, 6, 13)} {...glass} {...lineProps} {...round} />
            <path d={EMPTY_tape(120, 78, 13, 5)} fill={P.b} />
            <path d={EMPTY_front(90, 78, 60, 30, 5)} fill={P.b} />
            <rect x="98" y="96" width="16" height="5" rx="2.5" fill={P.on} fillOpacity="0.7" />
          </g>
        </>
      ),
      mini: (g) => (
        <>
          <path d={EMPTY_lid(16, 54, 64, 6, 10)} {...glass} {...ml} {...round} />
          <path d={EMPTY_front(16, 54, 64, 24, 5)} fill={g} />
          <g transform="rotate(-5 48 40)">
            <path d={EMPTY_lid(30, 34, 36, 5, 9)} {...glass} {...ml} {...round} />
            <path d={EMPTY_front(30, 34, 36, 18, 4)} fill={P.b} />
          </g>
        </>
      ),
    },
    {
      label: "Add first item",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <rect x="102" y="26" width="36" height="36" rx="8" stroke={P.ink} strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="3 3" />
          <path d="M120 66v10M115 72l5 5 5-5" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" {...round} />
          <path d={EMPTY_INSIDE} fill={P.muted} {...lineProps} {...round} />
          <path d={EMPTY_FLAP_L} fill={P.surface} {...lineProps} {...round} />
          <path d={EMPTY_FLAP_R} fill={P.surface} {...lineProps} {...round} />
          <path d={EMPTY_FRONT} fill={g} />
          <Badge x={170} y={134} r={17} fill={g}>
            <path d="M170 126v16M162 134h16" stroke={P.on} strokeWidth="4.5" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <g transform="translate(-4 2)">
            <path d={EMPTY_M_INSIDE} fill={P.muted} {...ml} {...round} />
            <path d={EMPTY_M_FLAP_L} fill={P.surface} {...ml} {...round} />
            <path d={EMPTY_M_FLAP_R} fill={P.surface} {...ml} {...round} />
            <path d={EMPTY_M_FRONT} fill={g} />
          </g>
          <Badge x={68} y={70} r={13} fill={g}>
            <path d="M68 64v12M62 70h12" stroke={P.on} strokeWidth="4" {...round} />
          </Badge>
        </>
      ),
    },
    {
      label: "Looking inside",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <g transform="translate(-16 0)">
            <path d={EMPTY_INSIDE} fill={P.muted} {...lineProps} {...round} />
            <path d={EMPTY_FLAP_L} fill={P.surface} {...lineProps} {...round} />
            <path d={EMPTY_FLAP_R} fill={P.surface} {...lineProps} {...round} />
            <path d={EMPTY_FRONT} fill={g} />
            <rect x="80" y="104" width="30" height="6" rx="3" fill={P.on} fillOpacity="0.6" />
          </g>
          <path d="M176 92l14 14" stroke={g} strokeWidth="10" {...round} />
          <circle cx="162" cy="78" r="21" fill={P.surface} fillOpacity="0.8" stroke={g} strokeWidth="7" />
          <path d="M152 72a12 12 0 0 1 8-6" stroke={P.b} strokeWidth="3" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <g transform="translate(-6 4)">
            <path d={EMPTY_M_INSIDE} fill={P.muted} {...ml} {...round} />
            <path d={EMPTY_M_FLAP_L} fill={P.surface} {...ml} {...round} />
            <path d={EMPTY_M_FLAP_R} fill={P.surface} {...ml} {...round} />
            <path d={EMPTY_M_FRONT} fill={g} />
          </g>
          <path d="M74 48l8 8" stroke={g} strokeWidth="7" {...round} />
          <circle cx="66" cy="40" r="13" fill={P.surface} fillOpacity="0.85" stroke={g} strokeWidth="5" />
        </>
      ),
    },
  ],
  "no-events": [
    {
      label: "Empty day",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="62" y="36" width="116" height="106" rx="12" {...glass} {...lineProps} />
          {Array.from({ length: 8 }, (_, i) => {
            const t = (Math.PI / 4) * i;
            return <path key={i} d={`M${84 + Math.cos(t) * 13} ${58 + Math.sin(t) * 13}L${84 + Math.cos(t) * 16} ${58 + Math.sin(t) * 16}`} stroke={P.b} strokeWidth="3" {...round} />;
          })}
          <circle cx="84" cy="58" r="9" fill={g} />
          <rect x="104" y="52" width="40" height="6" rx="3" fill={P.muted} />
          <rect x="104" y="62" width="24" height="5" rx="2.5" fill={P.muted} />
          {[86, 106, 126].map((y) => (
            <React.Fragment key={y}>
              <rect x="74" y={y - 2.5} width="14" height="5" rx="2.5" fill={P.muted} />
              <path d={`M96 ${y}H166`} stroke={P.line} strokeWidth="1.5" />
            </React.Fragment>
          ))}
          <rect x="100" y="91" width="62" height="12" rx="6" stroke={P.a} strokeWidth="1.5" strokeDasharray="3 3" />
          <path d={sparkle(170, 34, 7)} fill={P.b} />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="18" y="16" width="60" height="64" rx="10" {...glass} {...ml} />
          <circle cx="32" cy="30" r="7" fill={g} />
          <rect x="44" y="27" width="24" height="6" rx="3" fill={P.muted} />
          <path d="M28 48H68M28 64H68" stroke={P.line} strokeWidth="2" />
          <rect x="28" y="51" width="40" height="10" rx="5" stroke={P.a} strokeWidth="2" strokeDasharray="3 3" />
        </>
      ),
    },
    {
      label: "New event",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          {NOEVT_cal(g, 60, 44, 112, 98, 12, 22, 2)}
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3, 4].map((c) => (
              <rect key={`${r}${c}`} x={74 + c * 18} y={78 + r * 18} width="12" height="10" rx="3" fill={P.muted} />
            )),
          )}
          <Badge x={172} y={128} r={19} fill={g}>
            <path d="M172 119v18M163 128h18" stroke={P.on} strokeWidth="5" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          {NOEVT_cal(g, 14, 22, 54, 52, 9, 15, 2.5)}
          <rect x="24" y="46" width="12" height="9" rx="3" fill={P.muted} />
          <rect x="40" y="46" width="12" height="9" rx="3" fill={P.muted} />
          <rect x="24" y="59" width="12" height="9" rx="3" fill={P.muted} />
          <Badge x={67} y={68} r={14} fill={g}>
            <path d="M67 61v14M60 68h14" stroke={P.on} strokeWidth="4.5" {...round} />
          </Badge>
        </>
      ),
    },
    {
      label: "Reminder set",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <g transform="rotate(-8 96 92)">
            {NOEVT_cal(g, 54, 54, 84, 78, 10, 18, 2)}
            {[0, 1].map((r) =>
              [0, 1, 2].map((c) => (
                <rect key={`${r}${c}`} x={66 + c * 22} y={84 + r * 20} width="14" height="10" rx="3" fill={P.muted} />
              )),
            )}
          </g>
          <g transform="translate(154 92) scale(2.6)">
            <path d={NOEVT_BELL} fill={g} />
            <circle cx="0" cy="13" r="3.5" fill={P.b} />
            <path d="M-3.5 -8a7 7 0 0 0-3 4" stroke={P.on} strokeOpacity="0.6" strokeWidth="1.5" {...round} />
          </g>
          <path d="M186 64a18 18 0 0 1 6 14M194 56a28 28 0 0 1 8 22" stroke={P.b} strokeWidth="4" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <g transform="translate(46 48) scale(2.2)">
            <path d={NOEVT_BELL} fill={g} />
            <circle cx="0" cy="13" r="3.5" fill={P.b} />
          </g>
          <path d="M72 28a14 14 0 0 1 5 11M22 39a14 14 0 0 1 5-11" stroke={P.b} strokeWidth="4" {...round} />
        </>
      ),
    },
    {
      label: "Event cancelled",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="54" y="54" width="120" height="72" rx="12" {...glass} {...lineProps} />
          <path d="M66 54h4v72h-4a12 12 0 0 1-12-12V66a12 12 0 0 1 12-12Z" fill={g} />
          <rect x="84" y="70" width="64" height="7" rx="3.5" fill={P.muted} />
          <path d="M80 73.5h72" stroke={P.ink} strokeWidth="2.5" {...round} />
          <circle cx="89" cy="96" r="6" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" />
          <path d="M89 93v3l2 2" stroke={P.ink} strokeOpacity="0.55" strokeWidth="1.5" {...round} />
          <rect x="100" y="93" width="34" height="6" rx="3" fill={P.muted} />
          <rect x="84" y="108" width="24" height="6" rx="3" fill={P.muted} />
          <Badge x={172} y={124} r={19} fill={g}>
            <path d="M165 117l14 14M179 117l-14 14" stroke={P.on} strokeWidth="4.5" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <rect x="12" y="24" width="62" height="42" rx="9" {...glass} {...ml} />
          <path d="M21 24h3v42h-3a9 9 0 0 1-9-9V33a9 9 0 0 1 9-9Z" fill={g} />
          <rect x="32" y="34" width="32" height="6" rx="3" fill={P.muted} />
          <rect x="32" y="47" width="20" height="6" rx="3" fill={P.muted} />
          <Badge x={68} y={66} r={14} fill={g}>
            <path d="M63 61l10 10M73 61l-10 10" stroke={P.on} strokeWidth="4" {...round} />
          </Badge>
        </>
      ),
    },
    {
      label: "Pick a date",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          {NOEVT_cal(g, 64, 44, 112, 98, 12, 22, 2)}
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3, 4].map((c) =>
              r === 1 && c === 3 ? null : (
                <rect key={`${r}${c}`} x={78 + c * 18} y={78 + r * 18} width="12" height="10" rx="3" fill={P.muted} />
              ),
            ),
          )}
          <rect x="129" y="91" width="18" height="16" rx="5" fill={g} />
          <circle cx="138" cy="99" r="2.5" fill={P.on} />
          <g transform="translate(144 104)">
            <path d={NOEVT_CURSOR} fill={P.surface} stroke={P.ink} strokeWidth="2" {...round} />
          </g>
        </>
      ),
      mini: (g) => (
        <>
          {NOEVT_cal(g, 16, 22, 58, 54, 9, 15, 2.5)}
          <rect x="26" y="46" width="12" height="9" rx="3" fill={P.muted} />
          <rect x="26" y="60" width="12" height="9" rx="3" fill={P.muted} />
          <rect x="42" y="45" width="18" height="16" rx="4.5" fill={g} />
          <g transform="translate(54 56) scale(1.15)">
            <path d={NOEVT_CURSOR} fill={P.surface} stroke={P.ink} strokeWidth="2" {...round} />
          </g>
        </>
      ),
    },
  ],
  "not-found": [
    {
      label: "Broken link",
      draw: (g) => (
        <>
          <Backdrop ground={146} fill={g} />
          <g transform="translate(93 104) rotate(-30)">
            <rect x="-29" y="-14" width="58" height="28" rx="14" stroke={g} strokeWidth="9" />
          </g>
          <g transform="translate(151 70) rotate(-30)">
            <rect x="-29" y="-14" width="58" height="28" rx="14" stroke={g} strokeWidth="9" />
          </g>
          <path d={NOTFOUND_sparks(122, 87, -30, 11, 20)} stroke={P.b} strokeWidth="4" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <g transform="translate(31 60) rotate(-30)">
            <rect x="-19" y="-10" width="38" height="20" rx="10" stroke={g} strokeWidth="7" />
          </g>
          <g transform="translate(65 36) rotate(-30)">
            <rect x="-19" y="-10" width="38" height="20" rx="10" stroke={g} strokeWidth="7" />
          </g>
          <path d={NOTFOUND_sparks(48, 48, -30, 8, 14)} stroke={P.b} strokeWidth="3.5" {...round} />
        </>
      ),
    },
    {
      label: "Wrong turn",
      draw: (g) => (
        <>
          <Backdrop ground={146} groundRx={44} fill={g} />
          <rect x="116" y="44" width="8" height="102" rx="4" fill={P.ink} />
          <path d="M78 54h76l14 14-14 14H78a6 6 0 0 1-6-6V60a6 6 0 0 1 6-6Z" fill={g} />
          <rect x="84" y="65" width="44" height="6" rx="3" fill={P.on} fillOpacity="0.7" />
          <path d="M164 92H88l-14 14 14 14h76a6 6 0 0 0 6-6V98a6 6 0 0 0-6-6Z" {...glass} {...lineProps} />
          <rect x="104" y="103" width="50" height="6" rx="3" fill={P.muted} />
          <g transform="translate(184 46)">
            <path d={NOTFOUND_Q} stroke={P.b} strokeWidth="4" {...round} />
            <circle cx="0" cy="13" r="2.6" fill={P.b} />
          </g>
        </>
      ),
      mini: (g) => (
        <>
          <rect x="44" y="18" width="8" height="64" rx="4" fill={P.ink} />
          <path d="M22 24h46l10 10-10 10H22a4 4 0 0 1-4-4V28a4 4 0 0 1 4-4Z" fill={g} />
          <path d="M72 50H30l-10 10 10 10h42a4 4 0 0 0 4-4V54a4 4 0 0 0-4-4Z" {...glass} {...ml} />
        </>
      ),
    },
    {
      label: "Missing page",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <rect x="52" y="40" width="136" height="100" rx="12" {...glass} {...lineProps} />
          <path d="M64 40h112a12 12 0 0 1 12 12v8H52v-8a12 12 0 0 1 12-12Z" fill={g} />
          {[64, 74, 84].map((x) => (
            <circle key={x} cx={x} cy="50" r="3" fill={P.on} fillOpacity="0.7" />
          ))}
          <rect x="96" y="46" width="76" height="8" rx="4" fill={P.on} fillOpacity="0.35" />
          <rect x="68" y="74" width="48" height="50" rx="6" stroke={P.ink} strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="3 3" />
          <rect x="126" y="76" width="46" height="8" rx="4" stroke={P.ink} strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="3 3" />
          <rect x="126" y="92" width="32" height="8" rx="4" stroke={P.ink} strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="3 3" />
          <Badge x={176} y={124} r={20} fill={g}>
            <g transform="translate(176 122)">
              <path d={NOTFOUND_Q} stroke={P.on} strokeWidth="4.5" {...round} />
              <circle cx="0" cy="13" r="2.8" fill={P.on} />
            </g>
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <rect x="12" y="20" width="64" height="54" rx="9" {...glass} {...ml} />
          <path d="M21 20h46a9 9 0 0 1 9 9v5H12v-5a9 9 0 0 1 9-9Z" fill={g} />
          <rect x="22" y="44" width="24" height="20" rx="4" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="3 3" />
          <Badge x={68} y={68} r={14} fill={g}>
            <g transform="translate(68 66.5) scale(0.75)">
              <path d={NOTFOUND_Q} stroke={P.on} strokeWidth="5" {...round} />
              <circle cx="0" cy="13" r="3.2" fill={P.on} />
            </g>
          </Badge>
        </>
      ),
    },
    {
      label: "Rocket off course",
      draw: (g) => (
        <>
          <Backdrop ground={0} fill={g} />
          <path d="M152 118c6 10 34 14 38 0s-14-18-20-6 6 26 32 26" stroke={P.ink} strokeOpacity="0.5" strokeWidth="2" strokeDasharray="4 5" {...round} />
          <circle cx="178" cy="46" r="12" fill={P.b} />
          <ellipse cx="178" cy="46" rx="20" ry="5" transform="rotate(-20 178 46)" stroke={P.a} strokeWidth="2" />
          <g transform="translate(112 82) rotate(-50) scale(1.2)">
            <path d="M-8 25Q0 58 8 25Z" fill={P.b} />
            <path d="M-4 25Q0 42 4 25Z" fill={P.on} fillOpacity="0.8" />
            <path d="M-12 2-26 20v8l14-8ZM12 2l14 18v8l-14-8Z" fill={P.b} />
            <path d={NOTFOUND_ROCKET} fill={g} />
            <rect x="-9" y="19" width="18" height="6" rx="2" fill={P.ink} />
            <circle cx="0" cy="-10" r="7" fill={P.surface} stroke={P.on} strokeOpacity="0.6" strokeWidth="2.5" />
          </g>
        </>
      ),
      mini: (g) => (
        <>
          <g transform="translate(46 50) rotate(-55) scale(0.95)">
            <path d="M-7 22Q0 46 7 22Z" fill={P.b} />
            <path d="M-12 2-26 20v8l14-8ZM12 2l14 18v8l-14-8Z" fill={P.b} />
            <path d={NOTFOUND_ROCKET} fill={g} />
            <circle cx="0" cy="-10" r="7" fill={P.surface} />
          </g>
        </>
      ),
    },
    {
      label: "Lost on the map",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <path d="M56 54l32-10 32 10 32-10 32 10v80l-32-10-32 10-32-10-32 10Z" {...glass} {...lineProps} {...round} />
          <path d="M88 44v80l32 10V54ZM152 44v80l32 10V54Z" fill={P.muted} fillOpacity="0.6" />
          <path d="M66 118c14-10 26 6 40-6s14-30 30-26" stroke={P.a} strokeWidth="3" strokeDasharray="5 5" {...round} />
          <path d="M138 102l10 10M148 102l-10 10" stroke={P.ink} strokeWidth="3.5" {...round} />
          <g transform="translate(158 96)">
            <path d={NOTFOUND_PIN} fill={g} />
            <g transform="translate(0 -29) scale(0.8)">
              <path d={NOTFOUND_Q} stroke={P.on} strokeWidth="4.5" {...round} />
              <circle cx="0" cy="13" r="2.8" fill={P.on} />
            </g>
          </g>
        </>
      ),
      mini: (g) => (
        <>
          <path d="M14 36l22-7 22 7 22-7v48l-22 7-22-7-22 7Z" {...glass} {...ml} {...round} />
          <path d="M36 29v48l22 7V36Z" fill={P.muted} fillOpacity="0.6" />
          <g transform="translate(58 62) scale(0.95)">
            <path d={NOTFOUND_PIN} fill={g} />
            <g transform="translate(0 -29) scale(0.8)">
              <path d={NOTFOUND_Q} stroke={P.on} strokeWidth="5" {...round} />
              <circle cx="0" cy="13" r="3" fill={P.on} />
            </g>
          </g>
        </>
      ),
    },
  ],
  "no-connection": [
    {
      label: "Lost connection",
      draw: (g) => (
        <>
          <Backdrop ground={146} fill={g} />
          <rect x="44" y="68" width="68" height="48" rx="7" {...glass} {...lineProps} />
          <rect x="54" y="80" width="30" height="6" rx="3" fill={P.muted} />
          <rect x="54" y="92" width="44" height="6" rx="3" fill={P.muted} />
          <path d="M36 118h84l-5 9H41Z" fill={P.surface} {...lineProps} {...round} />
          <path d="M120 96h40" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="4 4" {...round} />
          <circle cx="182" cy="96" r="24" fill={g} />
          <ellipse cx="182" cy="96" rx="10" ry="24" stroke={P.on} strokeOpacity="0.45" strokeWidth="2" />
          <path d="M158 96h48M162 84h40M162 108h40" stroke={P.on} strokeOpacity="0.45" strokeWidth="2" />
          <Badge x={139} y={96} r={12} fill={g}>
            <path d="M134.5 91.5l9 9M143.5 91.5l-9 9" stroke={P.on} strokeWidth="3.5" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <circle cx="44" cy="44" r="26" fill={g} />
          <ellipse cx="44" cy="44" rx="11" ry="26" stroke={P.on} strokeOpacity="0.45" strokeWidth="2.5" />
          <path d="M18 44h52M22 31h44M22 57h44" stroke={P.on} strokeOpacity="0.45" strokeWidth="2.5" />
          <Badge x={68} y={68} r={14} fill={g}>
            <path d="M63 63l10 10M73 63l-10 10" stroke={P.on} strokeWidth="4" {...round} />
          </Badge>
        </>
      ),
    },
    {
      label: "Unplugged",
      draw: (g) => (
        <>
          <Backdrop ground={146} fill={g} />
          <path d="M30 132c26 0 26-36 48-36" stroke={P.ink} strokeWidth="6" {...round} />
          <path d="M184 96c22 0 22 34 38 34" stroke={P.ink} strokeWidth="6" {...round} />
          <rect x="104" y="86" width="16" height="6" rx="3" fill={P.ink} />
          <rect x="104" y="100" width="16" height="6" rx="3" fill={P.ink} />
          <rect x="74" y="88" width="10" height="16" rx="3" fill={P.b} />
          <rect x="80" y="76" width="28" height="40" rx="9" fill={g} />
          <rect x="88" y="86" width="5" height="20" rx="2.5" fill={P.on} fillOpacity="0.4" />
          <rect x="146" y="74" width="40" height="44" rx="11" {...glass} {...lineProps} />
          <rect x="142" y="86" width="10" height="6" rx="3" fill={P.ink} />
          <rect x="142" y="100" width="10" height="6" rx="3" fill={P.ink} />
          <path d="M131 72v8M131 112v8M122 76l3 6M140 76l-3 6M122 116l3-6M140 116l-3-6" stroke={P.b} strokeWidth="3" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="42" y="38" width="12" height="5" rx="2.5" fill={P.ink} />
          <rect x="42" y="53" width="12" height="5" rx="2.5" fill={P.ink} />
          <rect x="16" y="30" width="28" height="36" rx="8" fill={g} />
          <rect x="60" y="32" width="22" height="32" rx="7" {...glass} {...ml} />
          <path d="M28 66v14M71 64v14" stroke={P.ink} strokeWidth="5" {...round} />
        </>
      ),
    },
    {
      label: "Weak signal",
      draw: (g) => (
        <>
          <Backdrop ground={146} fill={g} />
          {[0, 1, 2, 3].map((i) => {
            const h = 26 + i * 22;
            return i === 0 ? (
              <rect key={i} x={70 + i * 26} y={140 - h} width="20" height={h} rx="6" fill={g} />
            ) : (
              <rect key={i} x={70 + i * 26} y={140 - h} width="20" height={h} rx="6" stroke={P.ink} strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="3 3" />
            );
          })}
          <Badge x={92} y={72} r={16} fill={g}>
            <path d="M92 64v9" stroke={P.on} strokeWidth="4.5" {...round} />
            <circle cx="92" cy="80" r="2.6" fill={P.on} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          {[0, 1, 2].map((i) => {
            const h = 18 + i * 18;
            return i === 0 ? (
              <rect key={i} x={22 + i * 19} y={76 - h} width="14" height={h} rx="4.5" fill={g} />
            ) : (
              <rect key={i} x={22 + i * 19} y={76 - h} width="14" height={h} rx="4.5" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="3 3" />
            );
          })}
        </>
      ),
    },
    {
      label: "Reconnecting",
      draw: (g) => (
        <>
          <Backdrop ground={146} fill={g} />
          <path d={NOCONN_CLOUD} {...glass} {...lineProps} />
          <path d="M104 98a16 16 0 0 1 27-11.5M136 102a16 16 0 0 1-27 11.5" stroke={g} strokeWidth="5" {...round} />
          <path d="M132 78.5v9h-9M108 121.5v-9h9" stroke={g} strokeWidth="5" {...round} />
          {[150, 162, 174].map((x, i) => (
            <circle key={x} cx={x} cy="140" r="3.5" fill={P.a} fillOpacity={[1, 0.6, 0.3][i]} />
          ))}
        </>
      ),
      mini: (g) => (
        <>
          <path d={NOCONN_M_CLOUD} {...glass} {...ml} />
          <path d="M37 55a11 11 0 0 1 18.5-8M59 57a11 11 0 0 1-18.5 8" stroke={g} strokeWidth="4" {...round} />
          <path d="M56.5 40.5v7h-7M39.5 71.5v-7h7" stroke={g} strokeWidth="4" {...round} />
        </>
      ),
    },
    {
      label: "Server down",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          {[42, 76, 110].map((y, i) => (
            <React.Fragment key={y}>
              <rect x="74" y={y} width="92" height="28" rx="8" {...glass} {...lineProps} />
              <circle cx="88" cy={y + 14} r="4" fill={i === 0 ? g : P.muted} />
              <circle cx="100" cy={y + 14} r="4" fill={P.muted} />
              <rect x="116" y={y + 11} width="36" height="6" rx="3" fill={P.muted} />
            </React.Fragment>
          ))}
          <Badge x={168} y={130} r={19} fill={g}>
            <path d="M168 121v10" stroke={P.on} strokeWidth="5" {...round} />
            <circle cx="168" cy="139" r="3" fill={P.on} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          {[20, 44].map((y) => (
            <React.Fragment key={y}>
              <rect x="16" y={y} width="56" height="20" rx="6" {...glass} {...ml} />
              <circle cx="27" cy={y + 10} r="3.5" fill={P.muted} />
              <rect x="38" y={y + 7.5} width="24" height="5" rx="2.5" fill={P.muted} />
            </React.Fragment>
          ))}
          <Badge x={68} y={68} r={14} fill={g}>
            <path d="M68 61v7" stroke={P.on} strokeWidth="4.5" {...round} />
            <circle cx="68" cy="75" r="2.6" fill={P.on} />
          </Badge>
        </>
      ),
    },
  ],
  "upload": [
    {
      label: "Drop zone",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="46" y="52" width="148" height="90" rx="14" fill={P.surface} fillOpacity="0.6" stroke={P.a} strokeWidth="2" strokeDasharray="6 5" />
          <circle cx="120" cy="104" r="18" fill={g} />
          <path d="M120 94v18M112 105l8 8 8-8" stroke={P.on} strokeWidth="4.5" {...round} />
          <g transform="rotate(12 160 52)">
            <path d={UPLOAD_file(142, 22, 40, 50, 12)} fill={P.surface} {...lineProps} />
            <path d={UPLOAD_fold(142, 22, 40, 12)} stroke={P.line} strokeWidth="2" fill="none" />
            <rect x="150" y="40" width="20" height="5" rx="2.5" fill={P.muted} />
            <rect x="150" y="50" width="14" height="5" rx="2.5" fill={P.b} />
          </g>
          <g transform="translate(166 64)">
            <path d={UPLOAD_CURSOR} fill={P.surface} stroke={P.ink} strokeWidth="2" {...round} />
          </g>
        </>
      ),
      mini: (g) => (
        <>
          <rect x="14" y="26" width="68" height="50" rx="10" fill={P.surface} fillOpacity="0.6" stroke={P.a} strokeWidth="2.5" strokeDasharray="5 4" />
          <circle cx="48" cy="51" r="13" fill={g} />
          <path d="M48 44v13M42.5 52l5.5 5.5 5.5-5.5" stroke={P.on} strokeWidth="3.5" {...round} />
        </>
      ),
    },
    {
      label: "Uploading",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <path d={UPLOAD_file(88, 34, 64, 80, 16)} {...glass} {...lineProps} />
          <path d={UPLOAD_fold(88, 34, 64, 16)} stroke={P.line} strokeWidth="2" fill="none" />
          <rect x="100" y="54" width="26" height="20" rx="4" fill={P.b} />
          <rect x="100" y="82" width="38" height="5" rx="2.5" fill={P.muted} />
          <rect x="100" y="92" width="26" height="5" rx="2.5" fill={P.muted} />
          <rect x="62" y="128" width="116" height="10" rx="5" fill={P.muted} />
          <rect x="62" y="128" width="74" height="10" rx="5" fill={g} />
          <Badge x={152} y={46} r={15} fill={g}>
            <path d="M152 53V39M146 45l6-6 6 6" stroke={P.on} strokeWidth="4" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <path d={UPLOAD_file(26, 14, 40, 50, 12)} {...glass} {...ml} />
          <rect x="33" y="28" width="18" height="13" rx="3" fill={P.b} />
          <rect x="33" y="47" width="22" height="5" rx="2.5" fill={P.muted} />
          <rect x="16" y="70" width="64" height="9" rx="4.5" fill={P.muted} />
          <rect x="16" y="70" width="40" height="9" rx="4.5" fill={g} />
        </>
      ),
    },
    {
      label: "Upload complete",
      draw: (g) => (
        <>
          <Backdrop ground={146} fill={g} />
          <path d={UPLOAD_CLOUD} fill={g} />
          <path d="M106 102l10 10 20-21" stroke={P.on} strokeWidth="7" {...round} />
          <path d={sparkle(176, 52, 8)} fill={P.b} />
          <path d={sparkle(64, 74, 5)} fill={P.a} />
        </>
      ),
      mini: (g) => (
        <>
          <path d={UPLOAD_M_CLOUD} fill={g} />
          <path d="M39 57l7 7 13-14" stroke={P.on} strokeWidth="5.5" {...round} />
        </>
      ),
    },
    {
      label: "Upload failed",
      draw: (g) => (
        <>
          <Backdrop ground={146} fill={g} />
          <path d={UPLOAD_CLOUD} {...glass} {...lineProps} />
          <path d="M120 114V88M108 100l12-12 12 12" stroke={P.ink} strokeOpacity="0.55" strokeWidth="6" {...round} />
          <Badge x={160} y={118} r={19} fill={g}>
            <path d="M160 109v10" stroke={P.on} strokeWidth="5" {...round} />
            <circle cx="160" cy="127" r="3" fill={P.on} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <path d={UPLOAD_M_CLOUD} transform="translate(-4 -6)" {...glass} {...ml} />
          <path d="M45 56V40M38 47l7-7 7 7" stroke={P.ink} strokeOpacity="0.55" strokeWidth="4.5" {...round} />
          <Badge x={68} y={66} r={14} fill={g}>
            <path d="M68 59v7" stroke={P.on} strokeWidth="4.5" {...round} />
            <circle cx="68" cy="73" r="2.6" fill={P.on} />
          </Badge>
        </>
      ),
    },
    {
      label: "Many files",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <g transform="rotate(-16 104 120)">
            <path d={UPLOAD_file(70, 50, 54, 70, 14)} fill={P.surface} {...lineProps} />
            <rect x="80" y="68" width="26" height="5" rx="2.5" fill={P.muted} />
            <rect x="80" y="78" width="20" height="5" rx="2.5" fill={P.muted} />
          </g>
          <g transform="rotate(16 136 120)">
            <path d={UPLOAD_file(116, 50, 54, 70, 14)} fill={P.surface} {...lineProps} />
            <rect x="126" y="66" width="24" height="18" rx="4" fill={P.b} />
          </g>
          <path d={UPLOAD_file(92, 44, 56, 76, 16)} fill={g} />
          <path d={`${UPLOAD_fold(92, 44, 56, 16)}Z`} fill={P.on} fillOpacity="0.45" />
          <path d="M120 104V78M109 89l11-11 11 11" stroke={P.on} strokeWidth="6" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <g transform="rotate(-16 36 72)">
            <path d={UPLOAD_file(20, 30, 32, 42, 10)} fill={P.surface} {...ml} />
          </g>
          <g transform="rotate(16 60 72)">
            <path d={UPLOAD_file(44, 30, 32, 42, 10)} fill={P.surface} {...ml} />
          </g>
          <path d={UPLOAD_file(30, 22, 36, 50, 12)} fill={g} />
          <path d={`${UPLOAD_fold(30, 22, 36, 12)}Z`} fill={P.on} fillOpacity="0.45" />
          <path d="M48 60V40M40 48l8-8 8 8" stroke={P.on} strokeWidth="5" {...round} />
        </>
      ),
    },
  ],
  "trash": [
    {
      label: "Full bin",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          {TRASH_ball(100, 66, 14, 2)}
          {TRASH_ball(142, 66, 13, 2)}
          <g transform="rotate(10 120 54)">
            <rect x="104" y="34" width="30" height="40" rx="4" fill={P.surface} {...lineProps} />
            <rect x="110" y="42" width="16" height="4" rx="2" fill={P.muted} />
            <rect x="110" y="50" width="12" height="4" rx="2" fill={P.b} />
          </g>
          {TRASH_ball(122, 68, 12, 2)}
          <path d={TRASH_BIN} {...glass} {...lineProps} />
          <path d={TRASH_RIBS} stroke={P.muted} strokeWidth="5" {...round} />
          <g transform="rotate(24 176 80)">
            <rect x="142" y="56" width="20" height="10" rx="4.5" fill="none" stroke={P.a} strokeWidth="4" />
            <rect x="124" y="64" width="58" height="10" rx="5" fill={g} />
          </g>
        </>
      ),
      mini: (g) => (
        <>
          {TRASH_ball(38, 34, 10, 2.5)}
          {TRASH_ball(58, 32, 11, 2.5)}
          {TRASH_ball(48, 26, 8, 2.5)}
          <path d={TRASH_M_BIN} {...glass} {...ml} />
          <path d="M42 50v18M54 50v18" stroke={P.muted} strokeWidth="5" {...round} />
          <rect x="22" y="34" width="52" height="8" rx="4" fill={g} />
        </>
      ),
    },
    {
      label: "Deleting a file",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <g transform="rotate(-32 80 70)">
            <rect x="98" y="54" width="22" height="10" rx="4.5" fill="none" stroke={P.a} strokeWidth="4" />
            <rect x="76" y="62" width="66" height="10" rx="5" fill={g} />
          </g>
          <path d="M140 22v8M152 18v10M164 24v6" stroke={P.ink} strokeOpacity="0.45" strokeWidth="3" {...round} />
          <g transform="rotate(12 152 56)">
            <path d={TRASH_file(134, 34, 36, 46)} fill={P.surface} {...lineProps} />
            <rect x="141" y="50" width="18" height="5" rx="2.5" fill={P.muted} />
            <rect x="141" y="60" width="12" height="5" rx="2.5" fill={P.b} />
          </g>
          <path d={TRASH_BIN} {...glass} {...lineProps} />
          <path d={TRASH_RIBS} stroke={P.muted} strokeWidth="5" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <g transform="rotate(-32 24 38)">
            <rect x="22" y="34" width="40" height="8" rx="4" fill={g} />
          </g>
          <g transform="rotate(12 60 28)">
            <path d={TRASH_file(48, 12, 24, 30)} fill={P.surface} {...ml} />
          </g>
          <path d={TRASH_M_BIN} {...glass} {...ml} />
          <path d="M42 50v18M54 50v18" stroke={P.muted} strokeWidth="5" {...round} />
        </>
      ),
    },
    {
      label: "Bin emptied",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <path d={TRASH_BIN} {...glass} {...lineProps} />
          <path d={TRASH_RIBS} stroke={P.muted} strokeWidth="5" {...round} />
          <rect x="108" y="56" width="24" height="12" rx="5" fill="none" stroke={P.a} strokeWidth="4" />
          <rect x="76" y="64" width="88" height="11" rx="5.5" fill={g} />
          <path d={sparkle(70, 96, 7)} fill={P.b} />
          <path d={sparkle(174, 54, 6)} fill={P.a} />
          <Badge x={156} y={126} r={18} fill={g}>
            <path d="M148 126l5.5 5.5 10-10.5" stroke={P.on} strokeWidth="4.5" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <path d={TRASH_M_BIN} transform="translate(-6 -2)" {...glass} {...ml} />
          <path d="M36 48v18M48 48v18" stroke={P.muted} strokeWidth="5" {...round} />
          <rect x="16" y="28" width="52" height="9" rx="4.5" fill={g} />
          <Badge x={68} y={68} r={14} fill={g}>
            <path d="M62 68l4.5 4.5 8-8.5" stroke={P.on} strokeWidth="4" {...round} />
          </Badge>
        </>
      ),
    },
    {
      label: "Restore a file",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <g transform="translate(-24 8) scale(0.85) translate(18 -4)">
            <path d={TRASH_BIN} {...glass} {...lineProps} />
            <path d={TRASH_RIBS} stroke={P.muted} strokeWidth="5" {...round} />
            <rect x="76" y="62" width="88" height="11" rx="5.5" fill={P.b} />
          </g>
          <path d="M104 52c6-20 30-28 46-18" stroke={g} strokeWidth="5" {...round} />
          <path d="M140 26l12 9-12 9" stroke={g} strokeWidth="5" {...round} />
          <path d={TRASH_file(132, 54, 54, 70)} fill={P.surface} {...lineProps} />
          <rect x="142" y="72" width="22" height="16" rx="4" fill={g} />
          <rect x="142" y="96" width="30" height="5" rx="2.5" fill={P.muted} />
          <rect x="142" y="106" width="20" height="5" rx="2.5" fill={P.muted} />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M22 56c0-20 18-34 40-30" stroke={g} strokeWidth="5" {...round} />
          <path d="M54 18l10 8-8 10" stroke={g} strokeWidth="5" {...round} />
          <path d={TRASH_file(34, 38, 36, 44)} fill={P.surface} {...ml} />
          <rect x="41" y="50" width="16" height="12" rx="3" fill={g} />
          <rect x="41" y="68" width="18" height="5" rx="2.5" fill={P.muted} />
        </>
      ),
    },
    {
      label: "Confirm delete",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <path d={TRASH_BIN} fill={g} />
          <path d={TRASH_RIBS} stroke={P.on} strokeOpacity="0.45" strokeWidth="5" {...round} />
          <rect x="108" y="54" width="24" height="12" rx="5" fill="none" stroke={P.ink} strokeWidth="4" />
          <rect x="76" y="63" width="88" height="11" rx="5.5" fill={P.surface} {...lineProps} />
          <Badge x={160} y={126} r={19} fill={g}>
            <path d="M160 117v10" stroke={P.on} strokeWidth="5" {...round} />
            <circle cx="160" cy="135" r="3" fill={P.on} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <path d={TRASH_M_BIN} transform="translate(-6 -2)" fill={g} />
          <path d="M36 48v18M48 48v18" stroke={P.on} strokeOpacity="0.45" strokeWidth="5" {...round} />
          <rect x="16" y="28" width="52" height="9" rx="4.5" fill={P.surface} {...ml} />
          <Badge x={68} y={68} r={14} fill={g}>
            <path d="M68 61v7" stroke={P.on} strokeWidth="4.5" {...round} />
            <circle cx="68" cy="75" r="2.6" fill={P.on} />
          </Badge>
        </>
      ),
    },
  ],
  "get-started": [
    {
      label: "On the launch pad",
      draw: (g) => (
        <>
          <Backdrop ground={148} groundRx={52} fill={g} />
          <rect x="64" y="52" width="13" height="80" rx="3" {...glass} {...lineProps} />
          <path d="M64 68h13M64 84h13M64 100h13M64 116h13" stroke={P.line} strokeWidth="2" />
          <path d="M77 88h21" stroke={P.ink} strokeWidth="4" {...round} />
          <circle cx="70.5" cy="46" r="4.5" fill={P.b} />
          <g transform="translate(0 12)">
            <rect x="109" y="98" width="22" height="8" rx="3" fill={P.ink} />
            <path d={START_FINS} fill={g} />
            <path d={START_BODY} fill={P.surface} {...lineProps} />
            <circle cx="120" cy="68" r="10" fill={g} stroke={P.surface} strokeWidth="3" />
          </g>
          <rect x="76" y="128" width="88" height="12" rx="6" {...glass} {...lineProps} />
          <rect x="104" y="132" width="32" height="4" rx="2" fill={P.b} />
        </>
      ),
      mini: (g) => (
        <>
          <g transform="translate(0 2)">
            <rect x="41" y="56" width="14" height="6" rx="2" fill={P.ink} />
            <path d={START_MINI_FINS} fill={g} />
            <path d={START_MINI_BODY} fill={P.surface} {...ml} />
            <circle cx="48" cy="37" r="7" fill={g} stroke={P.surface} strokeWidth="2" />
          </g>
          <rect x="20" y="68" width="56" height="11" rx="5.5" {...glass} {...ml} />
        </>
      ),
    },
    {
      label: "Setup checklist",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="58" y="36" width="124" height="106" rx="12" {...glass} {...lineProps} />
          <rect x="72" y="50" width="78" height="8" rx="4" fill={P.muted} />
          <rect x="72" y="50" width="30" height="8" rx="4" fill={g} />
          <rect x="72" y="70" width="16" height="16" rx="5" fill={g} />
          <path d="M76 78l3.5 3.5 5.5-6" stroke={P.on} strokeWidth="2.6" {...round} />
          <rect x="96" y="75" width="56" height="6" rx="3" fill={P.muted} />
          <rect x="73" y="95" width="14" height="14" rx="4.5" fill="none" stroke={P.a} strokeWidth="2.5" />
          <rect x="96" y="99" width="64" height="6" rx="3" fill={P.muted} />
          <rect x="73" y="119" width="14" height="14" rx="4.5" fill="none" stroke={P.line} strokeWidth="2" />
          <rect x="96" y="123" width="44" height="6" rx="3" fill={P.muted} />
          <Badge x={178} y={42} r={17} fill={g}>
            <path d={START_TINY_ROCKET(178, 42, 1)} fill={P.on} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <rect x="14" y="20" width="58" height="60" rx="9" {...glass} {...ml} />
          <rect x="23" y="31" width="14" height="14" rx="4" fill={g} />
          <path d="M26.5 38l3 3 5-5.5" stroke={P.on} strokeWidth="2.6" {...round} />
          <rect x="42" y="35" width="20" height="6" rx="3" fill={P.muted} />
          <rect x="24" y="54" width="12" height="12" rx="3.5" fill="none" stroke={P.a} strokeWidth="2.5" />
          <rect x="42" y="57" width="16" height="6" rx="3" fill={P.muted} />
          <Badge x={68} y={26} r={13} fill={g}>
            <path d={START_TINY_ROCKET(68, 26, 0.8)} fill={P.on} />
          </Badge>
        </>
      ),
    },
    {
      label: "Flying high",
      draw: (g) => (
        <>
          <Backdrop ground={0} fill={g} />
          <path d={START_CLOUD} transform="translate(-6 4)" {...glass} {...lineProps} />
          <path d={START_CLOUD} transform="translate(196 52) scale(-0.6 0.6) translate(-44 -142)" {...glass} {...lineProps} />
          <g transform="rotate(40 120 80)">
            <path d={START_FLAME} fill={P.b} />
            <path d={START_FINS} fill={g} />
            <path d={START_BODY} fill={P.surface} {...lineProps} />
            <circle cx="120" cy="68" r="10" fill={g} stroke={P.surface} strokeWidth="3" />
          </g>
        </>
      ),
      mini: (g) => (
        <>
          <path d={START_CLOUD} transform="translate(14 80) scale(0.5) translate(-44 -142)" {...glass} {...ml} />
          <g transform="translate(4 -2) rotate(40 48 46)">
            <path d={START_MINI_FLAME} fill={P.b} />
            <path d={START_MINI_FINS} fill={g} />
            <path d={START_MINI_BODY} fill={P.surface} {...ml} />
            <circle cx="48" cy="37" r="7" fill={g} stroke={P.surface} strokeWidth="2" />
          </g>
        </>
      ),
    },
    {
      label: "Mission complete",
      draw: (g) => (
        <>
          <Backdrop ground={0} fill={g} />
          <path d="M50 150a70 42 0 0 1 140 0Z" {...glass} {...lineProps} />
          <ellipse cx="96" cy="134" rx="9" ry="4" fill={P.muted} />
          <ellipse cx="152" cy="138" rx="12" ry="5" fill={P.muted} />
          <ellipse cx="126" cy="124" rx="6" ry="3" fill={P.muted} />
          <path d="M140 112V54" stroke={P.ink} strokeWidth="4" {...round} />
          <path d="M142 54h36l-9 12 9 12h-36Z" fill={g} />
          <circle cx="140" cy="52" r="4" fill={P.b} />
          <g transform="translate(92 120) scale(0.5) translate(-120 -116)">
            <path d={START_FINS} fill={g} />
            <path d={START_BODY} fill={P.surface} stroke={P.line} strokeWidth="4" />
            <circle cx="120" cy="68" r="10" fill={g} stroke={P.surface} strokeWidth="5" />
          </g>
        </>
      ),
      mini: (g) => (
        <>
          <path d="M14 78a34 24 0 0 1 68 0Z" {...glass} {...ml} />
          <ellipse cx="34" cy="71" rx="5" ry="2.5" fill={P.muted} />
          <path d="M50 58V20" stroke={P.ink} strokeWidth="3.5" {...round} />
          <path d="M52 20h24l-6 8.5 6 8.5H52Z" fill={g} />
        </>
      ),
    },
    {
      label: "Press start",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="54" y="42" width="132" height="94" rx="14" {...glass} {...lineProps} />
          <circle cx="80" cy="68" r="13" fill={g} />
          <path d={START_TINY_ROCKET(80, 68, 0.8)} fill={P.on} />
          <rect x="102" y="60" width="62" height="6" rx="3" fill={P.muted} />
          <rect x="102" y="72" width="40" height="6" rx="3" fill={P.muted} />
          <rect x="70" y="96" width="100" height="24" rx="12" fill={g} />
          <path d="M112 108h16M122 102l6 6-6 6" stroke={P.on} strokeWidth="3" {...round} />
          <path d="M140 102l-5-5M147 98v-7M154 102l5-5" stroke={P.a} strokeWidth="2.5" {...round} />
          <path d={START_CURSOR} fill={P.surface} stroke={P.ink} strokeWidth="2.5" strokeLinejoin="round" />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="12" y="30" width="68" height="28" rx="14" fill={g} />
          <path d="M30 44h18M42 38l6 6-6 6" stroke={P.on} strokeWidth="3.5" {...round} />
          <path d="M56 50v26l7-6 5 11 5.5-2.5-5-10.5 9.5-1Z" fill={P.surface} stroke={P.ink} strokeWidth="2.5" strokeLinejoin="round" />
        </>
      ),
    },
  ],
  "no-data": [
    {
      label: "Empty line chart",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="52" y="40" width="136" height="102" rx="12" {...glass} {...lineProps} />
          <rect x="66" y="54" width="14" height="14" rx="4" fill={g} />
          <rect x="86" y="58" width="44" height="6" rx="3" fill={P.muted} />
          <path d="M66 126h108" stroke={P.line} strokeWidth="2" {...round} />
          <path d="M70 114l24-18 22 8 24-22 30 10" {...NODATA_DASH} strokeWidth="2.5" strokeDasharray="4 4" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="14" y="20" width="68" height="56" rx="10" {...glass} {...ml} />
          <rect x="22" y="28" width="10" height="10" rx="3" fill={g} />
          <path d="M22 66h52" stroke={P.line} strokeWidth="2.5" {...round} />
          <path d="M24 58l14-12 12 6 22-14" {...NODATA_MINI_DASH} strokeWidth="3" strokeDasharray="4 4" {...round} />
        </>
      ),
    },
    {
      label: "Empty pie chart",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <circle cx="90" cy="88" r="42" {...NODATA_DASH} fill={P.surface} fillOpacity="0.86" strokeWidth="2" />
          <path d="M90 46v26M90 104v26M132 88h-26" {...NODATA_DASH} strokeWidth="2" />
          <circle cx="90" cy="88" r="16" fill={g} />
          <path d="M83 88h14" stroke={P.on} strokeWidth="3.5" {...round} />
          <rect x="144" y="58" width="58" height="62" rx="10" {...glass} {...lineProps} />
          {[68, 84, 100].map((y, i) => (
            <React.Fragment key={y}>
              <rect x="153" y={y} width="10" height="10" rx="3" {...NODATA_DASH} />
              <rect x="169" y={y + 2} width={[24, 16, 20][i]} height="6" rx="3" fill={P.muted} />
            </React.Fragment>
          ))}
        </>
      ),
      mini: (g) => (
        <>
          <circle cx="48" cy="48" r="30" {...NODATA_MINI_DASH} fill={P.surface} fillOpacity="0.86" strokeWidth="2.5" />
          <path d="M48 18v14M48 64v14M78 48H64" {...NODATA_MINI_DASH} strokeWidth="2.5" />
          <circle cx="48" cy="48" r="12" fill={g} />
          <path d="M43 48h10" stroke={P.on} strokeWidth="3" {...round} />
        </>
      ),
    },
    {
      label: "Empty table",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="50" y="40" width="140" height="102" rx="12" {...glass} {...lineProps} />
          <path d="M62 40h116a12 12 0 0 1 12 12v12H50V52a12 12 0 0 1 12-12Z" fill={g} />
          <rect x="64" y="49" width="26" height="6" rx="3" fill={P.on} fillOpacity="0.7" />
          <rect x="108" y="49" width="20" height="6" rx="3" fill={P.on} fillOpacity="0.7" />
          <rect x="146" y="49" width="28" height="6" rx="3" fill={P.on} fillOpacity="0.7" />
          {[74, 96, 118].map((y) => (
            <React.Fragment key={y}>
              <rect x="64" y={y} width="30" height="12" rx="6" {...NODATA_DASH} />
              <rect x="108" y={y} width="66" height="12" rx="6" {...NODATA_DASH} />
            </React.Fragment>
          ))}
          <path d="M50 92h140M50 114h140" stroke={P.muted} strokeWidth="1.5" />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="14" y="20" width="68" height="58" rx="10" {...glass} {...ml} />
          <path d="M24 20h48a10 10 0 0 1 10 10v6H14v-6a10 10 0 0 1 10-10Z" fill={g} />
          <rect x="22" y="44" width="16" height="9" rx="4.5" {...NODATA_MINI_DASH} />
          <rect x="44" y="44" width="30" height="9" rx="4.5" {...NODATA_MINI_DASH} />
          <rect x="22" y="60" width="16" height="9" rx="4.5" {...NODATA_MINI_DASH} />
          <rect x="44" y="60" width="30" height="9" rx="4.5" {...NODATA_MINI_DASH} />
        </>
      ),
    },
    {
      label: "Waiting for data",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="54" y="42" width="128" height="96" rx="12" {...glass} {...lineProps} />
          <rect x="68" y="56" width="40" height="6" rx="3" fill={P.muted} />
          <path d="M68 122h96" stroke={P.line} strokeWidth="2" {...round} />
          {[
            [74, 100],
            [96, 84],
            [118, 94],
            [140, 74],
          ].map(([x, y]) => (
            <rect key={x} x={x} y={y} width="14" height={122 - y - 6} rx="4" fill={P.muted} />
          ))}
          <Badge x={176} y={124} r={20} fill={g}>
            <circle cx="176" cy="124" r="10" fill="none" stroke={P.on} strokeWidth="3" />
            <path d="M176 118v6l4 3" stroke={P.on} strokeWidth="3" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <rect x="14" y="16" width="56" height="52" rx="9" {...glass} {...ml} />
          <rect x="24" y="38" width="9" height="20" rx="3" fill={P.muted} />
          <rect x="38" y="28" width="9" height="30" rx="3" fill={P.muted} />
          <rect x="52" y="44" width="9" height="14" rx="3" fill={P.muted} />
          <Badge x={66} y={66} r={16} fill={g}>
            <circle cx="66" cy="66" r="8" fill="none" stroke={P.on} strokeWidth="3" />
            <path d="M66 61.5v4.5l3 2.5" stroke={P.on} strokeWidth="2.6" {...round} />
          </Badge>
        </>
      ),
    },
    {
      label: "Add a data source",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <path d={NODATA_DB_BODY} fill={g} />
          <path d={NODATA_DB_BANDS} stroke={P.on} strokeOpacity="0.35" strokeWidth="3" fill="none" />
          <ellipse cx="116" cy="60" rx="32" ry="12" fill={P.b} />
          <ellipse cx="116" cy="60" rx="20" ry="6" fill={P.on} fillOpacity="0.3" />
          <Badge x={156} y={124} r={18} fill={g}>
            <path d="M156 115v18M147 124h18" stroke={P.on} strokeWidth="4.5" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <path d="M22 30v36c0 6 10.7 10 24 10s24-4 24-10V30Z" fill={g} />
          <path d="M22 48c0 6 10.7 10 24 10s24-4 24-10" stroke={P.on} strokeOpacity="0.35" strokeWidth="3" fill="none" />
          <ellipse cx="46" cy="30" rx="24" ry="9" fill={P.b} />
          <Badge x={68} y={66} r={14} fill={g}>
            <path d="M68 59v14M61 66h14" stroke={P.on} strokeWidth="4" {...round} />
          </Badge>
        </>
      ),
    },
  ],
  "locked": [
    {
      label: "Unlocked",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <path d="M142 84V56a22 22 0 0 0-44 0v6" stroke={P.ink} strokeWidth="9" fill="none" {...round} />
          <rect x="84" y="80" width="72" height="58" rx="14" fill={g} />
          <rect x="92" y="86" width="56" height="7" rx="3.5" fill={P.on} fillOpacity="0.28" />
          <circle cx="120" cy="105" r="7" fill={P.on} />
          <rect x="117" y="107" width="6" height="16" rx="3" fill={P.on} />
          <Badge x={160} y={130} r={17} fill={P.b}>
            <path d="M152.5 130l5 5 9.5-10" stroke={P.on} strokeWidth="4" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <path d="M61 44V30a13 13 0 0 0-26 0v4" stroke={P.ink} strokeWidth="6.5" {...round} />
          <rect x="25" y="42" width="46" height="36" rx="10" fill={g} />
          <circle cx="48" cy="56" r="5" fill={P.on} />
          <rect x="46" y="57" width="4" height="11" rx="2" fill={P.on} />
        </>
      ),
    },
    {
      label: "Enter password",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <path d="M110 54v-8a10 10 0 0 1 20 0v8" stroke={P.ink} strokeWidth="5" fill="none" {...round} />
          <rect x="102" y="50" width="36" height="28" rx="8" fill={g} />
          <circle cx="120" cy="62" r="3.5" fill={P.on} />
          <rect x="118.5" y="63" width="3" height="7" rx="1.5" fill={P.on} />
          <rect x="50" y="88" width="140" height="36" rx="18" {...glass} {...lineProps} />
          {[74, 92, 110, 128].map((x) => (
            <circle key={x} cx={x} cy="106" r="5" fill={P.ink} />
          ))}
          <rect x="143" y="96" width="3" height="20" rx="1.5" fill={P.a} />
          <rect x="94" y="132" width="52" height="8" rx="4" fill={P.b} />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M41 32v-5a7 7 0 0 1 14 0v5" stroke={P.ink} strokeWidth="4" {...round} />
          <rect x="35" y="29" width="26" height="20" rx="6" fill={g} />
          <rect x="12" y="56" width="72" height="24" rx="12" {...glass} {...ml} />
          {[26, 40, 54].map((x) => (
            <circle key={x} cx={x} cy="68" r="4" fill={P.ink} />
          ))}
          <rect x="66" y="61" width="3" height="14" rx="1.5" fill={P.a} />
        </>
      ),
    },
    {
      label: "Key to unlock",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <g transform="translate(-26 0)">
            <path d={LOCKED_SHACKLE} stroke={P.ink} strokeWidth="9" fill="none" {...round} />
            <rect x="84" y="80" width="72" height="58" rx="14" fill={g} />
            <rect x="92" y="86" width="56" height="7" rx="3.5" fill={P.on} fillOpacity="0.28" />
            <circle cx="120" cy="105" r="7" fill={P.on} />
            <rect x="117" y="107" width="6" height="16" rx="3" fill={P.on} />
          </g>
          <path d="M154 118v8M164 118v5" stroke={P.b} strokeWidth="6" {...round} />
          <rect x="144" y="108" width="38" height="10" rx="5" fill={P.b} />
          <circle cx="190" cy="113" r="16" fill={P.b} />
          <circle cx="194" cy="113" r="5.5" fill={P.surface} />
          <path d="M138 98l-6-5M140 128l-6 5" stroke={P.ring} strokeWidth="3" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <g transform="translate(-15 -12)">
            <path d={LOCKED_MINI_SHACKLE} stroke={P.ink} strokeWidth="6.5" {...round} />
            <rect x="25" y="42" width="46" height="36" rx="10" fill={g} />
            <circle cx="48" cy="56" r="5" fill={P.on} />
            <rect x="46" y="57" width="4" height="11" rx="2" fill={P.on} />
          </g>
          <g transform="rotate(45 68 68)">
            <path d="M54 70v6" stroke={P.b} strokeWidth="5" {...round} />
            <rect x="48" y="64.5" width="22" height="7" rx="3.5" fill={P.b} />
            <circle cx="68" cy="68" r="11" fill={P.b} />
            <circle cx="71" cy="68" r="3.8" fill={P.surface} />
          </g>
        </>
      ),
    },
    {
      label: "Locked content",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="54" y="38" width="132" height="104" rx="12" {...glass} {...lineProps} />
          <rect x="68" y="52" width="38" height="26" rx="5" fill={P.muted} />
          <rect x="114" y="54" width="56" height="6" rx="3" fill={P.muted} />
          <rect x="114" y="68" width="40" height="6" rx="3" fill={P.muted} />
          <rect x="68" y="90" width="102" height="6" rx="3" fill={P.muted} />
          <rect x="68" y="104" width="86" height="6" rx="3" fill={P.muted} />
          <rect x="68" y="118" width="96" height="6" rx="3" fill={P.muted} />
          <circle cx="120" cy="98" r="30" fill={P.surface} fillOpacity="0.92" {...lineProps} />
          <path d="M111 94v-6a9 9 0 0 1 18 0v6" stroke={P.ink} strokeWidth="5" fill="none" {...round} />
          <rect x="104" y="91" width="32" height="25" rx="7" fill={g} />
          <circle cx="120" cy="101" r="3.5" fill={P.on} />
          <rect x="118.5" y="102" width="3" height="7" rx="1.5" fill={P.on} />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="14" y="16" width="68" height="64" rx="10" {...glass} {...ml} />
          <rect x="24" y="26" width="30" height="6" rx="3" fill={P.muted} />
          <rect x="24" y="64" width="40" height="6" rx="3" fill={P.muted} />
          <path d="M42 48v-5a6 6 0 0 1 12 0v5" stroke={P.ink} strokeWidth="4" {...round} />
          <rect x="36" y="45" width="24" height="19" rx="5.5" fill={g} />
          <circle cx="48" cy="54" r="2.8" fill={P.on} />
        </>
      ),
    },
    {
      label: "Try again later",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <g transform="translate(-12 0)">
            <path d={LOCKED_SHACKLE} stroke={P.ink} strokeWidth="9" fill="none" {...round} />
            <rect x="84" y="80" width="72" height="58" rx="14" fill={g} />
            <rect x="92" y="86" width="56" height="7" rx="3.5" fill={P.on} fillOpacity="0.28" />
            <circle cx="120" cy="105" r="7" fill={P.on} />
            <rect x="117" y="107" width="6" height="16" rx="3" fill={P.on} />
          </g>
          <Badge x={158} y={128} r={20} fill={P.b}>
            <circle cx="158" cy="128" r="11" fill="none" stroke={P.on} strokeWidth="3" />
            <path d="M158 121v7l5 3" stroke={P.on} strokeWidth="3" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <g transform="translate(-6 -4)">
            <path d={LOCKED_MINI_SHACKLE} stroke={P.ink} strokeWidth="6.5" {...round} />
            <rect x="25" y="42" width="46" height="36" rx="10" fill={g} />
            <circle cx="48" cy="56" r="5" fill={P.on} />
            <rect x="46" y="57" width="4" height="11" rx="2" fill={P.on} />
          </g>
          <Badge x={68} y={68} r={14} fill={P.b}>
            <circle cx="68" cy="68" r="8" fill="none" stroke={P.on} strokeWidth="2.6" />
            <path d="M68 63v5l3.5 2" stroke={P.on} strokeWidth="2.6" {...round} />
          </Badge>
        </>
      ),
    },
  ],
  success: [
    {
      label: "Approved",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="72" y="36" width="88" height="106" rx="10" {...glass} {...lineProps} />
          <rect x="86" y="54" width="44" height="6" rx="3" fill={P.muted} />
          <rect x="86" y="68" width="58" height="6" rx="3" fill={P.muted} />
          <rect x="86" y="82" width="36" height="6" rx="3" fill={P.muted} />
          <Badge x={158} y={118} r={21} fill={g}>
            <path d="M149 118l6.5 6.5 12-12.5" stroke={P.on} strokeWidth="5" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <rect x="16" y="12" width="46" height="60" rx="8" {...glass} {...ml} />
          <rect x="25" y="24" width="24" height="5" rx="2.5" fill={P.muted} />
          <rect x="25" y="34" width="18" height="5" rx="2.5" fill={P.muted} />
          <Badge x={64} y={64} r={17} fill={g}>
            <path d="M56.5 64l5 5 9.5-10" stroke={P.on} strokeWidth="4.5" {...round} />
          </Badge>
        </>
      ),
    },
    {
      label: "All tasks done",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="62" y="38" width="116" height="104" rx="12" {...glass} {...lineProps} />
          {[56, 82, 108].map((y) => (
            <React.Fragment key={y}>
              <rect x="76" y={y} width="18" height="18" rx="5" fill={g} />
              <path d={`M80 ${y + 9}l3.5 3.5 6.5-7`} stroke={P.on} strokeWidth="2.8" {...round} />
              <rect x="102" y={y + 6} width="58" height="6" rx="3" fill={P.muted} />
            </React.Fragment>
          ))}
        </>
      ),
      mini: (g) => (
        <>
          <rect x="14" y="16" width="68" height="64" rx="10" {...glass} {...ml} />
          {[28, 50].map((y) => (
            <React.Fragment key={y}>
              <rect x="24" y={y} width="16" height="16" rx="4.5" fill={g} />
              <path d={`M28 ${y + 8}l3 3 6-6.5`} stroke={P.on} strokeWidth="2.8" {...round} />
              <rect x="46" y={y + 5} width="26" height="6" rx="3" fill={P.muted} />
            </React.Fragment>
          ))}
        </>
      ),
    },
    {
      label: "Payment done",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="56" y="54" width="108" height="70" rx="12" fill={g} />
          <rect x="56" y="70" width="108" height="12" fill={P.on} fillOpacity="0.3" />
          <rect x="68" y="94" width="20" height="14" rx="3" fill={P.on} fillOpacity="0.7" />
          <rect x="96" y="100" width="34" height="5" rx="2.5" fill={P.on} fillOpacity="0.45" />
          <circle cx="166" cy="118" r="24" {...glass} {...lineProps} />
          <path d="M156 118l7 7 13-14" stroke={P.a} strokeWidth="5" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="10" y="26" width="60" height="40" rx="8" fill={g} />
          <rect x="10" y="35" width="60" height="7" fill={P.on} fillOpacity="0.3" />
          <circle cx="68" cy="64" r="17" {...glass} {...ml} />
          <path d="M61 64l5 5 9-10" stroke={P.a} strokeWidth="4.5" {...round} />
        </>
      ),
    },
    {
      label: "Burst of joy",
      draw: (g) => (
        <>
          <Backdrop ground={150} groundRx={40} fill={g} />
          {Array.from({ length: 8 }, (_, i) => {
            const t = (Math.PI / 4) * i;
            const c = Math.cos(t);
            const s = Math.sin(t);
            return <path key={i} d={`M${120 + c * 46} ${88 + s * 46}L${120 + c * 58} ${88 + s * 58}`} stroke={i % 2 ? P.b : P.a} strokeWidth="5" {...round} />;
          })}
          <circle cx="120" cy="88" r="34" fill={g} />
          <path d="M105 89l11 11 21-22" stroke={P.on} strokeWidth="8" {...round} />
          <rect x="62" y="44" width="7" height="7" rx="1.5" transform="rotate(25 65 47)" fill={P.b} />
          <rect x="172" y="124" width="7" height="7" rx="1.5" transform="rotate(-20 175 127)" fill={P.a} />
        </>
      ),
      mini: (g) => (
        <>
          {Array.from({ length: 8 }, (_, i) => {
            const t = (Math.PI / 4) * i;
            const c = Math.cos(t);
            const s = Math.sin(t);
            return <path key={i} d={`M${48 + c * 31} ${48 + s * 31}L${48 + c * 39} ${48 + s * 39}`} stroke={i % 2 ? P.b : P.a} strokeWidth="4" {...round} />;
          })}
          <circle cx="48" cy="48" r="23" fill={g} />
          <path d="M38 49l7 7 13-14" stroke={P.on} strokeWidth="6" {...round} />
        </>
      ),
    },
    {
      label: "Seal of approval",
      draw: (g) => (
        <>
          <Backdrop ground={150} groundRx={36} fill={g} />
          <path d="M104 112l-12 34 14-6 8 12 8-30ZM136 112l12 34-14-6-8 12-8-30Z" fill={P.b} />
          <path d={burst(120, 84, 44, 38, 16)} fill={g} />
          <circle cx="120" cy="84" r="30" fill="none" stroke={P.on} strokeOpacity="0.45" strokeWidth="2" />
          <path d="M106 85l10 10 19-20" stroke={P.on} strokeWidth="7" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M38 64l-8 22 9-4 5 8 5-20ZM58 64l8 22-9-4-5 8-5-20Z" fill={P.b} />
          <path d={burst(48, 42, 30, 26, 14)} fill={g} />
          <path d="M38 43l7 7 13-14" stroke={P.on} strokeWidth="5.5" {...round} />
        </>
      ),
    },
  ],
  "warning": [
    {
      label: "Warning dialog",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="50" y="36" width="140" height="106" rx="14" {...glass} {...lineProps} />
          <path d={WARN_TRI(120, 62, 1)} fill={g} stroke={g} strokeWidth="7" strokeLinejoin="round" />
          <rect x="118" y="55" width="4" height="10" rx="2" fill={P.on} />
          <circle cx="120" cy="69.5" r="2.3" fill={P.on} />
          <rect x="82" y="86" width="76" height="6" rx="3" fill={P.muted} />
          <rect x="94" y="98" width="52" height="6" rx="3" fill={P.muted} />
          <rect x="64" y="116" width="52" height="16" rx="8" fill={P.surface} {...lineProps} />
          <rect x="124" y="116" width="52" height="16" rx="8" fill={g} />
          <rect x="138" y="122" width="24" height="4" rx="2" fill={P.on} fillOpacity="0.7" />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="14" y="18" width="68" height="60" rx="11" {...glass} {...ml} />
          <path d={WARN_TRI(48, 38, 0.85)} fill={g} stroke={g} strokeWidth="5" strokeLinejoin="round" />
          <rect x="46.5" y="32" width="3" height="8" rx="1.5" fill={P.on} />
          <circle cx="48" cy="44" r="1.9" fill={P.on} />
          <rect x="24" y="58" width="22" height="11" rx="5.5" fill={P.surface} {...ml} />
          <rect x="50" y="58" width="22" height="11" rx="5.5" fill={g} />
        </>
      ),
    },
    {
      label: "Unsaved changes",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <rect x="68" y="34" width="88" height="108" rx="10" {...glass} {...lineProps} />
          <rect x="82" y="52" width="44" height="6" rx="3" fill={P.muted} />
          <rect x="82" y="66" width="58" height="6" rx="3" fill={P.muted} />
          <rect x="82" y="80" width="34" height="6" rx="3" fill={P.b} />
          <rect x="82" y="94" width="50" height="6" rx="3" fill={P.muted} />
          <g transform="rotate(40 128 82)">
            <rect x="122" y="40" width="12" height="44" rx="3" fill={P.b} stroke={P.surface} strokeWidth="2" />
            <path d="M122 84h12l-6 11Z" fill={P.surface} stroke={P.ink} strokeWidth="2" strokeLinejoin="round" />
            <rect x="122" y="40" width="12" height="8" rx="3" fill={P.ink} />
          </g>
          <path d={WARN_TRI(164, 124, 1.25)} fill={P.surface} stroke={P.surface} strokeWidth="18" strokeLinejoin="round" />
          <path d={WARN_TRI(164, 124, 1.25)} fill={g} stroke={g} strokeWidth="8" strokeLinejoin="round" />
          <rect x="161.5" y="114" width="5" height="12" rx="2.5" fill={P.on} />
          <circle cx="164" cy="132" r="3" fill={P.on} />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="16" y="14" width="46" height="60" rx="8" {...glass} {...ml} />
          <rect x="25" y="26" width="24" height="5" rx="2.5" fill={P.muted} />
          <rect x="25" y="36" width="18" height="5" rx="2.5" fill={P.b} />
          <rect x="25" y="46" width="22" height="5" rx="2.5" fill={P.muted} />
          <path d={WARN_TRI(64, 66, 0.95)} fill={P.surface} stroke={P.surface} strokeWidth="14" strokeLinejoin="round" />
          <path d={WARN_TRI(64, 66, 0.95)} fill={g} stroke={g} strokeWidth="6" strokeLinejoin="round" />
          <rect x="62" y="58" width="4" height="9" rx="2" fill={P.on} />
          <circle cx="64" cy="71.5" r="2.4" fill={P.on} />
        </>
      ),
    },
    {
      label: "Check your input",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="52" y="38" width="136" height="104" rx="12" {...glass} {...lineProps} />
          <rect x="66" y="50" width="30" height="5" rx="2.5" fill={P.muted} />
          <rect x="66" y="60" width="108" height="22" rx="11" fill={P.surface} {...lineProps} />
          <rect x="78" y="68.5" width="44" height="5" rx="2.5" fill={P.muted} />
          <rect x="66" y="92" width="38" height="5" rx="2.5" fill={P.muted} />
          <rect x="66" y="102" width="108" height="22" rx="11" fill={P.surface} stroke={P.a} strokeWidth="2.5" />
          <rect x="78" y="110.5" width="30" height="5" rx="2.5" fill={P.muted} />
          <rect x="66" y="130" width="56" height="5" rx="2.5" fill={P.a} fillOpacity="0.6" />
          <Badge x={174} y={113} r={14} fill={g}>
            <rect x="172" y="105" width="4" height="10" rx="2" fill={P.on} />
            <circle cx="174" cy="119.5" r="2.3" fill={P.on} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <rect x="12" y="36" width="64" height="24" rx="12" fill={P.surface} stroke={P.a} strokeWidth="3" />
          <rect x="22" y="45.5" width="22" height="5" rx="2.5" fill={P.muted} />
          <rect x="14" y="66" width="34" height="5" rx="2.5" fill={P.a} fillOpacity="0.6" />
          <Badge x={72} y={48} r={13} fill={g}>
            <rect x="70" y="41" width="4" height="9" rx="2" fill={P.on} />
            <circle cx="72" cy="54" r="2.3" fill={P.on} />
          </Badge>
        </>
      ),
    },
    {
      label: "Almost at limit",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="56" y="54" width="128" height="86" rx="14" {...glass} {...lineProps} />
          <path d="M76 124a44 44 0 0 1 88 0" stroke={P.muted} strokeWidth="14" fill="none" {...round} />
          <path d="M76 124a44 44 0 0 1 83.2-20" stroke={g} strokeWidth="14" fill="none" {...round} />
          <path d="M120 124l27.6-14" stroke={P.ink} strokeWidth="5" {...round} />
          <circle cx="120" cy="124" r="7.5" fill={P.ink} />
          <circle cx="120" cy="124" r="2.8" fill={P.surface} />
          <path d={WARN_TRI(182, 56, 1.1)} fill={P.surface} stroke={P.surface} strokeWidth="16" strokeLinejoin="round" />
          <path d={WARN_TRI(182, 56, 1.1)} fill={g} stroke={g} strokeWidth="7" strokeLinejoin="round" />
          <rect x="179.8" y="47" width="4.4" height="11" rx="2.2" fill={P.on} />
          <circle cx="182" cy="63" r="2.7" fill={P.on} />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M18 64a30 30 0 0 1 60 0" stroke={P.line} strokeWidth="11" fill="none" {...round} />
          <path d="M18 64a30 30 0 0 1 56.7-13.6" stroke={g} strokeWidth="11" fill="none" {...round} />
          <path d="M48 64l19-9.6" stroke={P.ink} strokeWidth="4" {...round} />
          <circle cx="48" cy="64" r="6" fill={P.ink} />
        </>
      ),
    },
    {
      label: "Security alert",
      draw: (g) => (
        <>
          <Backdrop ground={148} groundRx={44} fill={g} />
          <path d="M120 34l42 14v32c0 28-18 46-42 56-24-10-42-28-42-56V48Z" fill={g} />
          <path d="M120 44v82c-18-9-32-24-32-46V55Z" fill={P.on} fillOpacity="0.16" />
          <rect x="115" y="60" width="10" height="34" rx="5" fill={P.on} />
          <circle cx="120" cy="108" r="6" fill={P.on} />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M48 16l28 9v21c0 19-12 30-28 37-16-7-28-18-28-37V25Z" fill={g} />
          <rect x="44.5" y="30" width="7" height="24" rx="3.5" fill={P.on} />
          <circle cx="48" cy="63" r="4.2" fill={P.on} />
        </>
      ),
    },
  ],
  "celebrate": [
    {
      label: "Trophy won",
      draw: (g) => (
        <>
          <Backdrop ground={142} groundRx={40} fill={g} />
          <path d="M92 54H80c0 16 7 26 18 28M148 54h12c0 16-7 26-18 28" stroke={P.b} strokeWidth="6" fill="none" {...round} />
          <rect x="113" y="96" width="14" height="20" fill={P.b} />
          <path d="M90 40h60v24c0 20-13 36-30 36S90 84 90 64Z" fill={g} />
          <path d="M100 48v14c0 8 3 15 8 20" stroke={P.on} strokeOpacity="0.35" strokeWidth="4" fill="none" {...round} />
          <path d={star(122, 64, 13, 5.8)} fill={P.on} />
          <rect x="94" y="114" width="52" height="20" rx="5" {...glass} {...lineProps} />
          <rect x="106" y="121" width="28" height="6" rx="3" fill={P.muted} />
          <rect x="66" y="56" width="7" height="7" rx="1.5" transform="rotate(25 69 59)" fill={P.b} />
          <circle cx="172" cy="40" r="4" fill={P.a} />
          <rect x="166" y="102" width="7" height="7" rx="1.5" transform="rotate(-20 169 105)" fill={P.a} />
          <circle cx="74" cy="104" r="3" fill={P.ink} />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M30 26h-7c0 9 4 14 10 15M66 26h7c0 9-4 14-10 15" stroke={P.b} strokeWidth="4.5" fill="none" {...round} />
          <rect x="44" y="52" width="8" height="12" fill={P.b} />
          <path d="M29 16h38v16c0 13-8 23-19 23S29 45 29 32Z" fill={g} />
          <path d={star(48, 32, 8, 3.6)} fill={P.on} />
          <rect x="30" y="62" width="36" height="14" rx="4" {...glass} {...ml} />
        </>
      ),
    },
    {
      label: "Party balloons",
      draw: (g) => (
        <>
          <Backdrop ground={150} groundRx={30} fill={g} />
          <path d="M86 104c2 14 24 22 34 38M154 102c-2 14-26 22-34 40M120 92c-4 18 4 32 0 50" stroke={P.ink} strokeWidth="1.5" fill="none" {...round} />
          <ellipse cx="86" cy="80" rx="19" ry="23" fill={P.b} />
          <path d="M86 102l-4 5h8Z" fill={P.b} />
          <ellipse cx="154" cy="78" rx="19" ry="23" {...glass} {...lineProps} />
          <path d="M154 101l-4 5h8Z" fill={P.surface} {...lineProps} strokeLinejoin="round" />
          <ellipse cx="120" cy="62" rx="23" ry="28" fill={g} />
          <path d="M120 89l-5 6h10Z" fill={P.a} />
          <path d="M108 50a14 14 0 0 1 8-8M78 72a10 10 0 0 1 5-6" stroke={P.on} strokeOpacity="0.6" strokeWidth="3.5" fill="none" {...round} />
          <rect x="178" y="112" width="7" height="7" rx="1.5" transform="rotate(25 181 115)" fill={P.a} />
          <circle cx="62" cy="128" r="3.5" fill={P.b} />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M28 58c2 10 14 14 20 24M68 58c-2 10-14 14-20 24M48 54v28" stroke={P.ink} strokeWidth="1.5" fill="none" {...round} />
          <ellipse cx="28" cy="46" rx="12" ry="14" fill={P.b} />
          <ellipse cx="68" cy="46" rx="12" ry="14" {...glass} {...ml} />
          <ellipse cx="48" cy="36" rx="15" ry="18" fill={g} />
          <path d="M41 28a9 9 0 0 1 5-5" stroke={P.on} strokeOpacity="0.6" strokeWidth="3" fill="none" {...round} />
        </>
      ),
    },
    {
      label: "A gift for you",
      draw: (g) => (
        <>
          <Backdrop ground={148} groundRx={48} fill={g} />
          <path d="M120 74c-6-14-26-18-26-6 0 7 14 8 26 6Zm0 0c6-14 26-18 26-6 0 7-14 8-26 6Z" fill={g} />
          <rect x="78" y="92" width="84" height="50" rx="6" fill={g} />
          <rect x="72" y="74" width="96" height="22" rx="5" fill={P.b} />
          <rect x="113" y="74" width="14" height="68" fill={P.on} fillOpacity="0.75" />
          <path d="M78 98h84" stroke={P.on} strokeOpacity="0.25" strokeWidth="4" />
          <rect x="62" y="48" width="7" height="7" rx="1.5" transform="rotate(25 65 51)" fill={P.b} />
          <circle cx="168" cy="50" r="4" fill={P.a} />
          <rect x="176" y="96" width="7" height="7" rx="1.5" transform="rotate(-20 179 99)" fill={P.a} />
          <path d="M150 40c4-6 10-4 12-10" stroke={P.b} strokeWidth="3.5" fill="none" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M48 36c-4-10-18-12-18-4 0 5 9 6 18 4Zm0 0c4-10 18-12 18-4 0 5-9 6-18 4Z" fill={g} />
          <rect x="23" y="47" width="50" height="32" rx="5" fill={g} />
          <rect x="18" y="36" width="60" height="14" rx="4" fill={P.b} />
          <rect x="43" y="36" width="10" height="43" fill={P.on} fillOpacity="0.75" />
        </>
      ),
    },
    {
      label: "Fireworks",
      draw: (g) => (
        <>
          <Backdrop ground={0} fill={g} />
          <path d="M100 150V100M162 150v-28" stroke={P.ring} strokeWidth="2.5" strokeDasharray="2 6" {...round} />
          {CELEB_RAYS(100, 70, 14, 32, 12).map((r) => (
            <path key={r.key} d={r.d} stroke={r.key % 2 ? P.b : P.a} strokeWidth="4.5" {...round} />
          ))}
          {CELEB_RAYS(100, 70, 39, 39.5, 12).map((r) => (
            <path key={r.key} d={r.d} stroke={P.b} strokeWidth="4" {...round} />
          ))}
          <circle cx="100" cy="70" r="8" fill={g} />
          {CELEB_RAYS(162, 104, 9, 20, 8).map((r) => (
            <path key={r.key} d={r.d} stroke={r.key % 2 ? P.a : P.b} strokeWidth="4" {...round} />
          ))}
          <circle cx="162" cy="104" r="5.5" fill={g} />
          <path d={sparkle(160, 50, 7)} fill={P.b} />
          <path d={sparkle(70, 128, 5)} fill={P.a} fillOpacity="0.6" />
        </>
      ),
      mini: (g) => (
        <>
          {CELEB_RAYS(48, 46, 11, 26, 12).map((r) => (
            <path key={r.key} d={r.d} stroke={r.key % 2 ? P.b : P.a} strokeWidth="4.5" {...round} />
          ))}
          <circle cx="48" cy="46" r="7" fill={g} />
        </>
      ),
    },
    {
      label: "Medal earned",
      draw: (g) => (
        <>
          <Backdrop ground={148} groundRx={36} fill={g} />
          <path d="M146 30h-22l-18 58h22Z" fill={g} />
          <path d="M94 30h22l18 58h-22Z" fill={P.b} />
          <circle cx="120" cy="106" r="30" fill={g} stroke={P.surface} strokeWidth="3" />
          <circle cx="120" cy="106" r="22" fill="none" stroke={P.on} strokeOpacity="0.45" strokeWidth="2" />
          <path d={star(120, 107, 13, 5.8)} fill={P.on} />
          <rect x="64" y="70" width="7" height="7" rx="1.5" transform="rotate(25 67 73)" fill={P.b} />
          <circle cx="172" cy="96" r="4" fill={P.a} />
          <path d={sparkle(166, 46, 6)} fill={P.b} />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M66 12H52L40 48h14Z" fill={g} />
          <path d="M30 12h14l12 36H42Z" fill={P.b} />
          <circle cx="48" cy="60" r="21" fill={g} stroke={P.surface} strokeWidth="2.5" />
          <path d={star(48, 61, 10, 4.5)} fill={P.on} />
        </>
      ),
    },
  ],
  "no-notifications": [
    {
      label: "Notifications off",
      draw: (g) => (
        <>
          <Backdrop ground={146} fill={g} />
          <circle cx="120" cy="42" r="6" fill={g} />
          <path d={NONOTIF_BELL} {...glass} {...lineProps} strokeLinejoin="round" />
          <circle cx="120" cy="124" r="8" fill={g} />
          <path d="M82 46l76 82" stroke={P.surface} strokeWidth="13" {...round} />
          <path d="M82 46l76 82" stroke={g} strokeWidth="7" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <circle cx="48" cy="19" r="4.5" fill={g} />
          <path d={NONOTIF_MINI_BELL} {...glass} {...ml} strokeLinejoin="round" />
          <circle cx="48" cy="72" r="6.5" fill={g} />
          <path d="M24 22l48 52" stroke={P.surface} strokeWidth="10" {...round} />
          <path d="M24 22l48 52" stroke={g} strokeWidth="5.5" {...round} />
        </>
      ),
    },
    {
      label: "All caught up",
      draw: (g) => (
        <>
          <Backdrop ground={146} fill={g} />
          <circle cx="116" cy="42" r="6" fill={g} />
          <path d={NONOTIF_BELL} transform="translate(-4 0)" {...glass} {...lineProps} strokeLinejoin="round" />
          <circle cx="116" cy="124" r="8" fill={g} />
          <Badge x={154} y={60} r={19} fill={g}>
            <path d="M145.5 60l6 6 11-11.5" stroke={P.on} strokeWidth="4.5" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <g transform="translate(-6 2)">
            <circle cx="48" cy="19" r="4.5" fill={g} />
            <path d={NONOTIF_MINI_BELL} {...glass} {...ml} strokeLinejoin="round" />
            <circle cx="48" cy="72" r="6.5" fill={g} />
          </g>
          <Badge x={66} y={30} r={13} fill={g}>
            <path d="M60 30l4 4 8-8.5" stroke={P.on} strokeWidth="3.8" {...round} />
          </Badge>
        </>
      ),
    },
    {
      label: "Nothing new yet",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="54" y="36" width="132" height="106" rx="12" {...glass} {...lineProps} />
          <circle cx="76" cy="56" r="11" fill={g} />
          <path d="M76 49c-4 0-6 3-6 6v4l-2 3h16l-2-3v-4c0-3-2-6-6-6Z" fill={P.on} />
          <circle cx="76" cy="64" r="2" fill={P.on} />
          <rect x="94" y="53" width="44" height="6" rx="3" fill={P.muted} />
          {[76, 98, 120].map((y) => (
            <React.Fragment key={y}>
              <circle cx="75" cy={y + 6} r="6" {...NONOTIF_DASH} />
              <rect x="88" y={y} width="84" height="12" rx="6" {...NONOTIF_DASH} />
            </React.Fragment>
          ))}
        </>
      ),
      mini: (g) => (
        <>
          <rect x="14" y="16" width="68" height="64" rx="10" {...glass} {...ml} />
          <circle cx="30" cy="31" r="8" fill={g} />
          <path d="M30 26c-3 0-4.5 2-4.5 4.5v3l-1.5 2h12l-1.5-2v-3c0-2.5-1.5-4.5-4.5-4.5Z" fill={P.on} />
          <rect x="42" y="28" width="28" height="6" rx="3" fill={P.muted} />
          <rect x="24" y="47" width="48" height="9" rx="4.5" {...NONOTIF_DASH} strokeWidth="2" />
          <rect x="24" y="62" width="34" height="9" rx="4.5" {...NONOTIF_DASH} strokeWidth="2" />
        </>
      ),
    },
    {
      label: "Turn on alerts",
      draw: (g) => (
        <>
          <Backdrop ground={146} fill={g} />
          <g transform="translate(-20 -4)">
            <circle cx="120" cy="42" r="6" fill={g} />
            <path d={NONOTIF_BELL} {...glass} {...lineProps} strokeLinejoin="round" />
            <circle cx="120" cy="124" r="8" fill={g} />
          </g>
          <rect x="128" y="104" width="60" height="34" rx="17" fill={g} stroke={P.surface} strokeWidth="3" />
          <circle cx="171" cy="121" r="12" fill={P.on} />
          <path d="M156 66l8-6M160 80h10M150 54l3-9" stroke={P.ring} strokeWidth="3" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <g transform="translate(-10 -6)">
            <circle cx="48" cy="19" r="4.5" fill={g} />
            <path d={NONOTIF_MINI_BELL} {...glass} {...ml} strokeLinejoin="round" />
            <circle cx="48" cy="72" r="6.5" fill={g} />
          </g>
          <rect x="47" y="56" width="35" height="22" rx="11" fill={g} stroke={P.surface} strokeWidth="2.5" />
          <circle cx="71" cy="67" r="7.5" fill={P.on} />
        </>
      ),
    },
    {
      label: "Quiet hours",
      draw: (g) => (
        <>
          <Backdrop ground={146} fill={g} />
          <g transform="translate(-10 0)">
            <circle cx="120" cy="42" r="6" fill={P.b} />
            <path d={NONOTIF_BELL} fill={g} stroke={g} strokeWidth="2" strokeLinejoin="round" />
            <path d="M102 66c-3 5-4 9-4 14v16" stroke={P.on} strokeOpacity="0.35" strokeWidth="4" fill="none" {...round} />
            <circle cx="120" cy="124" r="8" fill={P.b} />
          </g>
          <path d="M168 34a22 22 0 1 0 18 34 18 18 0 0 1-18-34Z" fill={P.b} stroke={P.surface} strokeWidth="3" strokeLinejoin="round" />
          <path d={sparkle(186, 40, 5)} fill={P.a} />
          <path d={sparkle(150, 96, 4)} fill={P.b} />
        </>
      ),
      mini: (g) => (
        <>
          <g transform="translate(-6 2)">
            <circle cx="48" cy="19" r="4.5" fill={P.b} />
            <path d={NONOTIF_MINI_BELL} fill={g} />
            <circle cx="48" cy="72" r="6.5" fill={P.b} />
          </g>
          <path d="M64 16a15 15 0 1 0 12 23 12 12 0 0 1-12-23Z" fill={P.b} stroke={P.surface} strokeWidth="2.5" strokeLinejoin="round" />
        </>
      ),
    },
  ],
  "no-users": [
    {
      label: "Invite by email",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <rect x="66" y="78" width="108" height="62" rx="8" fill={P.b} />
          <rect x="80" y="42" width="80" height="72" rx="6" {...glass} {...lineProps} />
          <circle cx="120" cy="62" r="9" fill={g} />
          <path d="M104 90c0-9 7-15 16-15s16 6 16 15Z" fill={g} />
          <path d="M66 86l54 32 54-32v46a8 8 0 0 1-8 8H74a8 8 0 0 1-8-8Z" fill={g} />
          <path d="M70 136l36-24M170 136l-36-24" stroke={P.on} strokeOpacity="0.3" strokeWidth="3" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="16" y="42" width="64" height="36" rx="6" fill={P.b} />
          <rect x="26" y="16" width="44" height="44" rx="4" {...glass} {...ml} />
          <circle cx="48" cy="30" r="6.5" fill={g} />
          <path d="M16 48l32 20 32-20v26a5 5 0 0 1-5 5H21a5 5 0 0 1-5-5Z" fill={g} />
        </>
      ),
    },
    {
      label: "Only you here",
      draw: (g) => (
        <>
          <Backdrop ground={146} fill={g} />
          {[72, 168].map((x) => (
            <React.Fragment key={x}>
              <circle cx={x} cy="92" r="12" {...NOUSERS_DASH} strokeWidth="2" />
              <path d={`M${x - 22} 136c0-15 10-24 22-24s22 9 22 24`} {...NOUSERS_DASH} strokeWidth="2" {...round} />
              <path d={`M${x} 87v10M${x - 5} 92h10`} stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" {...round} />
            </React.Fragment>
          ))}
          <circle cx="120" cy="70" r="18" fill={g} />
          <path d="M88 138c0-22 14-36 32-36s32 14 32 36Z" fill={g} />
        </>
      ),
      mini: (g) => (
        <>
          {[26, 70].map((x) => (
            <React.Fragment key={x}>
              <circle cx={x} cy="46" r="7" {...NOUSERS_DASH} strokeWidth="2" />
              <path d={`M${x - 11} 72c0-9 5-14 11-14s11 5 11 14`} {...NOUSERS_DASH} strokeWidth="2.2" {...round} />
            </React.Fragment>
          ))}
          <circle cx="48" cy="34" r="11" fill={g} />
          <path d="M29 76c0-14 8-22 19-22s19 8 19 22Z" fill={g} />
        </>
      ),
    },
    {
      label: "Find people",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <circle cx="92" cy="72" r="19" fill={g} />
          <path d="M56 142c0-24 16-40 36-40s36 16 36 40Z" fill={g} />
          <path d="M174 128l16 16" stroke={g} strokeWidth="10" {...round} />
          <circle cx="158" cy="112" r="22" fill={P.surface} fillOpacity="0.85" stroke={g} strokeWidth="7" />
          <circle cx="158" cy="106" r="5" {...NOUSERS_DASH} />
          <path d="M148 123c0-6 4-9 10-9s10 3 10 9" {...NOUSERS_DASH} {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <circle cx="36" cy="34" r="12" fill={g} />
          <path d="M14 76c0-15 10-24 22-24s22 9 22 24Z" fill={g} />
          <path d="M74 74l8 8" stroke={g} strokeWidth="7" {...round} />
          <circle cx="65" cy="65" r="13" fill={P.surface} fillOpacity="0.85" stroke={g} strokeWidth="5" />
        </>
      ),
    },
    {
      label: "Share invite link",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <circle cx="146" cy="60" r="16" {...NOUSERS_DASH} fill={P.surface} fillOpacity="0.86" />
          <path d="M146 53v14M139 60h14" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2.5" {...round} />
          <circle cx="122" cy="60" r="16" fill={P.b} stroke={P.surface} strokeWidth="3" />
          <circle cx="122" cy="55" r="5" fill={P.on} />
          <path d={NOUSERS_AVATAR(122, 59, 1)} fill={P.on} />
          <circle cx="98" cy="60" r="16" fill={g} stroke={P.surface} strokeWidth="3" />
          <circle cx="98" cy="55" r="5" fill={P.on} />
          <path d={NOUSERS_AVATAR(98, 59, 1)} fill={P.on} />
          <rect x="48" y="90" width="144" height="42" rx="21" {...glass} {...lineProps} />
          <circle cx="70" cy="111" r="13" fill={g} />
          <g transform="rotate(-45 70 111)">
            <rect x="60" y="107" width="12" height="8" rx="4" fill="none" stroke={P.on} strokeWidth="2.4" />
            <rect x="68" y="107" width="12" height="8" rx="4" fill="none" stroke={P.on} strokeWidth="2.4" />
          </g>
          <rect x="92" y="108" width="50" height="6" rx="3" fill={P.muted} />
          <rect x="150" y="99" width="34" height="24" rx="12" fill={P.b} />
          <rect x="161" y="105" width="9" height="11" rx="2" fill="none" stroke={P.on} strokeWidth="2" />
          <path d="M165 105v-2h8v10h-3" stroke={P.on} strokeWidth="2" fill="none" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <circle cx="42" cy="44" r="24" fill={g} />
          <g transform="rotate(-45 42 44)">
            <rect x="26" y="38" width="20" height="12" rx="6" fill="none" stroke={P.on} strokeWidth="3.5" />
            <rect x="38" y="38" width="20" height="12" rx="6" fill="none" stroke={P.on} strokeWidth="3.5" />
          </g>
          <Badge x={67} y={67} r={13} fill={P.b}>
            <circle cx="67" cy="63" r="4" fill={P.on} />
            <path d={NOUSERS_AVATAR(67, 66, 0.8)} fill={P.on} />
          </Badge>
        </>
      ),
    },
    {
      label: "Pending invite",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="66" y="36" width="108" height="106" rx="14" {...glass} {...lineProps} />
          <circle cx="120" cy="70" r="20" fill={g} />
          <circle cx="120" cy="64" r="7" fill={P.on} />
          <path d={NOUSERS_AVATAR(120, 72, 1.2)} fill={P.on} />
          <rect x="92" y="100" width="56" height="6" rx="3" fill={P.muted} />
          <rect x="100" y="114" width="40" height="12" rx="6" fill={P.b} fillOpacity="0.55" />
          <Badge x={172} y={130} r={18} fill={g}>
            <circle cx="172" cy="130" r="10" fill="none" stroke={P.on} strokeWidth="3" />
            <path d="M172 124v6l4 3" stroke={P.on} strokeWidth="3" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <rect x="16" y="14" width="52" height="62" rx="9" {...glass} {...ml} />
          <circle cx="42" cy="36" r="12" fill={g} />
          <circle cx="42" cy="33" r="4" fill={P.on} />
          <path d={NOUSERS_AVATAR(42, 37, 0.75)} fill={P.on} />
          <rect x="28" y="56" width="28" height="6" rx="3" fill={P.muted} />
          <Badge x={66} y={66} r={14} fill={g}>
            <circle cx="66" cy="66" r="8" fill="none" stroke={P.on} strokeWidth="2.6" />
            <path d="M66 61.5v4.5l3 2.5" stroke={P.on} strokeWidth="2.6" {...round} />
          </Badge>
        </>
      ),
    },
  ],
  "no-documents": [
    {
      label: "Shared with you",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <path d={DOCS_DOC(62, 40, 76, 100)} {...glass} {...lineProps} />
          <path d={DOCS_FOLD(62, 40, 76)} fill={P.muted} {...lineProps} {...round} />
          <rect x="75" y="58" width="26" height="9" rx="4.5" fill={g} />
          <rect x="75" y="80" width="46" height="6" rx="3" fill={P.muted} />
          <rect x="75" y="94" width="40" height="6" rx="3" fill={P.muted} />
          <rect x="75" y="108" width="28" height="6" rx="3" fill={P.muted} />
          <circle cx="146" cy="120" r="19" fill={P.b} stroke={P.surface} strokeWidth="3" />
          {DOCS_PERSON(146, 120, 18)}
          <circle cx="174" cy="120" r="19" fill={g} stroke={P.surface} strokeWidth="3" />
          {DOCS_PERSON(174, 120, 18)}
        </>
      ),
      mini: (g) => (
        <>
          <path d={DOCS_DOC(16, 14, 42, 56, 14, 5)} {...glass} {...ml} />
          <path d={DOCS_FOLD(16, 14, 42, 14, 5)} fill={P.muted} {...ml} {...round} />
          <rect x="23" y="38" width="22" height="6" rx="3" fill={P.muted} />
          <circle cx="50" cy="64" r="15" fill={P.b} stroke={P.surface} strokeWidth="2.5" />
          {DOCS_PERSON(50, 64, 15)}
          <circle cx="70" cy="64" r="15" fill={g} stroke={P.surface} strokeWidth="2.5" />
          {DOCS_PERSON(70, 64, 15)}
        </>
      ),
    },
    {
      label: "Start writing",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <path d={DOCS_DOC(68, 40, 80, 100)} {...glass} {...lineProps} />
          <path d={DOCS_FOLD(68, 40, 80)} fill={P.muted} {...lineProps} {...round} />
          <rect x="82" y="58" width="26" height="9" rx="4.5" fill={g} />
          <rect x="82" y="80" width="50" height="6" rx="3" fill={P.muted} />
          <rect x="82" y="94" width="36" height="6" rx="3" fill={P.muted} />
          <rect x="82" y="108" width="44" height="6" rx="3" {...DOCS_DASH} />
          <g transform="translate(140 118) rotate(35)">
            <path d="M0 0l-7-15h14Z" fill={P.surface} {...lineProps} strokeLinejoin="round" />
            <path d="M0 0l-2.6-5.6h5.2Z" fill={P.ink} />
            <rect x="-7" y="-60" width="14" height="45" fill={g} />
            <rect x="-2" y="-56" width="4" height="37" rx="2" fill={P.on} fillOpacity="0.35" />
            <rect x="-7" y="-67" width="14" height="7" fill={P.muted} />
            <path d="M-7-67v-6a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v6Z" fill={P.b} />
          </g>
        </>
      ),
      mini: (g) => (
        <>
          <path d={DOCS_DOC(14, 14, 46, 60, 14, 5)} {...glass} {...ml} />
          <path d={DOCS_FOLD(14, 14, 46, 14, 5)} fill={P.muted} {...ml} {...round} />
          <rect x="22" y="38" width="22" height="6" rx="3" fill={g} />
          <rect x="22" y="52" width="16" height="6" rx="3" fill={P.muted} />
          <g transform="translate(56 74) rotate(35)">
            <path d="M0 0l-6-12h12Z" fill={P.surface} {...ml} strokeLinejoin="round" />
            <rect x="-6" y="-44" width="12" height="32" fill={g} />
            <path d="M-6-44v-5a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v5Z" fill={P.b} />
          </g>
        </>
      ),
    },
    {
      label: "Stack of documents",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <path d={DOCS_DOC(70, 46, 72, 94)} transform="translate(26 -14)" fill={P.b} fillOpacity="0.45" />
          <g transform="translate(13 -7)">
            <path d={DOCS_DOC(70, 46, 72, 94)} fill={P.surface} {...lineProps} />
            <path d={DOCS_FOLD(70, 46, 72)} fill={P.muted} {...lineProps} {...round} />
          </g>
          <path d={DOCS_DOC(70, 46, 72, 94)} {...glass} {...lineProps} />
          <path d={DOCS_FOLD(70, 46, 72)} fill={P.muted} {...lineProps} {...round} />
          <rect x="83" y="64" width="26" height="9" rx="4.5" fill={g} />
          <rect x="83" y="86" width="44" height="6" rx="3" fill={P.muted} />
          <rect x="83" y="100" width="36" height="6" rx="3" fill={P.muted} />
          <rect x="83" y="114" width="40" height="6" rx="3" fill={P.muted} />
        </>
      ),
      mini: (g) => (
        <>
          <path d={DOCS_DOC(20, 22, 40, 54, 13, 5)} transform="translate(16 -10)" fill={P.b} fillOpacity="0.5" />
          <g transform="translate(8 -5)">
            <path d={DOCS_DOC(20, 22, 40, 54, 13, 5)} fill={P.surface} {...ml} />
          </g>
          <path d={DOCS_DOC(20, 22, 40, 54, 13, 5)} {...glass} {...ml} />
          <path d={DOCS_FOLD(20, 22, 40, 13, 5)} fill={P.muted} {...ml} {...round} />
          <rect x="27" y="46" width="22" height="6" rx="3" fill={g} />
          <rect x="27" y="58" width="16" height="6" rx="3" fill={P.muted} />
        </>
      ),
    },
    {
      label: "Drop a file here",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="52" y="86" width="136" height="54" rx="14" fill={P.surface} fillOpacity="0.5" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="6 5" />
          <path d="M120 110v18M111 120l9 9 9-9" stroke={g} strokeWidth="5" {...round} />
          <g transform="rotate(-10 120 60)">
            <path d={DOCS_DOC(92, 24, 56, 72, 18, 6)} {...glass} {...lineProps} />
            <path d={DOCS_FOLD(92, 24, 56, 18, 6)} fill={P.muted} {...lineProps} {...round} />
            <rect x="102" y="44" width="22" height="8" rx="4" fill={g} />
            <rect x="102" y="60" width="32" height="5" rx="2.5" fill={P.muted} />
            <rect x="102" y="71" width="24" height="5" rx="2.5" fill={P.muted} />
          </g>
        </>
      ),
      mini: (g) => (
        <>
          <rect x="12" y="48" width="72" height="32" rx="10" fill={P.surface} fillOpacity="0.5" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="4 4" />
          <g transform="rotate(-10 48 34)">
            <path d={DOCS_DOC(32, 12, 32, 42, 11, 4)} {...glass} {...ml} />
            <rect x="38" y="28" width="16" height="6" rx="3" fill={g} />
          </g>
          <path d="M48 58v13M42 66l6 6 6-6" stroke={g} strokeWidth="4" {...round} />
        </>
      ),
    },
    {
      label: "Document removed",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <path d={DOCS_DOC(78, 40, 76, 100)} fill={P.surface} fillOpacity="0.4" {...DOCS_DASH} />
          <path d={DOCS_FOLD(78, 40, 76)} {...DOCS_DASH} {...round} />
          <rect x="91" y="80" width="40" height="6" rx="3" fill={P.muted} fillOpacity="0.7" />
          <rect x="91" y="94" width="28" height="6" rx="3" fill={P.muted} fillOpacity="0.7" />
          <Badge x={158} y={120} r={21} fill={g}>
            <path d="M147 112h22" stroke={P.on} strokeWidth="3.5" {...round} />
            <path d="M154.5 111.5v-2a1.5 1.5 0 0 1 1.5-1.5h4a1.5 1.5 0 0 1 1.5 1.5v2" stroke={P.on} strokeWidth="2.5" {...round} />
            <path d="M150.5 116h15l-1.3 13.8a2.5 2.5 0 0 1-2.5 2.2h-7.4a2.5 2.5 0 0 1-2.5-2.2Z" fill={P.on} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <path d={DOCS_DOC(18, 14, 42, 56, 14, 5)} fill={P.surface} fillOpacity="0.4" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="4 4" />
          <rect x="25" y="38" width="20" height="6" rx="3" fill={P.muted} />
          <Badge x={64} y={64} r={17} fill={g}>
            <path d="M55.5 58h17" stroke={P.on} strokeWidth="3" {...round} />
            <path d="M58.5 61.5h11l-1 10.5a2 2 0 0 1-2 1.8h-5a2 2 0 0 1-2-1.8Z" fill={P.on} />
          </Badge>
        </>
      ),
    },
  ],
  "empty-cart": [
    {
      label: "Item added",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="102" y="44" width="38" height="34" rx="5" fill={P.b} />
          <rect x="117" y="44" width="8" height="13" fill={P.on} fillOpacity="0.55" />
          <CART_Cart g={g} />
          <Badge x={174} y={54} r={16} fill={g}>
            <path d="M174 47v14M167 54h14" stroke={P.on} strokeWidth="4" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <rect x="44" y="16" width="26" height="22" rx="4" fill={P.b} />
          <rect x="54" y="16" width="6" height="9" fill={P.on} fillOpacity="0.55" />
          <CART_MiniCart g={g} />
          <Badge x={74} y={26} r={11} fill={g}>
            <path d="M74 20.5v11M68.5 26h11" stroke={P.on} strokeWidth="3.5" {...round} />
          </Badge>
        </>
      ),
    },
    {
      label: "Item removed",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <g transform="translate(-8 0)">
            <CART_Cart g={g} />
          </g>
          <path d="M128 66c6-4 12-7 18-9" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="3 4" {...round} />
          <g transform="rotate(16 164 54)">
            <rect x="146" y="38" width="36" height="32" rx="5" fill={P.surface} {...lineProps} />
            <rect x="160" y="38" width="8" height="12" fill={P.muted} />
          </g>
          <Badge x={184} y={40} r={13} fill={g}>
            <path d="M177.5 40h13" stroke={P.on} strokeWidth="3.5" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <g transform="translate(-4 4)">
            <CART_MiniCart g={g} />
          </g>
          <g transform="rotate(16 58 28)">
            <rect x="46" y="18" width="24" height="21" rx="4" fill={P.surface} {...ml} />
          </g>
          <Badge x={70} y={22} r={10} fill={g}>
            <path d="M65 22h10" stroke={P.on} strokeWidth="3.5" {...round} />
          </Badge>
        </>
      ),
    },
    {
      label: "Shopping bag",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <path d="M94 74v-12a26 26 0 0 1 52 0v12" stroke={P.ink} strokeWidth="6" {...round} />
          <path d="M82 66h76a6 6 0 0 1 6 5.6l4.4 62a6 6 0 0 1-6 6.4H77.6a6 6 0 0 1-6-6.4l4.4-62A6 6 0 0 1 82 66Z" fill={g} />
          <path d="M86 78h68" stroke={P.on} strokeOpacity="0.35" strokeWidth="4" {...round} />
          <path d={sparkle(120, 108, 17)} fill={P.on} />
          <path d={sparkle(141, 92, 6)} fill={P.on} fillOpacity="0.7" />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M36 40v-8a12 12 0 0 1 24 0v8" stroke={P.ink} strokeWidth="5" {...round} />
          <path d="M26 34h44a4 4 0 0 1 4 3.7l3 37a4 4 0 0 1-4 4.3H23a4 4 0 0 1-4-4.3l3-37A4 4 0 0 1 26 34Z" fill={g} />
          <path d={sparkle(48, 57, 12)} fill={P.on} />
        </>
      ),
    },
    {
      label: "Browse deals",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <path d={CART_TAG} transform="translate(134 78) rotate(14)" fill={P.b} fillOpacity="0.6" />
          <g transform="translate(118 96) rotate(-16)">
            <path d="M-34 0c-12-10-22-30-6-40" stroke={P.ink} strokeWidth="3" {...round} />
            <path d={CART_TAG} fill={g} />
            <circle cx="-26" cy="0" r="6" fill={P.surface} />
            <circle cx="-2" cy="-10" r="6" stroke={P.on} strokeWidth="4" />
            <circle cx="22" cy="10" r="6" stroke={P.on} strokeWidth="4" />
            <path d="M22-15L-2 15" stroke={P.on} strokeWidth="4" {...round} />
          </g>
        </>
      ),
      mini: (g) => (
        <g transform="translate(52 50) rotate(-16) scale(0.72)">
          <path d={CART_TAG} fill={g} />
          <circle cx="-26" cy="0" r="7" fill={P.surface} />
          <circle cx="-2" cy="-10" r="6.5" stroke={P.on} strokeWidth="5" />
          <circle cx="22" cy="10" r="6.5" stroke={P.on} strokeWidth="5" />
          <path d="M22-15L-2 15" stroke={P.on} strokeWidth="5" {...round} />
        </g>
      ),
    },
    {
      label: "Order on its way",
      draw: (g) => (
        <>
          <Backdrop ground={142} fill={g} />
          <path d="M30 82h16M24 96h22M34 110h12" stroke={P.b} strokeWidth="4" {...round} />
          <rect x="56" y="56" width="86" height="66" rx="8" {...glass} {...lineProps} />
          <rect x="80" y="72" width="38" height="32" rx="5" fill={P.b} />
          <rect x="95" y="72" width="8" height="12" fill={P.on} fillOpacity="0.55" />
          <path d="M142 74h24a6 6 0 0 1 4.7 2.3l13 16.4a6 6 0 0 1 1.3 3.7V116a6 6 0 0 1-6 6H142Z" fill={g} />
          <path d="M150 82h13.5l10 13H150Z" fill={P.on} fillOpacity="0.55" strokeLinejoin="round" />
          <circle cx="84" cy="124" r="10" fill={P.surface} stroke={P.ink} strokeWidth="5" />
          <circle cx="160" cy="124" r="10" fill={P.surface} stroke={P.ink} strokeWidth="5" />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="12" y="28" width="46" height="38" rx="6" {...glass} {...ml} />
          <rect x="24" y="38" width="22" height="18" rx="3.5" fill={P.b} />
          <path d="M58 40h12a4 4 0 0 1 3.1 1.5l7.4 9.4a4 4 0 0 1 .9 2.5V62a4 4 0 0 1-4 4H58Z" fill={g} />
          <circle cx="28" cy="68" r="6.5" fill={P.surface} stroke={P.ink} strokeWidth="4" />
          <circle cx="68" cy="68" r="6.5" fill={P.surface} stroke={P.ink} strokeWidth="4" />
        </>
      ),
    },
  ],
  "no-payments": [
    {
      label: "Add a card",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="90" y="34" width="92" height="58" rx="10" transform="rotate(-10 136 63)" fill={P.b} fillOpacity="0.45" />
          <rect x="60" y="54" width="116" height="74" rx="12" fill={P.surface} fillOpacity="0.85" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="6 5" />
          <circle cx="118" cy="91" r="19" fill={g} />
          <path d="M118 82v18M109 91h18" stroke={P.on} strokeWidth="4.5" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="12" y="26" width="72" height="46" rx="9" fill={P.surface} fillOpacity="0.85" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2.5" strokeDasharray="5 4" />
          <circle cx="48" cy="49" r="14" fill={g} />
          <path d="M48 42v14M41 49h14" stroke={P.on} strokeWidth="4" {...round} />
        </>
      ),
    },
    {
      label: "Payment failed",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <g transform="rotate(-8 116 86)">
            <PAY_Card x={60} y={52} w={112} h={70} g={g} />
          </g>
          <Badge x={170} y={120} r={21} fill={g}>
            <path d="M162 112l16 16M178 112l-16 16" stroke={P.on} strokeWidth="5" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <g transform="rotate(-8 42 46)">
            <PAY_Card x={10} y={26} w={64} h={42} g={g} />
          </g>
          <Badge x={67} y={65} r={15} fill={g}>
            <path d="M61.5 59.5l11 11M72.5 59.5l-11 11" stroke={P.on} strokeWidth="4" {...round} />
          </Badge>
        </>
      ),
    },
    {
      label: "No transactions",
      draw: (g) => (
        <>
          <Backdrop ground={152} fill={g} />
          <path d="M84 34h72a8 8 0 0 1 8 8v100l-11-7-11 7-11-7-11 7-11-7-11 7-11-7-11 7V42a8 8 0 0 1 8-8Z" {...glass} {...lineProps} strokeLinejoin="round" />
          <rect x="90" y="50" width="30" height="9" rx="4.5" fill={g} />
          {[70, 88, 106].map((y) => (
            <React.Fragment key={y}>
              <rect x="90" y={y} width="38" height="10" rx="5" {...PAY_DASH} />
              <rect x="134" y={y} width="18" height="10" rx="5" {...PAY_DASH} />
            </React.Fragment>
          ))}
          <rect x="90" y="124" width="62" height="5" rx="2.5" fill={P.muted} />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M28 14h40a5 5 0 0 1 5 5v61l-8.2-5-8.2 5-8.2-5-8.2 5-8.2-5-8 5V19a5 5 0 0 1 5-5Z" {...glass} {...ml} strokeLinejoin="round" />
          <rect x="31" y="24" width="20" height="7" rx="3.5" fill={g} />
          <rect x="31" y="40" width="34" height="9" rx="4.5" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="4 3" />
          <rect x="31" y="56" width="24" height="9" rx="4.5" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="4 3" />
        </>
      ),
    },
    {
      label: "Payment pending",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <PAY_Card x={52} y={50} w={110} h={70} g={g} />
          <circle cx="166" cy="116" r="24" {...glass} {...lineProps} />
          <path d="M166 103v13l9 6" stroke={P.a} strokeWidth="5" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <PAY_Card x={10} y={24} w={62} h={40} g={g} />
          <circle cx="67" cy="63" r="17" {...glass} {...ml} />
          <path d="M67 54v9l6.5 4.5" stroke={P.a} strokeWidth="4.5" {...round} />
        </>
      ),
    },
    {
      label: "Secure payment",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <g transform="rotate(-12 96 84)">
            <rect x="52" y="58" width="84" height="54" rx="9" fill={P.b} />
            <rect x="52" y="70" width="84" height="10" fill={P.ink} fillOpacity="0.3" />
            <rect x="62" y="92" width="18" height="10" rx="3" fill={P.on} fillOpacity="0.7" />
          </g>
          <path d="M142 36l36 13v29c0 26-16 46-36 56c-20-10-36-30-36-56V49Z" fill={g} stroke={P.surface} strokeWidth="3" strokeLinejoin="round" />
          <path d="M127 84l11 11 20-21" stroke={P.on} strokeWidth="7" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <g transform="rotate(-12 34 48)">
            <rect x="10" y="34" width="48" height="32" rx="6" fill={P.b} />
            <rect x="10" y="41" width="48" height="6" fill={P.ink} fillOpacity="0.3" />
          </g>
          <path d="M60 16l22 8v18c0 16-10 28-22 34c-12-6-22-18-22-34V24Z" fill={g} stroke={P.surface} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M51 45l6.5 6.5 12-12.5" stroke={P.on} strokeWidth="5" {...round} />
        </>
      ),
    },
  ],
  "no-tasks": [
    {
      label: "Add a task",
      draw: (g) => (
        <>
          <Backdrop ground={152} fill={g} />
          <rect x="68" y="44" width="92" height="102" rx="12" {...glass} {...lineProps} />
          <rect x="94" y="36" width="40" height="16" rx="7" fill={g} />
          {[66, 90, 114].map((y, i) => (
            <React.Fragment key={y}>
              <rect x="82" y={y} width="15" height="15" rx="4.5" {...TASKS_DASH} />
              <rect x="106" y={y + 3.5} width={[40, 28, 34][i]} height="8" rx="4" {...TASKS_DASH} />
            </React.Fragment>
          ))}
          <Badge x={162} y={124} r={20} fill={g}>
            <path d="M162 115v18M153 124h18" stroke={P.on} strokeWidth="4.5" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <rect x="16" y="22" width="52" height="58" rx="10" {...glass} {...ml} />
          <rect x="30" y="15" width="24" height="12" rx="5.5" fill={g} />
          <rect x="25" y="37" width="14" height="14" rx="4" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="4 3" />
          <rect x="44" y="40" width="16" height="8" rx="4" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="4 3" />
          <Badge x={66} y={66} r={15} fill={g}>
            <path d="M66 59v14M59 66h14" stroke={P.on} strokeWidth="4" {...round} />
          </Badge>
        </>
      ),
    },
    {
      label: "Empty board",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          {[50, 100, 150].map((x, i) => (
            <React.Fragment key={x}>
              <rect x={x} y="42" width="42" height="96" rx="10" {...glass} {...lineProps} />
              <rect x={x + 8} y="52" width="22" height="6" rx="3" fill={[g, P.b, P.muted][i]} />
            </React.Fragment>
          ))}
          <rect x="56" y="66" width="30" height="24" rx="6" fill={g} />
          <rect x="62" y="73" width="16" height="4" rx="2" fill={P.on} fillOpacity="0.8" />
          <rect x="62" y="80" width="10" height="4" rx="2" fill={P.on} fillOpacity="0.5" />
          <rect x="56" y="96" width="30" height="24" rx="6" {...TASKS_DASH} />
          <rect x="106" y="66" width="30" height="24" rx="6" {...TASKS_DASH} />
          <rect x="156" y="66" width="30" height="24" rx="6" {...TASKS_DASH} />
        </>
      ),
      mini: (g) => (
        <>
          {[16, 39, 62].map((x, i) => (
            <React.Fragment key={x}>
              <rect x={x} y="24" width="19" height="50" rx="5" {...glass} {...ml} />
              <rect x={x + 4} y="31" width="11" height="5" rx="2.5" fill={[g, P.b, P.muted][i]} />
            </React.Fragment>
          ))}
          <rect x="19.5" y="41" width="12" height="13" rx="3" fill={g} />
        </>
      ),
    },
    {
      label: "Task scheduled",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="64" y="46" width="104" height="92" rx="12" {...glass} {...lineProps} />
          <path d="M76 46h80a12 12 0 0 1 12 12v12H64V58a12 12 0 0 1 12-12Z" fill={g} />
          <rect x="88" y="38" width="8" height="16" rx="4" fill={P.ink} />
          <rect x="136" y="38" width="8" height="16" rx="4" fill={P.ink} />
          {[80, 98, 116].map((y) =>
            [76, 98, 120, 142].map((x) =>
              x === 120 && y === 98 ? null : <rect key={`${x}-${y}`} x={x} y={y} width="14" height="12" rx="3" fill={P.muted} />,
            ),
          )}
          <rect x="117" y="95" width="20" height="18" rx="5" fill={g} />
          <path d="M122 104l3.5 3.5 6.5-7" stroke={P.on} strokeWidth="2.8" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="16" y="22" width="64" height="56" rx="9" {...glass} {...ml} />
          <path d="M25 22h46a9 9 0 0 1 9 9v8H16v-8a9 9 0 0 1 9-9Z" fill={g} />
          <rect x="31" y="15" width="6" height="12" rx="3" fill={P.ink} />
          <rect x="59" y="15" width="6" height="12" rx="3" fill={P.ink} />
          <rect x="24" y="48" width="12" height="10" rx="3" fill={P.muted} />
          <rect x="60" y="48" width="12" height="10" rx="3" fill={P.muted} />
          <rect x="24" y="62" width="12" height="9" rx="3" fill={P.muted} />
          <rect x="40" y="46" width="16" height="16" rx="4.5" fill={g} />
          <path d="M44 54l3 3 5.5-6" stroke={P.on} strokeWidth="2.6" {...round} />
        </>
      ),
    },
    {
      label: "Task assigned",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="64" y="44" width="104" height="44" rx="11" fill={P.b} fillOpacity="0.45" />
          <rect x="52" y="62" width="124" height="52" rx="12" {...glass} {...lineProps} />
          <rect x="66" y="80" width="16" height="16" rx="5" stroke={P.ink} strokeOpacity="0.6" strokeWidth="2" />
          <rect x="92" y="78" width="56" height="6" rx="3" fill={P.muted} />
          <rect x="92" y="92" width="36" height="6" rx="3" fill={P.muted} />
          <circle cx="170" cy="114" r="21" fill={g} stroke={P.surface} strokeWidth="3" />
          {TASKS_PERSON(170, 114, 20)}
        </>
      ),
      mini: (g) => (
        <>
          <rect x="18" y="22" width="56" height="26" rx="7" fill={P.b} fillOpacity="0.5" />
          <rect x="12" y="32" width="66" height="34" rx="9" {...glass} {...ml} />
          <rect x="20" y="42" width="13" height="13" rx="4" stroke={P.ink} strokeOpacity="0.6" strokeWidth="2.5" />
          <rect x="39" y="45.5" width="22" height="6" rx="3" fill={P.muted} />
          <circle cx="66" cy="66" r="15" fill={g} stroke={P.surface} strokeWidth="2.5" />
          {TASKS_PERSON(66, 66, 15)}
        </>
      ),
    },
    {
      label: "Overdue task",
      draw: (g) => (
        <>
          <Backdrop ground={150} groundRx={44} fill={g} />
          <path d="M98 126l-10 14M142 126l10 14" stroke={P.ink} strokeWidth="6" {...round} />
          <circle cx="92" cy="54" r="14" fill={P.b} />
          <circle cx="148" cy="54" r="14" fill={P.b} />
          <circle cx="120" cy="90" r="42" fill={g} />
          <circle cx="120" cy="90" r="32" fill="none" stroke={P.on} strokeOpacity="0.4" strokeWidth="2" />
          <path d="M120 90V68M120 90l14 9" stroke={P.on} strokeWidth="6" {...round} />
          <circle cx="120" cy="90" r="4.5" fill={P.on} />
          <Badge x={164} y={124} r={17} fill={g}>
            <path d="M164 115v10" stroke={P.on} strokeWidth="4.5" {...round} />
            <circle cx="164" cy="132" r="2.8" fill={P.on} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <path d="M36 70l-6 9M60 70l6 9" stroke={P.ink} strokeWidth="5" {...round} />
          <circle cx="29" cy="27" r="10" fill={P.b} />
          <circle cx="67" cy="27" r="10" fill={P.b} />
          <circle cx="48" cy="50" r="27" fill={g} />
          <path d="M48 50V35M48 50l9 6" stroke={P.on} strokeWidth="5" {...round} />
        </>
      ),
    },
  ],
  "no-images": [
    {
      label: "Upload a photo",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="58" y="48" width="108" height="84" rx="12" {...glass} {...lineProps} />
          <path d="M68 122l28-32 18 20 12-12 30 24Z" fill={g} strokeLinejoin="round" />
          <circle cx="136" cy="72" r="9" fill={P.b} />
          <Badge x={168} y={126} r={20} fill={g}>
            <path d="M168 135v-17M160 125l8-8 8 8" stroke={P.on} strokeWidth="4.5" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <rect x="14" y="20" width="58" height="48" rx="9" {...glass} {...ml} />
          <path d="M21 61l15-17 9 10 7-7 13 14Z" fill={g} strokeLinejoin="round" />
          <circle cx="56" cy="34" r="5.5" fill={P.b} />
          <Badge x={66} y={66} r={15} fill={g}>
            <path d="M66 73v-13M60 65.5l6-6 6 6" stroke={P.on} strokeWidth="4" {...round} />
          </Badge>
        </>
      ),
    },
    {
      label: "Empty gallery",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="70" y="42" width="48" height="42" rx="9" {...glass} {...lineProps} />
          <path d="M76 78l14-16 9 10 6-6 9 12Z" fill={g} strokeLinejoin="round" />
          <circle cx="106" cy="54" r="5" fill={P.b} />
          <rect x="124" y="42" width="48" height="42" rx="9" fill={P.surface} fillOpacity="0.5" {...IMG_DASH} />
          <rect x="70" y="90" width="48" height="42" rx="9" fill={P.surface} fillOpacity="0.5" {...IMG_DASH} />
          <rect x="124" y="90" width="48" height="42" rx="9" fill={P.surface} fillOpacity="0.5" {...IMG_DASH} />
          <path d="M148 104v14M141 111h14" stroke={P.ink} strokeOpacity="0.55" strokeWidth="3" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="18" y="18" width="28" height="28" rx="6" {...glass} {...ml} />
          <path d="M22 42l8-9 5 6 3-3 5 6Z" fill={g} strokeLinejoin="round" />
          <rect x="50" y="18" width="28" height="28" rx="6" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="4 3" />
          <rect x="18" y="50" width="28" height="28" rx="6" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="4 3" />
          <rect x="50" y="50" width="28" height="28" rx="6" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="4 3" />
          <path d="M64 58v12M58 64h12" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2.5" {...round} />
        </>
      ),
    },
    {
      label: "Broken image",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <g transform="translate(-6 2) rotate(-6 88 94)">
            <path d="M58 64a12 12 0 0 1 12-12h46l-8 20 14 18-12 20 8 26H70a12 12 0 0 1-12-12Z" {...glass} {...lineProps} strokeLinejoin="round" />
            <path d="M66 128l26-32 14 16 4 16Z" fill={g} strokeLinejoin="round" />
          </g>
          <g transform="translate(8 -2) rotate(7 142 94)">
            <path d="M116 52h38a12 12 0 0 1 12 12v60a12 12 0 0 1-12 12h-36l-8-26 12-20-14-18Z" {...glass} {...lineProps} strokeLinejoin="round" />
            <path d="M122 128l14-14 20 14Z" fill={g} strokeLinejoin="round" />
            <circle cx="144" cy="74" r="9" fill={P.b} />
          </g>
        </>
      ),
      mini: (g) => (
        <>
          <g transform="translate(-3 1) rotate(-6 32 48)">
            <path d="M14 30a8 8 0 0 1 8-8h22l-5 12 8 11-7 12 5 17H22a8 8 0 0 1-8-8Z" {...glass} {...ml} strokeLinejoin="round" />
            <path d="M19 70l16-20 8 10 2 10Z" fill={g} strokeLinejoin="round" />
          </g>
          <g transform="translate(4 -1) rotate(7 64 48)">
            <path d="M44 22h30a8 8 0 0 1 8 8v36a8 8 0 0 1-8 8H47l-5-17 7-12-8-11Z" {...glass} {...ml} strokeLinejoin="round" />
            <circle cx="66" cy="36" r="6" fill={P.b} />
          </g>
        </>
      ),
    },
    {
      label: "Take a photo",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <path d="M98 64l7-14h30l7 14Z" fill={g} strokeLinejoin="round" />
          <rect x="62" y="62" width="116" height="76" rx="14" fill={g} />
          <rect x="150" y="72" width="16" height="9" rx="4.5" fill={P.on} fillOpacity="0.7" />
          <circle cx="120" cy="100" r="27" fill={P.surface} />
          <circle cx="120" cy="100" r="19" fill={P.b} />
          <circle cx="120" cy="100" r="9" fill={P.ink} fillOpacity="0.5" />
          <circle cx="113" cy="93" r="4.5" fill={P.on} fillOpacity="0.85" />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M37 31l5-9h12l5 9Z" fill={g} strokeLinejoin="round" />
          <rect x="12" y="29" width="72" height="48" rx="10" fill={g} />
          <circle cx="48" cy="53" r="17" fill={P.surface} />
          <circle cx="48" cy="53" r="11" fill={P.b} />
          <circle cx="44" cy="49" r="3.5" fill={P.on} fillOpacity="0.85" />
        </>
      ),
    },
    {
      label: "No profile photo",
      draw: (g) => (
        <>
          <Backdrop ground={150} groundRx={44} fill={g} />
          <circle cx="120" cy="88" r="46" fill={P.surface} fillOpacity="0.6" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="6 5" />
          <circle cx="120" cy="74" r="16" fill={P.muted} stroke={P.line} strokeWidth="2" />
          <path d="M91 122a29 27 0 0 1 58 0Z" fill={P.muted} stroke={P.line} strokeWidth="2" strokeLinejoin="round" />
          <Badge x={156} y={122} r={19} fill={g}>
            <path d="M152 114l2-3h4l2 3Z" fill={P.on} />
            <rect x="146" y="114" width="20" height="14" rx="3.5" fill={P.on} />
            <circle cx="156" cy="121" r="4" fill={g} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <circle cx="44" cy="44" r="30" fill={P.surface} fillOpacity="0.6" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="5 4" />
          <circle cx="44" cy="36" r="10" fill={P.muted} />
          <path d="M26 64a18 17 0 0 1 36 0Z" fill={P.muted} />
          <Badge x={68} y={66} r={14} fill={g}>
            <rect x="60.5" y="61" width="15" height="11" rx="3" fill={P.on} />
            <circle cx="68" cy="66.5" r="3" fill={g} />
          </Badge>
        </>
      ),
    },
  ],
  "maintenance": [
    {
      label: "Scheduled maintenance",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <circle cx="112" cy="88" r="46" {...glass} {...lineProps} />
          {Array.from({ length: 12 }, (_, i) => {
            const t = (Math.PI / 6) * i;
            const k = i % 3 ? 4 : 7;
            return <path key={i} d={`M${112 + Math.cos(t) * 38} ${88 + Math.sin(t) * 38}L${112 + Math.cos(t) * (38 - k)} ${88 + Math.sin(t) * (38 - k)}`} stroke={i % 3 ? P.line : P.ink} strokeWidth="3" {...round} />;
          })}
          <path d="M112 88V64M112 88l16 10" stroke={P.ink} strokeWidth="5" {...round} />
          <circle cx="112" cy="88" r="5" fill={g} />
          <circle cx="160" cy="122" r="24" fill={P.surface} />
          <Gear x={160} y={122} r={15} fill={g} hole={P.surface} />
        </>
      ),
      mini: (g) => (
        <>
          <circle cx="44" cy="44" r="29" {...glass} {...ml} />
          <path d="M44 44V28M44 44l10 6" stroke={P.ink} strokeWidth="4.5" {...round} />
          <circle cx="68" cy="66" r="17" fill={P.surface} />
          <Gear x={68} y={66} r={10} fill={g} hole={P.surface} />
        </>
      ),
    },
    {
      label: "Update in progress",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="52" y="42" width="136" height="96" rx="12" {...glass} {...lineProps} />
          <path d="M52 62h136" {...lineProps} />
          <circle cx="66" cy="52" r="4" fill={P.b} />
          <circle cx="79" cy="52" r="4" fill={P.muted} />
          <circle cx="92" cy="52" r="4" fill={P.muted} />
          <circle cx="120" cy="90" r="20" fill={g} />
          <path d={MAINT_REFRESH(120, 90, 11)} stroke={P.on} strokeWidth="3.8" {...round} />
          <path d={MAINT_HEADS(120, 90, 11)} fill={P.on} stroke={P.on} strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="72" y="120" width="96" height="8" rx="4" fill={P.muted} />
          <rect x="72" y="120" width="60" height="8" rx="4" fill={g} />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="12" y="20" width="72" height="56" rx="9" {...glass} {...ml} />
          <circle cx="48" cy="44" r="14" fill={g} />
          <path d={MAINT_REFRESH(48, 44, 7.5)} stroke={P.on} strokeWidth="3" {...round} />
          <path d={MAINT_HEADS(48, 44, 7.5)} fill={P.on} stroke={P.on} strokeWidth="1" strokeLinejoin="round" />
          <rect x="22" y="64" width="52" height="6" rx="3" fill={P.muted} />
          <rect x="22" y="64" width="32" height="6" rx="3" fill={g} />
        </>
      ),
    },
    {
      label: "Under construction",
      draw: (g) => (
        <>
          <Backdrop ground={146} fill={g} />
          <rect x="72" y="58" width="8" height="82" rx="4" fill={P.ink} />
          <rect x="160" y="58" width="8" height="82" rx="4" fill={P.ink} />
          <path d="M62 140h28M150 140h28" stroke={P.ink} strokeWidth="6" {...round} />
          <circle cx="76" cy="52" r="8" fill={P.b} />
          <circle cx="164" cy="52" r="8" fill={P.b} />
          <rect x="54" y="70" width="132" height="32" rx="7" fill={g} />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${70 + i * 30} 102l15-32h13l-15 32Z`} fill={P.on} fillOpacity="0.85" />
          ))}
          <rect x="62" y="110" width="116" height="14" rx="7" fill={P.surface} {...lineProps} />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="24" y="26" width="6" height="52" rx="3" fill={P.ink} />
          <rect x="66" y="26" width="6" height="52" rx="3" fill={P.ink} />
          <rect x="12" y="34" width="72" height="24" rx="6" fill={g} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${22 + i * 22} 58l11-24h9l-11 24Z`} fill={P.on} fillOpacity="0.85" />
          ))}
        </>
      ),
    },
    {
      label: "Working on it",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <Gear x={104} y={98} r={28} fill={g} hole={P.surface} />
          <Gear x={152} y={66} r={16} fill={P.b} hole={P.surface} />
          <Gear x={145} y={126} r={11} fill={P.ink} hole={P.surface} />
        </>
      ),
      mini: (g) => (
        <>
          <Gear x={40} y={54} r={18} fill={g} hole={P.surface} />
          <Gear x={67} y={32} r={10} fill={P.b} hole={P.surface} />
        </>
      ),
    },
    {
      label: "Back soon",
      draw: (g) => (
        <>
          <Backdrop ground={150} groundRx={40} fill={g} />
          <path d="M96 48h48c0 22-17 30-17 42s17 20 17 42H96c0-22 17-30 17-42s-17-20-17-42Z" {...glass} {...lineProps} strokeLinejoin="round" />
          <path d="M104 60h32c-2 9-10 15-16 19c-6-4-14-10-16-19Z" fill={g} />
          <path d="M120 84v22" stroke={P.a} strokeWidth="3" strokeDasharray="3 4" {...round} />
          <path d="M100 128c3-11 12-17 20-19c8 2 17 8 20 19Z" fill={g} />
          <rect x="86" y="38" width="68" height="10" rx="5" fill={P.ink} />
          <rect x="86" y="132" width="68" height="10" rx="5" fill={P.ink} />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M33 22h30c0 14-11 19-11 26s11 12 11 26H33c0-14 11-19 11-26s-11-12-11-26Z" {...glass} {...ml} strokeLinejoin="round" />
          <path d="M38 30h20c-1 6-6 9-10 12c-4-3-9-6-10-12Z" fill={g} />
          <path d="M36 72c2-7 7-10 12-12c5 2 10 5 12 12Z" fill={g} />
          <rect x="26" y="15" width="44" height="8" rx="4" fill={P.ink} />
          <rect x="26" y="73" width="44" height="8" rx="4" fill={P.ink} />
        </>
      ),
    },
  ],
  "server-error": [
    {
      label: "Server offline",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          {[36, 72, 108].map((y) => (
            <SRV_Unit key={y} x={76} y={y} w={84} h={30} light={P.ink} bar={30} />
          ))}
          <Badge x={164} y={124} r={20} fill={g}>
            <path d="M157 118.5a9.5 9.5 0 1 0 14 0" stroke={P.on} strokeWidth="3.8" {...round} />
            <path d="M164 113v10" stroke={P.on} strokeWidth="3.8" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <rect x="22" y="14" width="46" height="20" rx="6" {...glass} {...ml} />
          <rect x="22" y="38" width="46" height="20" rx="6" {...glass} {...ml} />
          <rect x="22" y="62" width="46" height="20" rx="6" {...glass} {...ml} />
          <circle cx="31" cy="24" r="3.5" fill={P.ink} />
          <circle cx="31" cy="48" r="3.5" fill={P.ink} />
          <Badge x={67} y={65} r={15} fill={g}>
            <path d="M61.7 60.7a7.4 7.4 0 1 0 10.6 0" stroke={P.on} strokeWidth="3.2" {...round} />
            <path d="M67 56.5v8" stroke={P.on} strokeWidth="3.2" {...round} />
          </Badge>
        </>
      ),
    },
    {
      label: "Server overloaded",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <path d="M70 102A50 50 0 0 1 170 102" stroke={P.muted} strokeWidth="14" {...round} />
          <path d="M70 102A50 50 0 0 1 163.3 77" stroke={g} strokeWidth="14" {...round} />
          <path d="M120 102L152 84" stroke={P.ink} strokeWidth="6" {...round} />
          <circle cx="120" cy="102" r="8" fill={P.ink} />
          <SRV_Unit x={66} y={114} w={108} h={28} light={g} bar={44} />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M16 60A32 32 0 0 1 80 60" stroke={P.muted} strokeWidth="10" {...round} />
          <path d="M16 60A32 32 0 0 1 75.7 44" stroke={g} strokeWidth="10" {...round} />
          <path d="M48 60L68 48" stroke={P.ink} strokeWidth="5" {...round} />
          <circle cx="48" cy="60" r="6" fill={P.ink} />
        </>
      ),
    },
    {
      label: "Bug found",
      draw: (g) => (
        <>
          <Backdrop ground={150} groundRx={44} fill={g} />
          <rect x="54" y="58" width="132" height="76" rx="12" {...glass} {...lineProps} />
          <rect x="64" y="72" width="20" height="6" rx="3" fill={P.muted} />
          <rect x="64" y="86" width="14" height="6" rx="3" fill={P.muted} />
          <rect x="64" y="100" width="18" height="6" rx="3" fill={P.muted} />
          <rect x="158" y="72" width="18" height="6" rx="3" fill={P.muted} />
          <rect x="162" y="86" width="14" height="6" rx="3" fill={P.muted} />
          <path d="M98 86l-12-6M96 100H82M98 114l-12 8M142 86l12-6M144 100h14M142 114l12 8" stroke={P.ink} strokeWidth="4.5" {...round} />
          <path d="M114 50l-6-12M126 50l6-12" stroke={P.ink} strokeWidth="3.5" {...round} />
          <circle cx="120" cy="58" r="13" fill={P.ink} />
          <ellipse cx="120" cy="100" rx="26" ry="32" fill={g} />
          <path d="M120 72v56" stroke={P.on} strokeOpacity="0.45" strokeWidth="3" {...round} />
          <circle cx="109" cy="92" r="5" fill={P.on} fillOpacity="0.55" />
          <circle cx="131" cy="106" r="5" fill={P.on} fillOpacity="0.55" />
          <circle cx="109" cy="116" r="3.5" fill={P.on} fillOpacity="0.55" />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M33 46l-10-5M32 57H20M33 68l-10 6M63 46l10-5M64 57h12M63 68l10 6" stroke={P.ink} strokeWidth="4" {...round} />
          <path d="M44 22l-4-8M52 22l4-8" stroke={P.ink} strokeWidth="3" {...round} />
          <circle cx="48" cy="28" r="10" fill={P.ink} />
          <ellipse cx="48" cy="56" rx="18" ry="23" fill={g} />
          <path d="M48 36v40" stroke={P.on} strokeOpacity="0.45" strokeWidth="2.5" {...round} />
          <circle cx="40" cy="52" r="4" fill={P.on} fillOpacity="0.55" />
          <circle cx="56" cy="62" r="4" fill={P.on} fillOpacity="0.55" />
        </>
      ),
    },
    {
      label: "Cloud outage",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <path d="M80 118a20 20 0 0 1 0-40a30 30 0 0 1 56-12a24 24 0 0 1 32 26a13 13 0 0 1 0 26Z" {...glass} {...lineProps} strokeLinejoin="round" />
          <rect x="88" y="92" width="22" height="6" rx="3" fill={P.muted} />
          <path d="M128 80l-20 32h15l-8 30 28-38h-15l11-24Z" fill={g} stroke={P.surface} strokeWidth="3" strokeLinejoin="round" />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M26 60a11 11 0 0 1 0-22a17 17 0 0 1 31-7a13 13 0 0 1 18 14a7.5 7.5 0 0 1 0 15Z" {...glass} {...ml} strokeLinejoin="round" />
          <path d="M52 44l-12 18h9l-5 18 17-23h-9l6-13Z" fill={g} stroke={P.surface} strokeWidth="2.5" strokeLinejoin="round" />
        </>
      ),
    },
    {
      label: "Restarting server",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <SRV_Unit x={62} y={54} w={100} h={38} light={g} bar={44} />
          <SRV_Unit x={62} y={100} w={100} h={38} light={P.b} bar={30} />
          <Badge x={168} y={56} r={20} fill={g}>
            <path d={SRV_REFRESH(168, 56, 10)} stroke={P.on} strokeWidth="3.5" {...round} />
            <path d={SRV_HEADS(168, 56, 10)} fill={P.on} stroke={P.on} strokeWidth="1.5" strokeLinejoin="round" />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <rect x="12" y="32" width="56" height="22" rx="7" {...glass} {...ml} />
          <rect x="12" y="60" width="56" height="22" rx="7" {...glass} {...ml} />
          <circle cx="23" cy="43" r="4" fill={g} />
          <circle cx="23" cy="71" r="4" fill={P.b} />
          <Badge x={66} y={30} r={15} fill={g}>
            <path d={SRV_REFRESH(66, 30, 7.5)} stroke={P.on} strokeWidth="3" {...round} />
            <path d={SRV_HEADS(66, 30, 7.5)} fill={P.on} stroke={P.on} strokeWidth="1" strokeLinejoin="round" />
          </Badge>
        </>
      ),
    },
  ],
  "no-favorites": [
    {
      label: "Added to favorites",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="68" y="36" width="96" height="106" rx="10" {...glass} {...lineProps} />
          <rect x="80" y="48" width="72" height="44" rx="6" fill={P.b} fillOpacity="0.55" />
          <path d="M80 86l20-18 16 14 10-8 26 18v0a6 6 0 0 1-6 6H86a6 6 0 0 1-6-6Z" fill={P.b} />
          <rect x="80" y="102" width="48" height="6" rx="3" fill={P.muted} />
          <rect x="80" y="116" width="32" height="6" rx="3" fill={P.muted} />
          <Badge x={162} y={120} r={21} fill={g}>
            <path d={star(162, 121, 12, 5.4)} fill={P.on} strokeLinejoin="round" />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <rect x="16" y="12" width="46" height="60" rx="8" {...glass} {...ml} />
          <rect x="24" y="20" width="30" height="20" rx="4" fill={P.b} />
          <rect x="24" y="47" width="20" height="5" rx="2.5" fill={P.muted} />
          <Badge x={64} y={64} r={17} fill={g}>
            <path d={star(64, 65, 10, 4.4)} fill={P.on} />
          </Badge>
        </>
      ),
    },
    {
      label: "Favorites list",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="62" y="38" width="116" height="104" rx="12" {...glass} {...lineProps} />
          {[58, 84, 110].map((y, i) => (
            <React.Fragment key={y}>
              <path d={star(85, y + 7, 10, 4.4)} fill={i === 2 ? P.muted : g} />
              <rect x="102" y={y + 4} width={[58, 44, 52][i]} height="6" rx="3" fill={P.muted} />
            </React.Fragment>
          ))}
        </>
      ),
      mini: (g) => (
        <>
          <rect x="14" y="16" width="68" height="64" rx="10" {...glass} {...ml} />
          {[34, 60].map((y) => (
            <React.Fragment key={y}>
              <path d={star(32, y, 10, 4.4)} fill={g} />
              <rect x="46" y={y - 3} width="26" height="6" rx="3" fill={P.muted} />
            </React.Fragment>
          ))}
        </>
      ),
    },
    {
      label: "Star rating",
      draw: (g) => (
        <>
          <Backdrop ground={146} groundRx={70} fill={g} />
          <rect x="34" y="62" width="172" height="48" rx="24" {...glass} {...lineProps} />
          {[56, 88, 120, 152, 184].map((x, i) => (
            <path key={x} d={star(x, 87, 14, 6)} fill={i < 4 ? g : P.muted} />
          ))}
          <rect x="88" y="124" width="64" height="6" rx="3" fill={P.muted} />
        </>
      ),
      mini: (g) => (
        <>
          <path d={star(22, 56, 13, 5.6)} fill={g} />
          <path d={star(48, 44, 21, 9)} fill={g} />
          <path d={star(74, 56, 13, 5.6)} fill={P.muted} {...ml} strokeWidth="2" strokeLinejoin="round" />
        </>
      ),
    },
    {
      label: "Liked",
      draw: (g) => (
        <>
          <Backdrop ground={148} groundRx={42} fill={g} />
          <circle cx="120" cy="88" r="46" {...glass} {...lineProps} />
          <path d={FAV_HEART} transform="translate(120 90) scale(1.9)" fill={g} />
          <path d={FAV_HEART} transform="translate(176 48) scale(0.7)" fill={P.b} />
          <path d={FAV_HEART} transform="translate(68 62) scale(0.5)" fill={P.a} fillOpacity="0.6" />
          <path d={FAV_HEART} transform="translate(172 120) scale(0.45)" fill={P.b} />
        </>
      ),
      mini: (g) => (
        <>
          <circle cx="46" cy="50" r="30" {...glass} {...ml} />
          <path d={FAV_HEART} transform="translate(46 52) scale(1.25)" fill={g} />
          <path d={FAV_HEART} transform="translate(74 24) scale(0.55)" fill={P.b} />
        </>
      ),
    },
    {
      label: "Bookmarked",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="74" y="36" width="92" height="106" rx="10" {...glass} {...lineProps} />
          <rect x="88" y="54" width="32" height="6" rx="3" fill={P.muted} />
          <rect x="88" y="94" width="58" height="6" rx="3" fill={P.muted} />
          <rect x="88" y="108" width="46" height="6" rx="3" fill={P.muted} />
          <rect x="88" y="122" width="52" height="6" rx="3" fill={P.muted} />
          <path d={FAV_RIBBON} fill={g} />
          <path d={star(144, 48, 6.5, 2.8)} fill={P.on} />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="18" y="14" width="56" height="66" rx="8" {...glass} {...ml} />
          <rect x="27" y="50" width="34" height="5" rx="2.5" fill={P.muted} />
          <rect x="27" y="61" width="26" height="5" rx="2.5" fill={P.muted} />
          <path d="M44 10h22v34l-11-8-11 8Z" fill={g} />
        </>
      ),
    },
  ],
  "inbox-zero": [
    {
      label: "All caught up",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <path d={INBOX_TRAY} {...glass} {...lineProps} strokeLinejoin="round" />
          <path d={INBOX_FRONT} fill={g} />
          <Badge x={120} y={74} r={20} fill={g}>
            <path d="M111 74l6.5 6.5 12-12.5" stroke={P.on} strokeWidth="5" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <path d={INBOX_MINI_TRAY} {...glass} {...ml} strokeLinejoin="round" />
          <path d={INBOX_MINI_FRONT} fill={g} />
          <Badge x={70} y={24} r={13} fill={g}>
            <path d="M64 24l4.5 4.5 8-8.5" stroke={P.on} strokeWidth="4" {...round} />
          </Badge>
        </>
      ),
    },
    {
      label: "New mail arriving",
      draw: (g) => (
        <>
          <Backdrop ground={152} fill={g} />
          <g transform="translate(0 6)">
            <path d={INBOX_TRAY} {...glass} {...lineProps} strokeLinejoin="round" />
          </g>
          <g transform="rotate(-10 120 66)">
            <rect x="94" y="46" width="52" height="40" rx="6" fill={P.surface} {...lineProps} />
            <path d="M96 48h48l-24 19Z" fill={g} />
          </g>
          <path d="M84 34v10M100 24v10M156 22v10" stroke={P.ring} strokeWidth="3" {...round} />
          <g transform="translate(0 6)">
            <path d={INBOX_FRONT} fill={g} />
          </g>
        </>
      ),
      mini: (g) => (
        <>
          <g transform="translate(0 8)">
            <path d={INBOX_MINI_TRAY} {...glass} {...ml} strokeLinejoin="round" />
          </g>
          <g transform="rotate(-10 48 36)">
            <rect x="32" y="22" width="32" height="26" rx="4" fill={P.surface} {...ml} />
            <path d="M34 24h28l-14 12Z" fill={g} />
          </g>
          <g transform="translate(0 8)">
            <path d={INBOX_MINI_FRONT} fill={g} />
          </g>
        </>
      ),
    },
    {
      label: "Archived",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="72" y="74" width="96" height="68" rx="8" fill={g} />
          <rect x="62" y="56" width="116" height="24" rx="7" {...glass} {...lineProps} />
          <rect x="104" y="94" width="32" height="8" rx="4" fill={P.on} fillOpacity="0.55" />
          <path d="M120 22v22M110 35l10 10 10-10" stroke={P.b} strokeWidth="5" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="22" y="40" width="52" height="40" rx="6" fill={g} />
          <rect x="16" y="28" width="64" height="16" rx="5" {...glass} {...ml} />
          <rect x="38" y="52" width="20" height="6" rx="3" fill={P.on} fillOpacity="0.6" />
        </>
      ),
    },
    {
      label: "Inbox snoozed",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <path d={INBOX_TRAY} {...glass} {...lineProps} strokeLinejoin="round" />
          <path d={INBOX_FRONT} fill={g} />
          <path d={INBOX_MOON} transform="translate(162 44) scale(1.8)" fill={g} />
          <path d="M100 70h12l-12 12h12M122 60h8l-8 8h8" stroke={P.b} strokeWidth="3.5" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <g transform="translate(-4 6)">
            <path d={INBOX_MINI_TRAY} {...glass} {...ml} strokeLinejoin="round" />
            <path d={INBOX_MINI_FRONT} fill={g} />
          </g>
          <path d={INBOX_MOON} transform="translate(66 26) scale(1.25)" fill={g} />
        </>
      ),
    },
    {
      label: "Zero unread",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="62" y="52" width="116" height="84" rx="10" {...glass} {...lineProps} />
          <path d="M66 132l40-34M174 132l-40-34" stroke={P.line} strokeWidth="2" {...round} />
          <path d="M70 56h100a4 4 0 0 1 2.6 7l-46.6 40a9 9 0 0 1-12 0L67.4 63a4 4 0 0 1 2.6-7Z" fill={g} />
          <Badge x={176} y={54} r={18} fill={P.b}>
            <ellipse cx="176" cy="54" rx="5" ry="7.5" stroke={P.on} strokeWidth="3.5" />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <rect x="12" y="30" width="62" height="46" rx="7" {...glass} {...ml} />
          <path d="M17 33h52a3 3 0 0 1 2 5.2L47 59a6 6 0 0 1-8 0L15 38.2a3 3 0 0 1 2-5.2Z" fill={g} />
          <Badge x={70} y={30} r={13} fill={P.b}>
            <ellipse cx="70" cy="30" rx="4" ry="6" stroke={P.on} strokeWidth="3" />
          </Badge>
        </>
      ),
    },
  ],
  "email-sent": [
    {
      label: "On its way",
      draw: (g) => (
        <>
          <Backdrop ground={148} groundRx={44} fill={g} />
          <path d="M40 74h30M30 92h40M46 110h24" stroke={P.ring} strokeWidth="4" {...round} />
          <g transform="rotate(-8 132 92)">
            <rect x="86" y="58" width="96" height="68" rx="9" {...glass} {...lineProps} />
            <path d="M90 122l32-26M178 122l-32-26" stroke={P.line} strokeWidth="2" {...round} />
            <path d="M92 62h84a4 4 0 0 1 2.4 7.2L140 100a9 9 0 0 1-11 0L89.6 69.2A4 4 0 0 1 92 62Z" fill={g} />
          </g>
        </>
      ),
      mini: (g) => (
        <>
          <path d="M12 40h14M14 56h12" stroke={P.b} strokeWidth="4" {...round} />
          <g transform="rotate(-8 54 50)">
            <rect x="30" y="30" width="52" height="40" rx="6" {...glass} {...ml} />
            <path d="M34 33h44a3 3 0 0 1 2 5.2L60 54a6 6 0 0 1-8 0L32 38.2a3 3 0 0 1 2-5.2Z" fill={g} />
          </g>
        </>
      ),
    },
    {
      label: "Delivered to mailbox",
      draw: (g) => (
        <>
          <Backdrop ground={152} groundRx={44} fill={g} />
          <rect x="112" y="112" width="14" height="40" rx="3" fill={P.ink} />
          <path d="M96 56h52a26 26 0 0 1 26 26v38H96Z" {...glass} {...lineProps} strokeLinejoin="round" />
          <path d="M66 120V82a26 26 0 0 1 52 0v38Z" fill={g} />
          <rect x="80" y="84" width="24" height="7" rx="3.5" fill={P.on} fillOpacity="0.6" />
          <rect x="154" y="40" width="6" height="54" rx="3" fill={P.ink} />
          <path d="M160 40h22a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-22Z" fill={P.b} />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M40 30h22a16 16 0 0 1 16 16v26H40Z" {...glass} {...ml} strokeLinejoin="round" />
          <path d="M18 72V46a16 16 0 0 1 32 0v26Z" fill={g} />
          <rect x="62" y="18" width="5" height="34" rx="2.5" fill={P.ink} />
          <path d="M67 18h13a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H67Z" fill={P.b} />
        </>
      ),
    },
    {
      label: "Scheduled send",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="62" y="54" width="116" height="82" rx="10" {...glass} {...lineProps} />
          <path d="M66 132l40-34M174 132l-40-34" stroke={P.line} strokeWidth="2" {...round} />
          <path d={SENT_FLAP} fill={g} />
          <Badge x={174} y={124} r={21} fill={P.b}>
            <path d="M174 113v11l7 5" stroke={P.on} strokeWidth="4" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <rect x="12" y="22" width="60" height="44" rx="7" {...glass} {...ml} />
          <path d="M17 25h50a3 3 0 0 1 2 5.2L46 50a6 6 0 0 1-8 0L15 30.2a3 3 0 0 1 2-5.2Z" fill={g} />
          <Badge x={66} y={66} r={16} fill={P.b}>
            <path d="M66 57v9l6 4" stroke={P.on} strokeWidth="3.5" {...round} />
          </Badge>
        </>
      ),
    },
    {
      label: "Email opened",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <path d="M68 88 120 54l52 34v46a6 6 0 0 1-6 6H74a6 6 0 0 1-6-6Z" {...glass} {...lineProps} strokeLinejoin="round" />
          <rect x="86" y="40" width="68" height="72" rx="6" fill={P.surface} {...lineProps} />
          <rect x="98" y="54" width="30" height="6" rx="3" fill={P.b} />
          <rect x="98" y="68" width="44" height="6" rx="3" fill={P.muted} />
          <rect x="98" y="82" width="36" height="6" rx="3" fill={P.muted} />
          <path d="M68 90l52 34 52-34v44a6 6 0 0 1-6 6H74a6 6 0 0 1-6-6Z" fill={g} />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M14 46 48 22l34 24v28a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4Z" {...glass} {...ml} strokeLinejoin="round" />
          <rect x="26" y="16" width="44" height="44" rx="4" fill={P.surface} {...ml} />
          <rect x="34" y="26" width="22" height="5" rx="2.5" fill={P.b} />
          <path d="M14 48l34 22 34-22v26a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4Z" fill={g} />
        </>
      ),
    },
    {
      label: "Sent to everyone",
      draw: (g) => (
        <>
          <Backdrop ground={150} groundRx={44} fill={g} />
          <path d="M48 136c14 6 30 4 42-6" stroke={P.ring} strokeWidth="2.5" strokeDasharray="2 6" {...round} />
          <g transform="translate(124 96) scale(0.74)">
            <path d={SENT_PLANE_A} {...glass} {...lineProps} strokeLinejoin="round" />
            <path d={SENT_PLANE_B} fill={g} />
            <path d={SENT_PLANE_C} fill={P.b} />
          </g>
          <g transform="translate(92 50) scale(0.36)">
            <path d={SENT_PLANE_A} fill={P.b} fillOpacity="0.55" />
            <path d={SENT_PLANE_B} fill={P.b} />
          </g>
          <g transform="translate(178 126) scale(0.32)">
            <path d={SENT_PLANE_A} fill={P.b} fillOpacity="0.55" />
            <path d={SENT_PLANE_B} fill={P.b} />
          </g>
        </>
      ),
      mini: (g) => (
        <>
          <g transform="translate(42 54) scale(0.42)">
            <path d={SENT_PLANE_A} {...glass} {...ml} strokeWidth="5.5" strokeLinejoin="round" />
            <path d={SENT_PLANE_B} fill={g} />
          </g>
          <g transform="translate(68 28) scale(0.24)">
            <path d={SENT_PLANE_A} fill={P.b} fillOpacity="0.55" />
            <path d={SENT_PLANE_B} fill={P.b} />
          </g>
          <g transform="translate(72 72) scale(0.24)">
            <path d={SENT_PLANE_A} fill={P.b} fillOpacity="0.55" />
            <path d={SENT_PLANE_B} fill={P.b} />
          </g>
        </>
      ),
    },
  ],
  "no-location": [
    {
      label: "Location turned off",
      draw: (g) => (
        <>
          <Backdrop ground={148} groundRx={40} fill={g} />
          <path d={LOC_PIN} transform="translate(120 70) scale(1.15)" fill={g} />
          <circle cx="120" cy="70" r="12" fill={P.surface} />
          <path d="M88 42l64 80" stroke={P.surface} strokeWidth="12" {...round} />
          <path d="M88 42l64 80" stroke={P.ink} strokeWidth="6" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <path d={LOC_PIN} transform="translate(48 38) scale(0.8)" fill={g} />
          <circle cx="48" cy="38" r="8" fill={P.surface} />
          <path d="M26 20l44 52" stroke={P.surface} strokeWidth="10" {...round} />
          <path d="M26 20l44 52" stroke={P.ink} strokeWidth="5" {...round} />
        </>
      ),
    },
    {
      label: "Finding your location",
      draw: (g) => (
        <>
          <Backdrop ground={0} fill={g} />
          <circle cx="120" cy="90" r="54" stroke={P.ring} strokeWidth="2" strokeDasharray="2 6" {...round} />
          <circle cx="120" cy="90" r="36" fill={P.b} fillOpacity="0.25" stroke={P.b} strokeWidth="2" />
          <path d="M120 30v16M120 134v16M60 90h16M164 90h16" stroke={P.ink} strokeWidth="4" {...round} />
          <circle cx="120" cy="90" r="17" fill={g} stroke={P.surface} strokeWidth="5" />
        </>
      ),
      mini: (g) => (
        <>
          <circle cx="48" cy="48" r="26" fill={P.b} fillOpacity="0.3" stroke={P.b} strokeWidth="2.5" />
          <path d="M48 12v10M48 74v10M12 48h10M74 48h10" stroke={P.ink} strokeWidth="4" {...round} />
          <circle cx="48" cy="48" r="13" fill={g} stroke={P.surface} strokeWidth="4" />
        </>
      ),
    },
    {
      label: "Lost direction",
      draw: (g) => (
        <>
          <Backdrop ground={150} groundRx={44} fill={g} />
          <circle cx="120" cy="88" r="50" {...glass} {...lineProps} />
          <circle cx="120" cy="88" r="40" stroke={P.muted} strokeWidth="2" />
          <path d="M120 50v8M120 118v8M82 88h8M150 88h8" stroke={P.ink} strokeWidth="3" {...round} />
          <g transform="rotate(38 120 88)">
            <path d="M120 50l12 38h-24Z" fill={g} strokeLinejoin="round" />
            <path d="M120 126l12-38h-24Z" fill={P.muted} stroke={P.line} strokeWidth="1.5" strokeLinejoin="round" />
          </g>
          <circle cx="120" cy="88" r="6" fill={P.surface} stroke={P.ink} strokeWidth="2" />
        </>
      ),
      mini: (g) => (
        <>
          <circle cx="48" cy="48" r="32" {...glass} {...ml} />
          <g transform="rotate(38 48 48)">
            <path d="M48 22l9 26H39Z" fill={g} />
            <path d="M48 74l9-26H39Z" fill={P.muted} stroke={P.line} strokeWidth="1.5" strokeLinejoin="round" />
          </g>
          <circle cx="48" cy="48" r="4.5" fill={P.surface} stroke={P.ink} strokeWidth="2" />
        </>
      ),
    },
    {
      label: "Planning a route",
      draw: (g) => (
        <>
          <Backdrop ground={150} groundRx={64} fill={g} />
          <rect x="52" y="46" width="136" height="96" rx="12" {...glass} {...lineProps} />
          <path d="M52 108c30-6 46 6 70-4s40-24 66-16" stroke={P.muted} strokeWidth="6" />
          <path d="M80 124c10-28 40-8 52-26s12-28 22-40" stroke={P.a} strokeWidth="3" strokeDasharray="2 7" {...round} />
          <circle cx="80" cy="124" r="8" fill={P.b} stroke={P.surface} strokeWidth="3" />
          <path d={LOC_PIN} transform="translate(156 48) scale(0.6)" fill={g} />
          <circle cx="156" cy="48" r="6" fill={P.surface} />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M26 70c6-20 26-6 34-20s6-18 10-22" stroke={P.a} strokeWidth="3" strokeDasharray="2 6" {...round} />
          <circle cx="26" cy="70" r="7" fill={P.b} stroke={P.surface} strokeWidth="2.5" />
          <path d={LOC_PIN} transform="translate(64 32) scale(0.6)" fill={g} />
          <circle cx="64" cy="32" r="6" fill={P.surface} />
        </>
      ),
    },
    {
      label: "Pin on the globe",
      draw: (g) => (
        <>
          <Backdrop ground={150} groundRx={44} fill={g} />
          <circle cx="116" cy="94" r="48" {...glass} {...lineProps} />
          <ellipse cx="116" cy="94" rx="22" ry="48" stroke={P.line} strokeWidth="2" />
          <path d="M68 94h96M74 70h84M74 118h84" stroke={P.line} strokeWidth="2" />
          <path d={LOC_PIN} transform="translate(148 56) scale(0.8)" fill={g} />
          <circle cx="148" cy="56" r="8" fill={P.surface} />
        </>
      ),
      mini: (g) => (
        <>
          <circle cx="44" cy="52" r="30" {...glass} {...ml} />
          <ellipse cx="44" cy="52" rx="13" ry="30" stroke={P.line} strokeWidth="2" />
          <path d="M14 52h60" stroke={P.line} strokeWidth="2" />
          <path d={LOC_PIN} transform="translate(64 30) scale(0.6)" fill={g} />
          <circle cx="64" cy="30" r="6" fill={P.surface} />
        </>
      ),
    },
  ],
  "secure": [
    {
      label: "Two-step verification",
      draw: (g) => (
        <>
          <Backdrop ground={150} groundRx={44} fill={g} />
          <rect x="86" y="28" width="68" height="118" rx="14" {...glass} {...lineProps} />
          <rect x="108" y="36" width="24" height="5" rx="2.5" fill={P.muted} />
          <rect x="98" y="58" width="44" height="6" rx="3" fill={P.muted} />
          {[96, 108, 120, 132, 144].slice(0, 4).map((x, i) => (
            <rect key={x} x={x - 4} y="76" width="10" height="14" rx="3" fill={i < 3 ? g : P.muted} />
          ))}
          <path d={SECURE_SHIELD} transform="translate(160 116) scale(0.5)" fill={P.surface} />
          <path d={SECURE_SHIELD} transform="translate(160 116) scale(0.42)" fill={g} />
          <path d="M152 116l5.5 5.5 10-10.5" stroke={P.on} strokeWidth="4.5" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="22" y="12" width="42" height="72" rx="9" {...glass} {...ml} />
          {[30, 40, 50].map((x) => (
            <rect key={x} x={x - 3} y="36" width="8" height="11" rx="2.5" fill={g} />
          ))}
          <path d={SECURE_SHIELD} transform="translate(66 64) scale(0.38)" fill={P.surface} />
          <path d={SECURE_SHIELD} transform="translate(66 64) scale(0.31)" fill={g} />
          <path d="M60 64l4 4 7.5-8" stroke={P.on} strokeWidth="3.5" {...round} />
        </>
      ),
    },
    {
      label: "Fingerprint sign-in",
      draw: (g) => (
        <>
          <Backdrop ground={150} groundRx={44} fill={g} />
          <rect x="70" y="38" width="100" height="104" rx="22" {...glass} {...lineProps} />
          <path d="M106 112c-4-6-6-13-6-20a20 20 0 0 1 40 0" stroke={g} strokeWidth="5" {...round} />
          <path d="M94 74a30 30 0 0 1 52 0M150 92c0 12-2 20-6 28" stroke={g} strokeWidth="5" {...round} />
          <path d="M120 92c0 12 2 22 8 30M114 124c-6-8-8-18-8-30" stroke={P.b} strokeWidth="5" {...round} />
          <path d="M92 104c-2-4-2-8-2-12" stroke={P.b} strokeWidth="5" {...round} />
          <path d="M102 58a40 40 0 0 1 36 0" stroke={P.b} strokeWidth="5" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M36 68c-3-5-5-11-5-17a17 17 0 0 1 34 0" stroke={g} strokeWidth="5" {...round} />
          <path d="M24 34a28 28 0 0 1 48 0M74 52c0 10-2 17-5 23" stroke={g} strokeWidth="5" {...round} />
          <path d="M48 51c0 10 2 18 7 25M42 78c-4-7-6-15-6-25" stroke={P.b} strokeWidth="5" {...round} />
        </>
      ),
    },
    {
      label: "Protected payment",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="52" y="50" width="112" height="72" rx="12" {...glass} {...lineProps} />
          <rect x="53" y="66" width="110" height="13" fill={P.b} fillOpacity="0.55" />
          <rect x="64" y="94" width="20" height="14" rx="3" fill={P.b} />
          <rect x="92" y="100" width="30" height="5" rx="2.5" fill={P.muted} />
          <path d={SECURE_SHIELD} transform="translate(166 108) scale(0.58)" fill={P.surface} />
          <path d={SECURE_SHIELD} transform="translate(166 108) scale(0.5)" fill={g} />
          <path d="M157 108l6.5 6.5 12-12.5" stroke={P.on} strokeWidth="5" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="10" y="24" width="60" height="40" rx="8" {...glass} {...ml} />
          <rect x="11" y="33" width="58" height="7" fill={P.b} fillOpacity="0.6" />
          <path d={SECURE_SHIELD} transform="translate(68 62) scale(0.42)" fill={P.surface} />
          <path d={SECURE_SHIELD} transform="translate(68 62) scale(0.35)" fill={g} />
          <path d="M61 62l4.5 4.5 8.5-9" stroke={P.on} strokeWidth="4" {...round} />
        </>
      ),
    },
    {
      label: "Password set",
      draw: (g) => (
        <>
          <Backdrop ground={146} groundRx={64} fill={g} />
          <rect x="52" y="52" width="48" height="6" rx="3" fill={P.muted} />
          <rect x="44" y="66" width="152" height="40" rx="12" {...glass} {...lineProps} />
          {[66, 84, 102, 120, 138].map((x) => (
            <circle key={x} cx={x} cy="86" r="5.5" fill={g} />
          ))}
          <Badge x={178} y={86} r={14} fill={g}>
            <path d="M172 86l4 4 7.5-8" stroke={P.on} strokeWidth="3.5" {...round} />
          </Badge>
          <rect x="52" y="118" width="64" height="6" rx="3" fill={P.muted} />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="10" y="32" width="76" height="32" rx="10" {...glass} {...ml} />
          {[26, 40, 54].map((x) => (
            <circle key={x} cx={x} cy="48" r="5" fill={g} />
          ))}
          <rect x="66" y="40" width="3.5" height="16" rx="1.75" fill={P.a} />
        </>
      ),
    },
    {
      label: "Account protected",
      draw: (g) => (
        <>
          <Backdrop ground={150} groundRx={44} fill={g} />
          <circle cx="112" cy="86" r="48" {...glass} {...lineProps} />
          <circle cx="112" cy="72" r="16" fill={P.b} />
          <path d="M82 118a30 24 0 0 1 60 0" fill={P.b} />
          <path d={SECURE_SHIELD} transform="translate(160 114) scale(0.56)" fill={P.surface} />
          <path d={SECURE_SHIELD} transform="translate(160 114) scale(0.48)" fill={g} />
          <path d="M151 114l6.5 6.5 12-12.5" stroke={P.on} strokeWidth="5" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <circle cx="42" cy="44" r="28" {...glass} {...ml} />
          <circle cx="42" cy="36" r="9" fill={P.b} />
          <path d="M26 62a16 13 0 0 1 32 0" fill={P.b} />
          <path d={SECURE_SHIELD} transform="translate(66 66) scale(0.4)" fill={P.surface} />
          <path d={SECURE_SHIELD} transform="translate(66 66) scale(0.33)" fill={g} />
          <path d="M59 66l4.5 4.5 8.5-9" stroke={P.on} strokeWidth="4" {...round} />
        </>
      ),
    },
  ],
  "expired": [
    {
      label: "Time ran out",
      draw: (g) => (
        <>
          <Backdrop ground={150} groundRx={44} fill={g} />
          <path d="M80 50l14-12M160 50l-14-12" stroke={P.ink} strokeWidth="7" {...round} />
          <circle cx="120" cy="90" r="48" fill={g} />
          <circle cx="120" cy="90" r="37" {...glass} />
          {Array.from({ length: 12 }, (_, i) => {
            const t = (Math.PI / 6) * i;
            return <circle key={i} cx={120 + Math.cos(t) * 29} cy={90 + Math.sin(t) * 29} r={i % 3 === 0 ? 2.6 : 1.6} fill={P.ink} fillOpacity="0.6" />;
          })}
          <path d="M120 90V66M120 90l-4-14" stroke={P.ink} strokeWidth="4.5" {...round} />
          <circle cx="120" cy="90" r="4" fill={P.a} />
          <Badge x={164} y={128} r={17} fill={P.b}>
            <path d="M164 120v9" stroke={P.on} strokeWidth="4" {...round} />
            <circle cx="164" cy="135" r="2.4" fill={P.on} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <path d="M20 26l9-8M76 26l-9-8" stroke={P.ink} strokeWidth="5.5" {...round} />
          <circle cx="48" cy="52" r="30" fill={g} />
          <circle cx="48" cy="52" r="21" {...glass} />
          <path d="M48 52V38M48 52l-3-9" stroke={P.ink} strokeWidth="4" {...round} />
          <circle cx="48" cy="52" r="3" fill={P.a} />
        </>
      ),
    },
    {
      label: "Card expired",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <g transform="rotate(-6 112 88)">
            <rect x="56" y="52" width="112" height="72" rx="12" {...glass} {...lineProps} />
            <rect x="57" y="66" width="110" height="13" fill={P.muted} />
            <rect x="68" y="92" width="20" height="14" rx="3" fill={P.muted} />
            <rect x="120" y="100" width="34" height="10" rx="5" fill={g} />
          </g>
          <Badge x={170} y={120} r={21} fill={g}>
            <path d="M170 108v12l8 5" stroke={P.on} strokeWidth="4.5" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <g transform="rotate(-6 40 44)">
            <rect x="10" y="24" width="60" height="40" rx="8" {...glass} {...ml} />
            <rect x="11" y="33" width="58" height="7" fill={P.muted} />
          </g>
          <Badge x={66} y={64} r={16} fill={g}>
            <path d="M66 55v9l6 4" stroke={P.on} strokeWidth="3.5" {...round} />
          </Badge>
        </>
      ),
    },
    {
      label: "Link expired",
      draw: (g) => (
        <>
          <Backdrop ground={150} groundRx={44} fill={g} />
          <path d={EXP_LINK} transform="translate(98 108) rotate(-40) scale(1.3)" stroke={g} strokeWidth="7" />
          <path d={EXP_LINK} transform="translate(142 68) rotate(-40) scale(-1.3 1.3)" stroke={P.b} strokeWidth="7" />
          <path d="M112 74l-6-10M104 86l-12-2M136 102l12 2M128 114l6 10" stroke={P.ink} strokeWidth="3.5" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <path d={EXP_LINK} transform="translate(34 62) rotate(-40)" stroke={g} strokeWidth="7" />
          <path d={EXP_LINK} transform="translate(62 34) rotate(-40) scale(-1 1)" stroke={P.b} strokeWidth="7" />
        </>
      ),
    },
    {
      label: "Date has passed",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="66" y="42" width="108" height="100" rx="12" {...glass} {...lineProps} />
          <path d="M66 54a12 12 0 0 1 12-12h84a12 12 0 0 1 12 12v12H66Z" fill={g} />
          <path d="M92 34v16M148 34v16" stroke={P.ink} strokeWidth="5" {...round} />
          {[0, 1, 2, 3].map((c) =>
            [0, 1, 2].map((r) => {
              const hit = c === 2 && r === 1;
              return <rect key={`${c}-${r}`} x={80 + c * 22} y={76 + r * 20} width="14" height="12" rx="3" fill={hit ? g : P.muted} />;
            }),
          )}
          <path d="M126 98l8 8M134 98l-8 8" stroke={P.on} strokeWidth="2.5" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="16" y="20" width="64" height="60" rx="9" {...glass} {...ml} />
          <path d="M16 29a9 9 0 0 1 9-9h46a9 9 0 0 1 9 9v7H16Z" fill={g} />
          <path d="M39 48l18 18M57 48 39 66" stroke={P.ink} strokeWidth="5" {...round} />
        </>
      ),
    },
    {
      label: "Session timed out",
      draw: (g) => (
        <>
          <Backdrop ground={150} groundRx={64} fill={g} />
          <rect x="50" y="40" width="140" height="102" rx="12" {...glass} {...lineProps} />
          <path d="M50 52a12 12 0 0 1 12-12h116a12 12 0 0 1 12 12v8H50Z" fill={P.muted} />
          <circle cx="64" cy="50" r="3.5" fill={P.b} />
          <circle cx="76" cy="50" r="3.5" fill={P.b} fillOpacity="0.6" />
          <circle cx="120" cy="100" r="26" stroke={P.muted} strokeWidth="8" />
          <circle cx="120" cy="100" r="26" stroke={g} strokeWidth="8" strokeDasharray="122 200" transform="rotate(-90 120 100)" strokeLinecap="round" />
          <path d="M120 100V86" stroke={P.ink} strokeWidth="4" {...round} />
          <circle cx="120" cy="100" r="3.5" fill={P.ink} />
        </>
      ),
      mini: (g) => (
        <>
          <circle cx="48" cy="48" r="28" stroke={P.muted} strokeWidth="9" />
          <circle cx="48" cy="48" r="28" stroke={g} strokeWidth="9" strokeDasharray="132 200" transform="rotate(-90 48 48)" strokeLinecap="round" />
          <path d="M48 48V34" stroke={P.ink} strokeWidth="4.5" {...round} />
          <circle cx="48" cy="48" r="4" fill={P.ink} />
        </>
      ),
    },
  ],
  "error": [
    {
      label: "Form error",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <rect x="58" y="34" width="124" height="110" rx="12" {...glass} {...lineProps} />
          <rect x="72" y="48" width="36" height="6" rx="3" fill={P.muted} />
          <rect x="72" y="60" width="96" height="20" rx="6" stroke={P.line} strokeWidth="2" />
          <rect x="72" y="90" width="28" height="6" rx="3" fill={P.muted} />
          <rect x="72" y="102" width="96" height="20" rx="6" stroke={g} strokeWidth="3" />
          <rect x="72" y="128" width="54" height="5" rx="2.5" fill={P.b} />
          <Badge x={168} y={112} r={14} fill={g}>
            <path d="M163 107l10 10M173 107l-10 10" stroke={P.on} strokeWidth="3.5" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <rect x="12" y="34" width="68" height="28" rx="8" {...glass} stroke={g} strokeWidth="3.5" />
          <rect x="22" y="45" width="26" height="6" rx="3" fill={P.muted} />
          <rect x="16" y="70" width="40" height="6" rx="3" fill={P.b} />
          <Badge x={74} y={34} r={13} fill={g}>
            <path d="M69 29l10 10M79 29 69 39" stroke={P.on} strokeWidth="3.5" {...round} />
          </Badge>
        </>
      ),
    },
    {
      label: "Page crashed",
      draw: (g) => (
        <>
          <Backdrop ground={150} groundRx={64} fill={g} />
          <g transform="rotate(-4 90 90) translate(-6 2)">
            <path d={ERR_LEFT} {...glass} {...lineProps} strokeLinejoin="round" />
            <circle cx="68" cy="52" r="3" fill={P.b} />
            <circle cx="78" cy="52" r="3" fill={P.b} fillOpacity="0.6" />
            <rect x="68" y="66" width="38" height="26" rx="5" fill={g} />
            <rect x="68" y="102" width="40" height="6" rx="3" fill={P.muted} />
            <rect x="68" y="116" width="30" height="6" rx="3" fill={P.muted} />
          </g>
          <g transform="rotate(5 150 90) translate(8 4)">
            <path d={ERR_RIGHT} {...glass} {...lineProps} strokeLinejoin="round" />
            <rect x="136" y="66" width="36" height="6" rx="3" fill={P.muted} />
            <rect x="136" y="80" width="26" height="6" rx="3" fill={P.muted} />
            <rect x="138" y="102" width="34" height="6" rx="3" fill={P.muted} />
          </g>
        </>
      ),
      mini: (g) => (
        <>
          <g transform="translate(-26 -6) scale(0.6) rotate(-4 90 90) translate(-4 0)">
            <path d={ERR_LEFT} {...glass} {...ml} strokeWidth="4" strokeLinejoin="round" />
            <rect x="68" y="62" width="40" height="32" rx="6" fill={g} />
          </g>
          <g transform="translate(-26 -6) scale(0.6) rotate(5 150 90) translate(10 4)">
            <path d={ERR_RIGHT} {...glass} {...ml} strokeWidth="4" strokeLinejoin="round" />
            <rect x="136" y="70" width="34" height="10" rx="5" fill={P.muted} />
          </g>
        </>
      ),
    },
    {
      label: "Upload failed",
      draw: (g) => (
        <>
          <Backdrop ground={150} fill={g} />
          <path d={ERR_CLOUD} fill={g} />
          <path d="M120 116V86M108 97l12-12 12 12" stroke={P.on} strokeWidth="6" {...round} />
          <Badge x={164} y={122} r={18} fill={P.b}>
            <path d="M157 115l14 14M171 115l-14 14" stroke={P.on} strokeWidth="4" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <path d={ERR_CLOUD} transform="translate(-34 -24) scale(0.68)" fill={g} />
          <path d="M48 58V40M40 47l8-8 8 8" stroke={P.on} strokeWidth="5" {...round} />
          <Badge x={70} y={64} r={13} fill={P.b}>
            <path d="M65 59l10 10M75 59 65 69" stroke={P.on} strokeWidth="3.5" {...round} />
          </Badge>
        </>
      ),
    },
    {
      label: "Error message",
      draw: (g) => (
        <>
          <Backdrop ground={146} groundRx={70} fill={g} />
          <rect x="52" y="44" width="136" height="38" rx="12" fill={P.surface} fillOpacity="0.5" stroke={P.line} strokeOpacity="0.6" strokeWidth="2" />
          <rect x="38" y="72" width="164" height="50" rx="14" {...glass} {...lineProps} />
          <circle cx="64" cy="97" r="14" fill={g} />
          <path d="M58.5 91.5l11 11M69.5 91.5l-11 11" stroke={P.on} strokeWidth="3.5" {...round} />
          <rect x="88" y="86" width="64" height="6" rx="3" fill={P.ink} fillOpacity="0.5" />
          <rect x="88" y="100" width="44" height="6" rx="3" fill={P.muted} />
          <path d="M178 92l8 8M186 92l-8 8" stroke={P.ink} strokeWidth="2.5" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="8" y="32" width="80" height="34" rx="11" {...glass} {...ml} />
          <circle cx="26" cy="49" r="10" fill={g} />
          <path d="M22 45l8 8M30 45l-8 8" stroke={P.on} strokeWidth="3" {...round} />
          <rect x="42" y="42" width="34" height="5" rx="2.5" fill={P.ink} fillOpacity="0.5" />
          <rect x="42" y="52" width="22" height="5" rx="2.5" fill={P.muted} />
        </>
      ),
    },
    {
      label: "Bug found",
      draw: (g) => (
        <>
          <Backdrop ground={150} groundRx={44} fill={g} />
          <path d="M84 86l-14-6M84 104H66M86 120l-14 10M156 86l14-6M156 104h18M154 120l14 10M110 52l-8-12M130 52l8-12" stroke={P.ink} strokeWidth="4.5" {...round} />
          <circle cx="120" cy="62" r="16" fill={P.ink} />
          <ellipse cx="120" cy="102" rx="38" ry="44" fill={g} />
          <path d="M120 62v84" stroke={P.on} strokeOpacity="0.55" strokeWidth="3" />
          <circle cx="104" cy="94" r="6" fill={P.on} fillOpacity="0.45" />
          <circle cx="136" cy="112" r="6" fill={P.on} fillOpacity="0.45" />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M28 46l-10-4M28 60H16M30 72l-9 7M68 46l10-4M68 60h12M66 72l9 7" stroke={P.ink} strokeWidth="4" {...round} />
          <circle cx="48" cy="26" r="11" fill={P.ink} />
          <ellipse cx="48" cy="56" rx="22" ry="27" fill={g} />
          <path d="M48 30v53" stroke={P.on} strokeOpacity="0.55" strokeWidth="2.5" />
        </>
      ),
    },
  ],
  "no-integrations": [
    {
      label: "Pieces connected",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <g transform="rotate(-6 118 89)">
            <path d={INT_RIGHT} transform="translate(3 0)" {...glass} {...lineProps} strokeLinejoin="round" />
            <path d={INT_LEFT} fill={g} />
          </g>
          <Badge x={170} y={58} r={17} fill={g}>
            <path d="M162 58l5.5 5.5 10-10.5" stroke={P.on} strokeWidth="4.5" {...round} />
          </Badge>
        </>
      ),
      mini: (g) => (
        <>
          <g transform="rotate(-6 48 48) translate(-71 -32)">
            <path d="M118 64h32v32h-32V86a6 6 0 1 0 0-12Z" transform="translate(4 0)" {...glass} {...ml} strokeLinejoin="round" />
            <path d="M90 64h32v10a6 6 0 1 1 0 12v10H90Z" fill={g} />
          </g>
          <Badge x={74} y={30} r={12} fill={g}>
            <path d="M68 30l4 4 7.5-8" stroke={P.on} strokeWidth="3.5" {...round} />
          </Badge>
        </>
      ),
    },
    {
      label: "Plug in an app",
      draw: (g) => (
        <>
          <Backdrop ground={148} groundRx={64} fill={g} />
          <rect x="142" y="56" width="52" height="64" rx="12" {...glass} {...lineProps} />
          <rect x="160" y="74" width="16" height="7" rx="3.5" fill={P.ink} />
          <rect x="160" y="95" width="16" height="7" rx="3.5" fill={P.ink} />
          <path d="M40 112c10 0 14-24 32-24" stroke={P.ink} strokeWidth="6" {...round} />
          <rect x="108" y="74" width="20" height="7" rx="3.5" fill={P.ink} />
          <rect x="108" y="95" width="20" height="7" rx="3.5" fill={P.ink} />
          <rect x="68" y="66" width="44" height="44" rx="10" fill={g} />
          <rect x="80" y="82" width="20" height="12" rx="6" fill={P.on} fillOpacity="0.45" />
          <path d="M132 64v-8M138 70l6-6" stroke={P.b} strokeWidth="3.5" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="58" y="28" width="28" height="40" rx="8" {...glass} {...ml} />
          <rect x="66" y="38" width="10" height="5" rx="2.5" fill={P.ink} />
          <rect x="66" y="53" width="10" height="5" rx="2.5" fill={P.ink} />
          <rect x="40" y="38" width="14" height="5" rx="2.5" fill={P.ink} />
          <rect x="40" y="53" width="14" height="5" rx="2.5" fill={P.ink} />
          <rect x="12" y="30" width="32" height="36" rx="8" fill={g} />
        </>
      ),
    },
    {
      label: "Add an app",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <rect x="76" y="44" width="40" height="40" rx="11" fill={g} />
          <rect x="124" y="44" width="40" height="40" rx="11" {...glass} {...lineProps} />
          <circle cx="144" cy="64" r="9" fill={P.b} />
          <rect x="76" y="92" width="40" height="40" rx="11" {...glass} {...lineProps} />
          <path d="M86 112l10-10 10 10-10 10Z" fill={P.b} />
          <rect x="124" y="92" width="40" height="40" rx="11" stroke={P.ink} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="4 4" />
          <path d="M144 104v16M136 112h16" stroke={P.a} strokeWidth="4" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <rect x="16" y="16" width="28" height="28" rx="8" fill={g} />
          <rect x="52" y="16" width="28" height="28" rx="8" {...glass} {...ml} />
          <rect x="16" y="52" width="28" height="28" rx="8" {...glass} {...ml} />
          <rect x="52" y="52" width="28" height="28" rx="8" stroke={P.ink} strokeOpacity="0.6" strokeWidth="2.5" strokeDasharray="4 4" />
          <path d="M66 59v14M59 66h14" stroke={P.a} strokeWidth="3.5" {...round} />
        </>
      ),
    },
    {
      label: "Syncing apps",
      draw: (g) => (
        <>
          <Backdrop ground={148} groundRx={64} fill={g} />
          <rect x="48" y="66" width="46" height="46" rx="12" fill={g} />
          <rect x="62" y="83" width="18" height="12" rx="6" fill={P.on} fillOpacity="0.45" />
          <rect x="146" y="66" width="46" height="46" rx="12" {...glass} {...lineProps} />
          <circle cx="169" cy="89" r="9" fill={P.b} />
          <path d="M92 56c14-18 42-18 56 0M148 56l2-11M148 56l-11-1" stroke={P.a} strokeWidth="4" {...round} />
          <path d="M148 122c-14 18-42 18-56 0M92 122l-2 11M92 122l11 1" stroke={P.b} strokeWidth="4" {...round} />
        </>
      ),
      mini: (g) => (
        <>
          <path d="M22 44a26 26 0 0 1 48-12M70 20v12H58" stroke={g} strokeWidth="6" {...round} />
          <path d="M74 52a26 26 0 0 1-48 12M26 76V64h12" stroke={P.b} strokeWidth="6" {...round} />
        </>
      ),
    },
    {
      label: "Integration settings",
      draw: (g) => (
        <>
          <Backdrop ground={148} fill={g} />
          <path d={INT_PIECE} transform="translate(104 86) scale(1.3)" {...glass} {...lineProps} strokeWidth="1.6" strokeLinejoin="round" />
          <Gear x={140} y={122} r={18} fill={g} hole={P.surface} />
        </>
      ),
      mini: (g) => (
        <>
          <path d={INT_PIECE} transform="translate(38 40) scale(0.95)" {...glass} {...ml} strokeWidth="2.6" strokeLinejoin="round" />
          <Gear x={60} y={68} r={13} fill={g} hole={P.surface} />
        </>
      ),
    },
  ],
};
