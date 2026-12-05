import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@registry/button";
import { cn } from "@/lib/utils";

/** Copies `text` and shows "Copied" with a check mark for a moment. */
export function CopyButton({ text, className }: { text: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = () => {
    navigator.clipboard
      ?.writeText(text)
      .then(() => {
        setCopied(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 1600);
      })
      .catch(() => {});
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={copy}
      aria-label={copied ? "Code copied" : "Copy code"}
      className={cn(
        "gap-1.5 text-[13px] text-[var(--orbit-muted-foreground)] hover:text-[var(--orbit-foreground)]",
        className,
      )}
    >
      {copied ? <Check className="text-[var(--orbit-primary)]" /> : <Copy />}
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </Button>
  );
}
