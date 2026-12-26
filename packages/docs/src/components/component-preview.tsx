import { useContext, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router";
import { Code, ExternalLink, Monitor, Smartphone } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@registry/tabs";
import { CopyButton } from "@/components/copy-button";
import { CodeArea, CodeHeader } from "@/components/doc-page";
import { SectionContext, useFrame } from "@/components/frame";
import { useOrbit } from "@/lib/orbit-settings";

interface ComponentPreviewProps {
  children: React.ReactNode;
  code: string;
}

/** The phone the Phone tab shows: an iPhone-sized viewport, scaled down to fit the card. */
const PHONE = { width: 390, height: 844, scale: 0.72 };

/**
 * A card with Preview, Phone and Code tabs; the active tab shows as a raised pill.
 * Phone loads this same page at 390px in an iframe, showing only this preview, so the
 * mobile-first form (a bottom sheet instead of a modal, and so on) shows without resizing
 * the window. Phone shows from 768px up; on a phone, Preview already is the phone form.
 * While Code is open, Copy sits on the right of the tab row.
 */
export function ComponentPreview({ children, code }: ComponentPreviewProps) {
  const [tab, setTab] = useState("preview");
  const section = useContext(SectionContext);
  const frame = useFrame();
  const { phone } = useOrbit();
  const { pathname } = useLocation();

  // The Orbit panel's "Phone preview" opens every card on its Phone tab (from 768px up).
  useEffect(() => {
    if (!section) return;
    const wide = window.matchMedia("(min-width: 768px)").matches;
    setTab((current) => (phone && wide ? (current === "preview" ? "phone" : current) : current === "phone" && !phone ? "preview" : current));
  }, [phone, section]);

  // Back to Preview when the window narrows below 768px, where the Phone tab is hidden.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const onChange = () => {
      if (!query.matches) setTab((current) => (current === "phone" ? "preview" : current));
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  // Inside the phone frame, only the chosen preview renders, full screen.
  if (frame) {
    if (frame.id !== section || !frame.target) return null;
    return createPortal(children, frame.target);
  }

  // "button-variants.tsx": the page and the section it sits in
  const page = pathname.split("/").filter(Boolean).pop() ?? "preview";
  const fileName = `${page}${section && section !== page ? `-${section}` : ""}.tsx`;

  const trigger = "min-h-9 flex-none gap-1.5 px-3.5 text-[13px] md:min-h-8 [&_svg]:size-3.5";

  return (
    <>
      {/* The page as Markdown (Copy page) takes this code in place of the live preview. */}
      <div hidden data-md-code>
        {code}
      </div>
    <Tabs
      data-md-skip
      value={tab}
      onValueChange={setTab}
      className="rounded-[var(--orbit-radius)] border border-[var(--orbit-border)] overflow-hidden"
    >
      <CodeHeader
        className="min-h-[52px] py-2 pl-3 pr-1.5"
        label={
          <TabsList aria-label="Preview, phone or code" className="w-fit md:w-fit">
            <TabsTrigger value="preview" className={trigger}>
              <Monitor aria-hidden />
              Preview
            </TabsTrigger>
            {section && (
              <TabsTrigger value="phone" className={`${trigger} max-md:hidden`}>
                <Smartphone aria-hidden />
                Phone
              </TabsTrigger>
            )}
            <TabsTrigger value="code" className={trigger}>
              <Code aria-hidden />
              Code
            </TabsTrigger>
          </TabsList>
        }
      >
        {tab === "code" ? (
          <CopyButton text={code} />
        ) : (
          <span className="hidden truncate pr-3 font-mono text-[11px] text-[var(--orbit-muted-foreground)] md:inline">
            {fileName}
          </span>
        )}
      </CodeHeader>

      <TabsContent value="preview" className="mt-0 rounded-none">
        <div className="flex items-center justify-center gap-4 p-8 bg-[var(--orbit-card)] min-h-[120px] flex-wrap">
          {children}
        </div>
      </TabsContent>
      {section && (
        <TabsContent value="phone" className="mt-0 rounded-none">
          {tab === "phone" && <PhonePreview section={section} />}
        </TabsContent>
      )}
      <TabsContent value="code" className="mt-0 rounded-none">
        <CodeArea className="bg-[var(--orbit-card)]">{code}</CodeArea>
      </TabsContent>
    </Tabs>
    </>
  );
}

function PhonePreview({ section }: { section: string }) {
  const { pathname } = useLocation();
  const [loaded, setLoaded] = useState(false);
  const src = `${pathname}?frame=${encodeURIComponent(section)}`;
  const w = Math.round(PHONE.width * PHONE.scale);
  const h = Math.round(PHONE.height * PHONE.scale);

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 bg-[linear-gradient(160deg,color-mix(in_srgb,var(--orbit-primary)_6%,var(--orbit-card)),color-mix(in_srgb,var(--orbit-primary)_22%,var(--orbit-card)))] px-6 py-8">
      {/* Bezel with a status bar, then the page at 390 × 844, scaled to fit. */}
      <div className="rounded-[44px] border-[7px] border-[#16161a] bg-[#16161a] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.45)]">
        <div className="relative overflow-hidden rounded-[37px] bg-[var(--orbit-background)]">
          <div className="flex h-8 items-center justify-between px-6 text-[11px] font-semibold text-[var(--orbit-foreground)]">
            <span>9:41</span>
            <span className="h-[18px] w-[76px] rounded-full bg-[#16161a]" aria-hidden />
            <span>100%</span>
          </div>
          <div style={{ width: w, height: h }} className="relative">
            {!loaded && (
              <div className="absolute inset-0 animate-pulse bg-[var(--orbit-muted)]" aria-hidden />
            )}
            <iframe
              src={src}
              title="Phone preview, 390 by 844"
              onLoad={() => setLoaded(true)}
              className="absolute left-0 top-0 origin-top-left border-0 bg-[var(--orbit-background)]"
              style={{ width: PHONE.width, height: PHONE.height, transform: `scale(${PHONE.scale})` }}
            />
          </div>
        </div>
      </div>

      <div className="max-w-[200px] space-y-2 text-xs text-[var(--orbit-muted-foreground)]">
        <p className="font-mono text-[var(--orbit-foreground)]">
          {PHONE.width} × {PHONE.height}
        </p>
        <p>The page at phone width, so the component takes its phone form. Tap inside to try it.</p>
        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[var(--orbit-primary)] hover:underline"
        >
          <ExternalLink className="size-3.5" aria-hidden />
          Open in a new tab
        </a>
      </div>
    </div>
  );
}
