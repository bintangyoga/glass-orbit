/**
 * Turns a rendered docs article into Markdown, for "Copy page" and "Markdown". It reads the DOM
 * the page already shows, so it never drifts from the page. Live previews are left out;
 * each preview leaves its code (a hidden element marked data-md-code) in their place.
 */
export function articleToMarkdown(article: HTMLElement): string {
  const out: string[] = [];

  const text = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
    if (!(node instanceof HTMLElement)) return "";
    if (node.hasAttribute("data-md-skip")) return "";
    const inner = Array.from(node.childNodes).map(text).join("");
    if (node.tagName === "CODE") return `\`${inner}\``;
    if (node.tagName === "A") return `[${inner}](${(node as HTMLAnchorElement).href})`;
    if (node.tagName === "STRONG" || node.tagName === "B") return `**${inner}**`;
    return inner;
  };

  const walk = (node: HTMLElement) => {
    if (node.hasAttribute("data-md-skip")) return;
    if (node.hasAttribute("data-md-code")) {
      out.push("```tsx\n" + (node.textContent ?? "").trim() + "\n```");
      return;
    }
    switch (node.tagName) {
      case "H1":
        return void out.push(`# ${text(node).trim()}`);
      case "H2":
        return void out.push(`## ${text(node).trim()}`);
      case "H3":
        return void out.push(`### ${text(node).trim()}`);
      case "P":
        return void out.push(text(node).trim());
      case "PRE":
        return void out.push("```\n" + (node.textContent ?? "").replace(/\n$/, "") + "\n```");
      case "UL":
      case "OL":
        return void out.push(
          Array.from(node.children)
            .map((li, i) => `${node.tagName === "OL" ? `${i + 1}.` : "-"} ${text(li).trim()}`)
            .join("\n"),
        );
      case "TABLE": {
        const rows = Array.from(node.querySelectorAll("tr")).map((tr) =>
          Array.from(tr.children).map((cell) => text(cell).trim().replace(/\|/g, "\\|")),
        );
        if (rows.length === 0) return;
        const line = (cells: string[]) => `| ${cells.join(" | ")} |`;
        return void out.push([line(rows[0]), line(rows[0].map(() => "---")), ...rows.slice(1).map(line)].join("\n"));
      }
      default:
        Array.from(node.children).forEach((child) => walk(child as HTMLElement));
    }
  };

  walk(article);
  return out.filter(Boolean).join("\n\n") + "\n";
}
