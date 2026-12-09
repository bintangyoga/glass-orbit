import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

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

/** Where the docs keep the chosen theme. index.html reads the same key before paint. */
export const THEME_KEY = "glass-orbit-docs-theme";

export function getFrameId(search: string) {
  return new URLSearchParams(search).get("frame");
}

export function FrameView({ id, children }: { id: string; children: ReactNode }) {
  const [target, setTarget] = useState<HTMLElement | null>(null);

  // Follow the theme toggle of the page around the frame.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_KEY) {
        document.documentElement.classList.toggle("dark", event.newValue === "dark");
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return (
    <FrameContext.Provider value={{ id, target }}>
      <div hidden>{children}</div>
      <div
        ref={setTarget}
        className="flex min-h-svh flex-wrap items-center justify-center gap-4 bg-[var(--orbit-background)] p-6"
      />
    </FrameContext.Provider>
  );
}
