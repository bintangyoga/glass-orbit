import { useState } from "react";
import { Menu, Moon, Sun } from "lucide-react";
import { Button } from "@/components/button";
import { SidebarNav } from "@/components/sidebar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@registry/dialog";
import { VERSION } from "@/lib/version";
import { OrbitMark } from "@/components/orbit-mark";
import { setOrbit, useOrbit } from "@/lib/orbit-settings";

export function Navbar() {
  // The theme lives in the Orbit settings store (lib/orbit-settings.ts), which also keeps it
  // in localStorage for index.html. Prerendered HTML is light; the saved value arrives after hydration.
  const { dark } = useOrbit();
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleTheme = () => setOrbit({ dark: !dark });

  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-16 border-b border-[var(--orbit-border)] bg-[var(--orbit-background)]/80 backdrop-blur-md">
      <div className="flex h-full items-center justify-between gap-2 px-3 md:px-6">
        <div className="flex items-center gap-1">
          {/* Phones: the docs navigation opens as a bottom sheet (the library's own Dialog). */}
          <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
            <DialogTrigger render={<Button variant="ghost" size="icon" className="md:hidden" aria-label="Open docs menu" />}>
              <Menu aria-hidden />
            </DialogTrigger>
            <DialogContent layout="sheet" aria-describedby={undefined}>
              <DialogHeader>
                <DialogTitle>Docs</DialogTitle>
              </DialogHeader>
              <SidebarNav onNavigate={() => setMenuOpen(false)} />
            </DialogContent>
          </Dialog>

          {/* The logo leads back to the landing page. */}
          <a href="/" className="flex items-center gap-2">
            <OrbitMark className="h-7 w-7 text-[var(--orbit-primary)]" />
            <span className="text-lg font-semibold text-[var(--orbit-foreground)]">
              Glass Orbit
            </span>
          </a>
          <a
            href="https://github.com/bintangyoga/glass-orbit/blob/main/CHANGELOG.md"
            target="_blank"
            rel="noopener noreferrer"
            title="What's new"
            className="ml-1 rounded-full border border-[var(--orbit-border)] bg-[var(--orbit-muted)] px-2 py-0.5 font-mono text-[11px] text-[var(--orbit-muted-foreground)] transition-colors hover:text-[var(--orbit-foreground)]"
          >
            v{VERSION}
          </a>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/"
            className="hidden text-sm text-[var(--orbit-muted-foreground)] transition-colors hover:text-[var(--orbit-foreground)] sm:inline"
          >
            Home
          </a>
          <a
            href="https://github.com/bintangyoga/glass-orbit"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-[var(--orbit-muted-foreground)] hover:text-[var(--orbit-foreground)] transition-colors"
          >
            GitHub
          </a>
          <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle dark mode">
            {dark ? <Sun aria-hidden /> : <Moon aria-hidden />}
          </Button>
        </div>
      </div>
    </header>
  );
}
