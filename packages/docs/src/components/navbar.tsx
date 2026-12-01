import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/button";
import { SidebarNav } from "@/components/sidebar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@registry/dialog";

export function Navbar() {
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleTheme = () => {
    setDark(!dark);
    document.documentElement.classList.toggle("dark");
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-16 border-b border-[var(--orbit-border)] bg-[var(--orbit-background)]/80 backdrop-blur-md">
      <div className="flex h-full items-center justify-between gap-2 px-3 md:px-6">
        <div className="flex items-center gap-1">
          {/* Phones: the docs navigation opens as a bottom sheet (the library's own Dialog). */}
          <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open docs menu">
                <Menu aria-hidden />
              </Button>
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
            {dark ? "☀" : "☾"}
          </Button>
        </div>
      </div>
    </header>
  );
}
