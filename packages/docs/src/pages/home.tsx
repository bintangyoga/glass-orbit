import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight, Copy, Mail, Menu, Pencil, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@registry/dialog";
import { ColorPicker, ColorPickerContent, ColorPickerSwatchTrigger } from "@registry/color-picker";
import { HighlightedCode } from "@/components/highlighted-code";
import "./landing/landing.css";
import { VERSION } from "@/lib/version";
import { OrbitMark } from "@/components/orbit-mark";

const GITHUB = "https://github.com/bintangyoga/glass-orbit";

type Item = { id: string; name: string; desc: string; preview: ReactNode };

/** Order matters: the first five orbit on narrower screens, the first four on phones. */
const COMPONENTS: Item[] = [
  {
    id: "button",
    name: "Button",
    desc: "Six variants, pill or rounded, 44px touch targets.",
    preview: <span className="m-btn">Get started</span>,
  },
  {
    id: "dialog",
    name: "Dialog",
    desc: "Modal on desktop, bottom sheet on phones. One import.",
    preview: (
      <span className="m-dlg">
        <strong>Delete project?</strong>
        <span className="m-row">
          <span className="m-x">Cancel</span>
          <span className="m-x d">Delete</span>
        </span>
      </span>
    ),
  },
  {
    id: "card",
    name: "Card",
    desc: "Glass, solid or outline surfaces for any content.",
    preview: (
      <span className="m-stat">
        <small>Uptime</small>
        <strong>99.98%</strong>
        <span className="m-bars">
          {[0.55, 0.7, 0.5, 0.9, 0.75, 1].map((h, i) => (
            <i key={i} style={{ "--h": h } as CSSProperties} />
          ))}
        </span>
      </span>
    ),
  },
  {
    id: "tabs",
    name: "Tabs",
    desc: "Segmented or underline, full width on phones.",
    preview: (
      <span className="m-tabs">
        <span>Deploy</span>
        <span>Logs</span>
      </span>
    ),
  },
  {
    id: "badge",
    name: "Badge",
    desc: "Status, counts and live dots that glow in your accent.",
    preview: (
      <span className="m-row">
        <span className="m-badge">
          <i />
          Live
        </span>
        <span className="m-badge p">v{VERSION}</span>
      </span>
    ),
  },
  {
    id: "input",
    name: "Input",
    desc: "48px on phones with 16px text, so iOS never zooms.",
    preview: (
      <span className="m-in">
        <Mail className="i" aria-hidden />
        <span>you@studio.dev</span>
      </span>
    ),
  },
  {
    id: "dropdown-menu",
    name: "Dropdown menu",
    desc: "A menu on desktop, an action sheet on phones.",
    preview: (
      <span className="m-menu">
        <span>
          <Pencil className="i" aria-hidden />
          Rename
        </span>
        <span>
          <Copy className="i" aria-hidden />
          Duplicate
        </span>
        <span className="d">
          <Trash2 className="i" aria-hidden />
          Delete
        </span>
      </span>
    ),
  },
];

const route = (id: string) => `/docs/components/${id}`;

/** Brand cores to try. The first matches the default theme. */
const CORES = [
  { name: "Orbit", p: "#3087ed", a: "#3dc3fb" },
  { name: "Sunset", p: "#f97316", a: "#fbbf24" },
  { name: "Emerald", p: "#10b981", a: "#34d399" },
  { name: "Rose", p: "#e0457b", a: "#ffb03b" },
  { name: "Violet", p: "#7c5cff", a: "#f0abfc" },
];

/** A lighter accent for a custom primary: 40% towards white. */
const lift = (hex: string) =>
  "#" +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.6 + 255 * 0.4)
        .toString(16)
        .padStart(2, "0")
    )
    .join("");

const NAV = [
  { label: "Docs", href: "/docs" },
  { label: "Components", href: "#components" },
  { label: "Theming", href: "/docs/theming" },
  { label: "GitHub", href: GITHUB },
];

