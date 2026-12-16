# Introduction

Glass Orbit is a collection of glass-style React components you copy into your app. Built mobile first, fully customizable with your own themes.

Docs: https://orbit.bintangyoga.dev/docs

## What makes it different

- Mobile first: overlays are bottom sheets on phones and modals or menus from 768px up, with the same code
- Glass gradient effects with inner depth, not just flat buttons
- Fully customizable theme system via JSON config and CSS variables
- Dark and light mode built in
- Copy-paste model: you own the code, zero lock-in
- Composable like shadcn/ui: each component is a set of small parts (Card, CardHeader, CardTitle…) that pass through className and carry a data-slot to style them by
- Built on Base UI, CVA and Tailwind CSS
- Agent ready: init adds an Agent Skill to your repo, so Claude Code and other coding agents know every component. See [AI Agents](https://orbit.bintangyoga.dev/docs/ai-agents).

## Quick start

In a React app that already has Tailwind CSS:

```bash
npx glass-orbit init
npx glass-orbit add button
```
