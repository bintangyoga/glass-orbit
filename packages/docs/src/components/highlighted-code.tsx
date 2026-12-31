import { useMemo } from "react";
import { highlight } from "@/lib/highlight";

/** Code with editor colours. Its text stays exactly the snippet, so selecting and "Copy page" give plain code. */
export function HighlightedCode({ children }: { children: string }) {
  const tokens = useMemo(() => highlight(children), [children]);
  return (
    <code>
      {tokens.map(([kind, text], n) =>
        kind ? (
          <span key={n} className={`code-${kind}`}>
            {text}
          </span>
        ) : (
          text
        ),
      )}
    </code>
  );
}