const external = (href: string) =>
  href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {};

export default function Home() {
  const [core, setCore] = useState({ i: 0, p: CORES[0].p, a: CORES[0].a });
  const [copied, setCopied] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const pathsRef = useRef<HTMLDivElement>(null);
  const replayRef = useRef<() => void>(() => {});

  const pickCore = (i: number) => setCore({ i, p: CORES[i].p, a: CORES[i].a });
  const nextCore = () => pickCore((core.i + 1 + CORES.length) % CORES.length);
  const customCore = (p: string) => {
    if (!/^#[0-9a-f]{6}$/i.test(p)) return;
    const preset = CORES.findIndex((c) => c.p === p.toLowerCase());
    if (preset >= 0) pickCore(preset);
    else setCore({ i: -1, p, a: lift(p) });
  };

  const copy = () => {
    navigator.clipboard
      ?.writeText("npx glass-orbit init")
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1400);
      })
      .catch(() => {});
  };

  useEffect(() => {
    const root = rootRef.current;
    const hero = heroRef.current;
    const scene = sceneRef.current;
    const paths = pathsRef.current;
    if (!root || !hero || !scene || !paths) return;

    const cleanups: Array<() => void> = [];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const phone = () => root.clientWidth <= 720;

    // Pause the orbit while the hero is off screen.
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(([entry]) => scene.classList.toggle("off", !entry.isIntersecting));
      io.observe(scene);
      cleanups.push(() => io.disconnect());
    }
    if (reduce) return () => cleanups.forEach((fn) => fn());

    // Desktop only: the mouse tilts the system a little.
    let target = 0;
    let current = 0;
    let raf = 0;
    const loop = () => {
      current += (target - current) * 0.08;
      scene.style.setProperty("--ry", `${current.toFixed(2)}deg`);
      raf = Math.abs(target - current) > 0.02 ? requestAnimationFrame(loop) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || phone()) return;
      const r = scene.getBoundingClientRect();
      target = ((e.clientX - r.left) / r.width - 0.5) * 14;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onLeave = () => {
      target = 0;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    cleanups.push(() => {
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    });

    // motion.dev loads after first paint: the scroll camera and the Dialog demo.
    let cancelled = false;
    import("./landing/motion")
      .then(({ animate, scroll, inView }) => {
        if (cancelled) return;
        const ease = [0.2, 0.8, 0.2, 1] as [number, number, number, number];
        const base = phone() ? 66 : 64;
        // As the hero scrolls away, the camera rises above the system.
        const stopScroll = scroll(
          (p: number) => {
            scene.style.setProperty("--tilt", `${(base - p * 40).toFixed(2)}deg`);
            scene.style.setProperty("--cy", `${(p * -60).toFixed(1)}px`);
          },
          { target: hero, offset: ["start start", "end start"] }
        );
        const play = () => {
          paths.querySelectorAll<HTMLElement>(".dim").forEach((el) => animate(el, { opacity: [0, 1] }, { duration: 0.3 }));
          const modal = paths.querySelector<HTMLElement>(".modal");
          const sheet = paths.querySelector<HTMLElement>(".sheet");
          if (modal) {
            animate(modal, { opacity: [0, 1], transform: ["scale(.92)", "scale(1)"] }, { duration: 0.4, delay: 0.2, ease });
          }
          if (sheet) {
            animate(sheet, { transform: ["translateY(105%)", "translateY(0)"] }, { duration: 0.5, delay: 0.35, ease });
          }
        };
        replayRef.current = play;
        const stopView = inView(paths, () => {
          play();
        });
        cleanups.push(() => {
          stopScroll();
          stopView();
          scene.style.removeProperty("--tilt");
          scene.style.removeProperty("--cy");
        });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      cleanups.forEach((fn) => fn());
    };
  }, []);

  const tokens = [
    { n: "primary", v: core.p, bg: core.p },
    { n: "accent", v: core.a, bg: core.a },
    { n: "ring", v: "= primary", bg: core.p },
    { n: "glow", v: "primary 55%", bg: `color-mix(in oklab, ${core.p} 55%, transparent)` },
    { n: "gradient", v: "primary → accent", bg: `linear-gradient(135deg, ${core.p}, ${core.a})` },
    { n: "border", v: "primary 18% on bg", bg: `color-mix(in oklab, #1e1e2e, ${core.p} 18%)` },
  ];

  return (
    <div className="gol" ref={rootRef} style={{ "--gol-p": core.p, "--gol-a": core.a } as CSSProperties}>
      <header className="nav gut">
        <div className="in">
          <a className="logo" href="/">
            <OrbitMark />
            Glass Orbit
          </a>
          <nav className="nl" aria-label="Main">
            {NAV.map((n) => (
              <a key={n.label} href={n.href} {...external(n.href)}>
                {n.label}
              </a>
            ))}
          </nav>
          <a className="btn b-p sm" href="/docs/installation">
            Get started
          </a>
          <Dialog>
            <DialogTrigger render={<button type="button" className="btn b-g sm menu-b" aria-label="Open menu" />}>
              <Menu className="i" aria-hidden />
            </DialogTrigger>
            <DialogContent size="sm" className="dark gol-menu" aria-describedby={undefined}>
              <DialogHeader>
                <DialogTitle>Glass Orbit</DialogTitle>
              </DialogHeader>
              <nav aria-label="Menu">
                {NAV.map((n) => (
                  <DialogClose key={n.label} nativeButton={false} render={<a href={n.href} {...external(n.href)} />}>
                    {n.label}
                    <ArrowRight className="i" aria-hidden />
                  </DialogClose>
                ))}
              </nav>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <section className="hero gut" ref={heroRef}>
        <div className="stars" />
        <div className="stars" />
        <div className="in">
          <div className="copy">
            <h1>Every component orbits your brand.</h1>
            <p>
              Glass Orbit is a mobile-first, glassmorphic React library. Set one primary and one accent at the core. Buttons,
              dialogs, cards and tabs follow, on desktop and on phones.
            </p>
            <div className="cta">
              <a className="btn b-p" href="/docs/installation">
                Get started <ArrowRight className="i" aria-hidden />
              </a>
              <div className="cmd">
                <code>npx glass-orbit init</code>
                <button type="button" onClick={copy}>
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
            <div className="core-ctl">
              Change the core
              {CORES.map((c, i) => (
                <button
                  key={c.name}
                  type="button"
                  className="sw"
                  aria-label={c.name}
                  aria-pressed={core.i === i}
                  style={{ "--sp": c.p, "--sa": c.a } as CSSProperties}
                  onClick={() => pickCore(i)}
                />
              ))}
              <ColorPicker value={core.p} onValueChange={customCore}>
                <ColorPickerSwatchTrigger
                  className="pick"
                  title="Custom primary"
                  aria-label="Custom primary colour"
                  rainbow={core.i !== -1}
                  data-custom={core.i === -1 ? "" : undefined}
                  style={{ "--sp": core.p, "--sa": core.a } as CSSProperties}
                />
                <ColorPickerContent className="dark" title="Custom primary" swatches={CORES.map((c) => c.p)} />
              </ColorPicker>
            </div>
          </div>

          <div className="scene" ref={sceneRef} aria-label="Seven components orbiting the brand core">
            {/* Rings, comet, moon and glow sit in their own layer, so they always pass behind the cards. */}
            <div className="cam" aria-hidden>
              <div className="plane">
                <div className="ring dash" style={{ "--k": 0.66 } as CSSProperties} />
                <div className="ring" />
                <div className="ring" style={{ "--k": 1.42, opacity: 0.6 } as CSSProperties} />
                <div className="spin">
                  <div className="ring comet" />
                </div>
                <div className="spin s2">
                  <div className="moon" />
                </div>
                <div className="halo" />
              </div>
            </div>
            <div className="cam">
              <div className="plane">
                <div className="spin">
                  {COMPONENTS.map((c, i) => (
                    <a
                      key={c.id}
                      className="sat"
                      data-i={i}
                      style={{ "--i": i } as CSSProperties}
                      href={route(c.id)}
                      title={c.name}
                    >
                      <div className="face">
                        <div className="card">
                          <div className="pop">
                            <div className="chip">{c.preview}</div>
                            <span className="lbl">{c.name}</span>
                          </div>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
                <button type="button" className="core" aria-label="Brand core: change colours" onClick={nextCore}>
                  <span>Your brand</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec gut">
        <div className="in">
          <div className="sh">
            <h2>One import. Two paths.</h2>
            <p>
              The same Dialog takes a different trajectory on each screen: a centred modal on desktop, a bottom sheet with a drag
              handle on phones. You write it once.
            </p>
          </div>
          <div className="two">
            <div className="panel paths" ref={pathsRef}>
              <div>
                <div className="dev desk">
                  <div className="ghost">
                    <i style={{ width: "40%" }} />
                    <i />
                    <i style={{ width: "80%" }} />
                    <i style={{ width: "65%" }} />
                  </div>
                  <div className="dim" />
                  <div className="modal">
                    <b>Delete project?</b>
                    <p>This removes the project and its 14 deployments.</p>
                    <div className="m-row" style={{ justifyContent: "flex-end" }}>
                      <span className="m-x">Cancel</span>
                      <span className="m-x d">Delete</span>
                    </div>
                  </div>
                </div>
                <div className="cap">Desktop: modal</div>
              </div>
              <div>
                <div className="dev phone">
                  <div className="ghost">
                    <i style={{ width: "50%" }} />
                    <i />
                    <i style={{ width: "70%" }} />
                  </div>
                  <div className="dim" />
                  <div className="sheet">
                    <span className="hd" />
                    <b>Delete project?</b>
                    <p>This removes the project and its 14 deployments.</p>
                    <div className="m-row">
                      <span className="m-x">Cancel</span>
                      <span className="m-x d">Delete</span>
                    </div>
                  </div>
                </div>
                <div className="cap">Phone: bottom sheet</div>
              </div>
            </div>
            <div className="panel code">
              <div className="code-h">
                <span>delete-project.tsx</span>
                <button type="button" className="btn b-g sm" style={{ height: 30 }} onClick={() => replayRef.current()}>
                  Replay
                </button>
              </div>
              <pre>
                <HighlightedCode>{DIALOG_CODE}</HighlightedCode>
              </pre>
            </div>
          </div>
        </div>
      </section>

      <section className="sec gut" id="components">
        <div className="in">
          <div className="sh">
            <h2>Seven components, one system.</h2>
            <p>
              Each one has its own page in the docs, with live previews, props and the phone behaviour. Add only what you use: the
              CLI copies the source into your project.
            </p>
          </div>
          <div className="grid">
            {COMPONENTS.map((c) => (
              <a key={c.id} className="comp" href={route(c.id)}>
                <div className="pv">
                  <div className="chip">{c.preview}</div>
                </div>
                <div className="tx">
                  <h3>{c.name}</h3>
                  <p>{c.desc}</p>
                  <code>
                    {/* Line breaks are allowed after each slash, so the path wraps on narrow cards instead of being cut off. */}
                    <span>
                      {route(c.id)
                        .split("/")
                        .map((part, k) => (
                          <Fragment key={k}>
                            {k > 0 && "/"}
                            {k > 1 && <wbr />}
                            {part}
                          </Fragment>
                        ))}
                    </span>
                    <ArrowRight className="i" aria-hidden />
                  </code>
                </div>
              </a>
            ))}
            <a className="comp all" href="/docs">
              <div>
                <h3>All docs</h3>
                <code>
                  /docs <ArrowRight className="i" aria-hidden />
                </code>
              </div>
            </a>
          </div>
        </div>
      </section>

      <section className="sec gut">
        <div className="in">
          <div className="sh">
            <h2>Set the core. Everything else follows.</h2>
            <p>
              Two colours in your theme. Ring, glow, gradient, borders and the light and dark surfaces are derived from them
              through the <code>--orbit-*</code> variables.
            </p>
          </div>
          <div className="two">
            <div className="panel tokens">
              {tokens.map((t) => (
                <div className="tok" key={t.n}>
                  <i style={{ background: t.bg }} />
                  <div>
                    {t.n}
                    <small>{t.v}</small>
                  </div>
                </div>
              ))}
            </div>
            <div className="panel code">
              <div className="code-h">
                <span>glass-orbit.theme.json</span>
                <a href="/docs/theming" className="k">
                  Theming docs
                </a>
              </div>
              <pre>
                <HighlightedCode>
                  {`{\n  "name": "my-brand",\n  "colors": {\n    "primary": "${core.p}",\n    "accent": "${core.a}"\n  },\n  "shape": "pill"\n}`}
                </HighlightedCode>
              </pre>
            </div>
          </div>
        </div>
      </section>

      <section className="sec gut">
        <div className="in">
          <div className="sh">
            <h2>Into orbit in three steps.</h2>
            <p>
              Works with Vite and Next.js, React 18 and 19, and Tailwind. The full guide is in{" "}
              <a href="/docs/installation" className="t">
                Installation
              </a>
              .
            </p>
          </div>
          <div className="steps">
            <div className="panel step">
              <h3>Initialise</h3>
              <pre>
                <HighlightedCode>npx glass-orbit init</HighlightedCode>
              </pre>
              <p>Writes glass-orbit.json and the theme variables.</p>
            </div>
            <div className="panel step">
              <h3>Add components</h3>
              <pre>
                <HighlightedCode>npx glass-orbit add dialog button</HighlightedCode>
              </pre>
              <p>The source lands in components/glass-orbit.</p>
            </div>
            <div className="panel step">
              <h3>Pick your core</h3>
              <pre>
                <HighlightedCode>npx glass-orbit theme create</HighlightedCode>
              </pre>
              <p>One primary, one accent. Done.</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="foot gut">
        <div className="in">
          <div>
            <h2>Read the docs.</h2>
            <a className="btn b-p" href="/docs">
              Open documentation <ArrowRight className="i" aria-hidden />
            </a>
          </div>
          <div>
            <h4>Get started</h4>
            <ul>
              <li>
                <a href="/docs">Introduction</a>
              </li>
              <li>
                <a href="/docs/installation">Installation</a>
              </li>
              <li>
                <a href="/docs/theming">Theming</a>
              </li>
            </ul>
          </div>
          <div>
            <h4>Components</h4>
            <ul>
              {COMPONENTS.slice(0, 5).map((c) => (
                <li key={c.id}>
                  <a href={route(c.id)}>{c.name}</a>
                </li>
              ))}
              <li>
                <a href="#components">All components</a>
              </li>
            </ul>
          </div>
          <div>
            <h4>Project</h4>
            <ul>
              <li>
                <a href={GITHUB} target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
              </li>
            </ul>
          </div>
          <div className="fine">MIT licensed. Built with Glass Orbit.</div>
        </div>
      </footer>
    </div>
  );
}

const DIALOG_CODE = `import { Dialog, DialogTrigger, DialogContent, DialogTitle } from "@/components/glass-orbit/dialog"

<Dialog>
  <DialogTrigger render={<Button variant="destructive" />}>Delete</DialogTrigger>
  <DialogContent>
    <DialogTitle>Delete project?</DialogTitle>
  </DialogContent>
</Dialog>`;
