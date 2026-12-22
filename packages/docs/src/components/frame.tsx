import { createContext, useContext, useState, type ReactNode } from "react";
import { useOrbit } from "@/lib/orbit-settings";

/**
 * Frame mode: the Phone tab loads the same page in a 390px iframe with ?frame=<section id>.
 * The page then renders hidden, and only the preview of that section shows, full screen,
 * so media queries and useIsDesktop() really see a phone.
 */
interface FrameState {
  /** Section id whose preview the frame shows. */
  id: string;
  /** Where that preview renders. */
  target: HTMLElement | null;
}

export const FrameContext = createContext<FrameState | null>(null);

export function useFrame() {
  return useContext(FrameContext);
}

/** The section a preview sits in; DocSection provides it. */
export const SectionContext = createContext<string | undefined>(undefined);

export function getFrameId(search: string) {
  return new URLSearchParams(search).get("frame");
}

export function FrameView({ id, children }: { id: string; children: ReactNode }) {
  const [target, setTarget] = useState<HTMLElement | null>(null);

  // The Orbit settings (theme, motion, brand, radius, glass) follow the page around the frame:
  // lib/orbit-settings.ts applies them on load and on storage events.
  useOrbit();

  return (
    <FrameContext.Provider value={{ id, target }}>
      <div hidden>{children}</div>
      <div
        ref={setTarget}
        className="flex min-h-svh flex-wrap content-center items-center justify-center gap-4 bg-[var(--orbit-background)] p-6"
      />
    </FrameContext.Provider>
  );
}
