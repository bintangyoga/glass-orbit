import { CodeBlock, DocPage, DocSection } from "@/components/doc-page";

const next = [
  { title: "Installation", text: "Set up a React app with Tailwind and add your first component.", href: "/docs/installation" },
  { title: "Theming", text: "Rebrand everything with one CSS variable.", href: "/docs/theming" },
  { title: "Dialog", text: "One component: a bottom sheet on phones, a modal on desktop.", href: "/docs/components/dialog" },
];

export default function DocsPage() {
  return (
    <DocPage
      title="Introduction"
      description="Glass Orbit is a collection of glass-style React components you copy into your app. Built mobile first, fully customizable with your own themes."
    >
      <DocSection title="What makes it different">
        <ul className="list-disc space-y-2 pl-5 text-[var(--orbit-muted-foreground)]">
          <li>Mobile first: overlays are bottom sheets on phones and modals or menus from 768px up, with the same code</li>
          <li>Glass gradient effects with inner depth, not just flat buttons</li>
          <li>Fully customizable theme system via JSON config and CSS variables</li>
          <li>Dark and light mode built in</li>
          <li>Copy-paste model: you own the code, zero lock-in</li>
          <li>
            Composable like shadcn/ui: each component is a set of small parts (Card, CardHeader, CardTitle…)
            that pass through className and carry a data-slot to style them by
          </li>
          <li>Built on Base UI, CVA and Tailwind CSS</li>
          <li>
            Agent ready: init adds an Agent Skill to your repo, so Claude Code and other coding agents know every
            component. See <a href="/docs/ai-agents" className="text-[var(--orbit-foreground)] underline underline-offset-4">AI Agents</a>.
          </li>
        </ul>
      </DocSection>

      <DocSection title="Quick start" description="In a React app that already has Tailwind CSS:">
        <CodeBlock>{`npx glass-orbit init
npx glass-orbit add button`}</CodeBlock>
      </DocSection>

      <DocSection title="Next steps">
        <div className="grid gap-3 sm:grid-cols-3">
          {next.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-[var(--orbit-radius)] border border-[var(--orbit-border)] bg-[var(--orbit-card)] p-4 transition-colors hover:border-[var(--orbit-primary)]"
            >
              <p className="font-medium">{item.title}</p>
              <p className="mt-1 text-sm text-[var(--orbit-muted-foreground)]">{item.text}</p>
            </a>
          ))}
        </div>
      </DocSection>
    </DocPage>
  );
}
