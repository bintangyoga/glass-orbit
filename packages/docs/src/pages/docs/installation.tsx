import { CodeBlock } from "@/components/doc-page";

export default function InstallationPage() {
  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-4xl font-bold tracking-tight mb-4">Installation</h1>

      <div className="space-y-8">
        <div>
          <h2 className="text-xl font-semibold mb-3">Works with any React setup</h2>
          <p className="text-sm text-[var(--orbit-muted-foreground)]">
            The components are plain React with no framework imports, so they run in Vite, Next.js
            (App Router and Pages), React Router, Remix and Astro islands. You need React 18 or 19 and
            Tailwind CSS v3.4 or v4. Colors, radius and motion come from CSS variables, and dark mode
            follows a <code className="bg-[var(--orbit-muted)] px-1.5 py-0.5 rounded text-[var(--orbit-foreground)]">.dark</code> class on any parent, usually <code className="bg-[var(--orbit-muted)] px-1.5 py-0.5 rounded text-[var(--orbit-foreground)]">&lt;html&gt;</code>.
          </p>
          <p className="mt-3 text-sm text-[var(--orbit-muted-foreground)]">
            Files that use hooks start with <code className="bg-[var(--orbit-muted)] px-1.5 py-0.5 rounded text-[var(--orbit-foreground)]">"use client"</code>. Next.js needs it, and other setups
            ignore it.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-3">1. Initialize</h2>
          <CodeBlock>{`npx glass-orbit init`}</CodeBlock>
          <p className="mt-3 text-sm text-[var(--orbit-muted-foreground)]">
            This creates <code className="bg-[var(--orbit-muted)] px-1.5 py-0.5 rounded text-[var(--orbit-foreground)]">glass-orbit.json</code> in your project root
            and injects the theme CSS into your global stylesheet. It finds that stylesheet for you
            (<code className="bg-[var(--orbit-muted)] px-1.5 py-0.5 rounded text-[var(--orbit-foreground)]">app/globals.css</code> in Next.js, <code className="bg-[var(--orbit-muted)] px-1.5 py-0.5 rounded text-[var(--orbit-foreground)]">src/index.css</code> in Vite,{" "}
            <code className="bg-[var(--orbit-muted)] px-1.5 py-0.5 rounded text-[var(--orbit-foreground)]">app/app.css</code> in React Router), and reads the import aliases from your{" "}
            <code className="bg-[var(--orbit-muted)] px-1.5 py-0.5 rounded text-[var(--orbit-foreground)]">tsconfig.json</code> or <code className="bg-[var(--orbit-muted)] px-1.5 py-0.5 rounded text-[var(--orbit-foreground)]">jsconfig.json</code>, so <code className="bg-[var(--orbit-muted)] px-1.5 py-0.5 rounded text-[var(--orbit-foreground)]">@/</code>,{" "}
            <code className="bg-[var(--orbit-muted)] px-1.5 py-0.5 rounded text-[var(--orbit-foreground)]">~/</code> or any other prefix works.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-3">2. Install dependencies</h2>
          <CodeBlock>{`npm install clsx tailwind-merge class-variance-authority`}</CodeBlock>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-3">3. Add components</h2>
          <CodeBlock>{`npx glass-orbit add button`}</CodeBlock>
          <p className="mt-3 text-sm text-[var(--orbit-muted-foreground)]">
            Components are copied into your project. Modify them however you want.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-3">4. Customize theme</h2>
          <CodeBlock>{`npx glass-orbit theme generate`}</CodeBlock>
          <p className="mt-3 text-sm text-[var(--orbit-muted-foreground)]">
            Answer a few prompts to generate a custom theme JSON, then apply it:
          </p>
          <CodeBlock className="mt-2">{`npx glass-orbit theme apply glass-orbit-theme-my-theme.json`}</CodeBlock>
        </div>
      </div>
    </div>
  );
}
