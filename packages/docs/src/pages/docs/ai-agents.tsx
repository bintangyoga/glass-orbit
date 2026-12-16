import { CodeBlock, DocPage, DocSection } from "@/components/doc-page";

const muted = "text-sm text-[var(--orbit-muted-foreground)]";
const code = "rounded bg-[var(--orbit-muted)] px-1.5 py-0.5 text-[var(--orbit-foreground)]";

const tree = `.claude/skills/glass-orbit/
├── SKILL.md                  # when to use it, the rules, every component
└── references/
    ├── installation.md
    ├── theming.md            # with the default theme variables
    ├── motion.md
    ├── icons.md
    ├── illustrations.md      # every illustration by name
    ├── web-view.md
    └── components/
        ├── button.md         # examples, props, files and packages
        ├── dialog.md
        └── …`;

const covers = [
  "How to add, update and import components with the CLI, using the aliases in your glass-orbit.json",
  "Every component with its examples, props, exports and the packages it brings along",
  "Theming with one brand colour, JSON themes and the default --orbit-* variables",
  "Mobile first layouts: sheets on phones, modals from 768px, 44px touch targets, safe areas in web views",
  "Motion, icons and all illustrations with their names",
  "Style rules that keep the glass look: compose the parts, use the render prop, take colours from the theme",
];

export default function AiAgentsPage() {
  return (
    <DocPage
      title="AI Agents"
      description="Glass Orbit is agent ready. Every release ships an Agent Skill that teaches coding agents such as Claude Code how to use the components, and the CLI adds it to your repo."
    >
      <DocSection
        title="What the skill teaches"
        description="A coding agent reads the skill when you ask it to build UI, so it writes Glass Orbit code the way this documentation does instead of guessing."
      >
        <ul className={`list-disc space-y-1.5 pl-5 ${muted}`}>
          {covers.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className={muted}>
          The skill follows the open Agent Skills format: a <code className={code}>SKILL.md</code> with a short
          summary, and reference files the agent opens only when it needs them.
        </p>
        <CodeBlock title="What lands in your repo">{tree}</CodeBlock>
      </DocSection>

      <DocSection
        id="install"
        title="Added when you install"
        description={
          <>
            <code className={code}>npx glass-orbit init</code> puts the skill in{" "}
            <code className={code}>.claude/skills/glass-orbit</code>, where Claude Code finds it. Commit it with your
            code so everyone on the team, and every agent, gets it.
          </>
        }
      >
        <CodeBlock>{`npx glass-orbit init`}</CodeBlock>
        <p className={muted}>
          To set up without it, add <code className={code}>--no-skill</code>. Init then writes{" "}
          <code className={code}>"skill": false</code> to <code className={code}>glass-orbit.json</code>, and no other
          command adds it back unless you ask.
        </p>
        <CodeBlock>{`npx glass-orbit init --no-skill`}</CodeBlock>
      </DocSection>

      <DocSection
        id="updates"
        title="Always up to date"
        description="The skill is generated from the components, the CLI and these docs. Every change to Glass Orbit regenerates it, so it never describes an older version."
      >
        <ul className={`list-disc space-y-1.5 pl-5 ${muted}`}>
          <li>
            Each release of the <code className={code}>glass-orbit</code> package carries the skill for that version.
          </li>
          <li>
            <code className={code}>npx glass-orbit add</code> updates the skill in your repo when the CLI has a newer
            one. It never replaces it with an older one.
          </li>
          <li>
            Projects set up before the skill existed get it on their next <code className={code}>add</code>, unless{" "}
            <code className={code}>glass-orbit.json</code> says <code className={code}>"skill": false</code>.
          </li>
          <li>
            A <code className={code}>SKILL.md</code> that Glass Orbit didn&apos;t write is left alone.
          </li>
        </ul>
        <p className={muted}>To update it by hand, run the latest CLI:</p>
        <CodeBlock>{`npx glass-orbit@latest skill`}</CodeBlock>
      </DocSection>

      <DocSection
        id="commands"
        title="Commands"
        description="Add, move or remove the skill at any time."
      >
        <CodeBlock>{`# add or update the skill
npx glass-orbit skill

# put it where another agent looks for skills
npx glass-orbit skill --path .agents/skills/glass-orbit

# replace a folder that Glass Orbit didn't write
npx glass-orbit skill --force

# take it out, and keep add from bringing it back
npx glass-orbit skill remove`}</CodeBlock>
        <p className={muted}>
          The path you pick is saved in <code className={code}>glass-orbit.json</code>, so later updates go to the
          same place.
        </p>
      </DocSection>

      <DocSection
        id="claude-code"
        title="Use it with Claude Code"
        description="Claude Code loads skills from .claude/skills on its own. Ask for UI as you normally would, and it reaches for the skill when the task involves Glass Orbit."
      >
        <CodeBlock>{`Build a settings screen with Glass Orbit: a card with a switch for
notifications, a select for the language and a dialog to confirm sign out.`}</CodeBlock>
        <p className={muted}>
          Other agents that read Agent Skills work the same way once the skill is in the folder they look in. For an
          agent without skill support, point it at <code className={code}>SKILL.md</code> in your instructions file.
        </p>
      </DocSection>
    </DocPage>
  );
}
