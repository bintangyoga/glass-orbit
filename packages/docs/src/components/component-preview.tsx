import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@registry/tabs";
import { CopyButton } from "@/components/copy-button";
import { CodeArea, CodeHeader } from "@/components/doc-page";

interface ComponentPreviewProps {
  children: React.ReactNode;
  code: string;
}

/**
 * A card with Preview and Code tabs; the active tab shows as a raised pill.
 * The tab row is the header row of a code block: while Code is open, Copy sits on its right,
 * and the code under it scrolls like a code block.
 */
export function ComponentPreview({ children, code }: ComponentPreviewProps) {
  const [tab, setTab] = useState("preview");

  return (
    <Tabs
      value={tab}
      onValueChange={setTab}
      className="rounded-[var(--orbit-radius)] border border-[var(--orbit-border)] overflow-hidden"
    >
      <CodeHeader
        className="min-h-[52px] py-2 pl-3 pr-1.5"
        label={
          <TabsList aria-label="Preview or code" className="w-fit md:w-fit">
            <TabsTrigger value="preview" className="min-h-9 flex-none px-4 text-[13px] md:min-h-8">
              Preview
            </TabsTrigger>
            <TabsTrigger value="code" className="min-h-9 flex-none px-4 text-[13px] md:min-h-8">
              Code
            </TabsTrigger>
          </TabsList>
        }
      >
        {tab === "code" && <CopyButton text={code} />}
      </CodeHeader>

      <TabsContent value="preview" className="mt-0 rounded-none">
        <div className="flex items-center justify-center gap-4 p-8 bg-[var(--orbit-card)] min-h-[120px] flex-wrap">
          {children}
        </div>
      </TabsContent>
      <TabsContent value="code" className="mt-0 rounded-none">
        <CodeArea className="bg-[var(--orbit-card)]">{code}</CodeArea>
      </TabsContent>
    </Tabs>
  );
}
