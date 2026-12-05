import { CodeBlock } from "@/components/doc-page";

export default function InstallationPage() {
  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-4xl font-bold tracking-tight mb-4">Installation</h1>

      <div className="space-y-8">
        <div>
          <h2 className="text-xl font-semibold mb-3">1. Initialize</h2>
          <CodeBlock>{`npx glass-orbit init`}</CodeBlock>
          <p className="mt-3 text-sm text-[var(--orbit-muted-foreground)]">
            This creates <code className="bg-[var(--orbit-muted)] px-1.5 py-0.5 rounded text-[var(--orbit-foreground)]">glass-orbit.json</code> in your project root
            and injects the theme CSS into your global stylesheet.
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
