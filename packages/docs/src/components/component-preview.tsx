import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@registry/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@registry/tabs";

interface ComponentPreviewProps {
  children: React.ReactNode;
  code: string;
}

/**
 * A card with Preview and Code tabs; the active tab shows as a raised pill.
 * While Code is open, a Copy button on the right copies the snippet.
 */
export function ComponentPreview({ children, code }: ComponentPreviewProps) {
  const [tab, setTab] = useState("preview");
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = () => {
    navigator.clipboard
      ?.writeText(code)
      .then(() => {
        setCopied(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 1600);
      })
      .catch(() => {});
  };

  return (
    <Tabs
      value={tab}
      onValueChange={setTab}
      className="rounded-[var(--orbit-radius)] border border-[var(--orbit-border)] overflow-hidden"
    >
      <div className="flex items-center gap-2 border-b border-[var(--orbit-border)] px-3 py-2 bg-[color-mix(in_srgb,var(--orbit-muted)_30%,transparent)]">
        <TabsList aria-label="Preview or code" className="w-fit md:w-fit">
          <TabsTrigger value="preview" className="min-h-9 flex-none px-4 text-[13px] md:min-h-8">
            Preview
          </TabsTrigger>
          <TabsTrigger value="code" className="min-h-9 flex-none px-4 text-[13px] md:min-h-8">
            Code
          </TabsTrigger>
        </TabsList>

        {tab === "code" && (
          <Button
            variant="ghost"
            size="sm"
            onClick={copy}
            aria-label={copied ? "Code copied" : "Copy code"}
            className="ml-auto gap-1.5 text-[13px] text-[var(--orbit-muted-foreground)] hover:text-[var(--orbit-foreground)]"
          >
            {copied ? <Check className="text-[var(--orbit-primary)]" /> : <Copy />}
            <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
          </Button>
        )}
      </div>

      <TabsContent value="preview" className="mt-0 rounded-none">
        <div className="flex items-center justify-center gap-4 p-8 bg-[var(--orbit-card)] min-h-[120px] flex-wrap">
          {children}
        </div>
      </TabsContent>
      <TabsContent value="code" className="mt-0 rounded-none">
        <div className="bg-[var(--orbit-card)] p-4 overflow-x-auto">
          <pre className="text-sm text-[var(--orbit-foreground)]">
            <code>{code}</code>
          </pre>
        </div>
      </TabsContent>
    </Tabs>
  );
}
