import { useEffect, useState } from "react";
import { Menu, Moon, Sun } from "lucide-react";
import { Button } from "@/components/button";
import { SidebarNav } from "@/components/sidebar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@registry/dialog";
import { VERSION } from "@/lib/version";

/** Where the docs keep the chosen theme. index.html reads the same key before paint. */
const THEME_KEY = "glass-orbit-docs-theme";

export function Navbar() {
  // Prerendered HTML is light; the inline script in index.html may already have
  // put .dark on <html>, so read it after hydration.
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {
      // Storage can be blocked (private mode); the theme still changes for this page.
    }
  };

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
            <div className="h-8 w-8 rounded-[var(--orbit-radius)] bg-gradient-to-br from-[var(--orbit-gradient)] to-[var(--orbit-gradient-shadow)] flex items-center justify-center">
              <span className="text-white text-sm font-bold">O</span>
            </div>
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
