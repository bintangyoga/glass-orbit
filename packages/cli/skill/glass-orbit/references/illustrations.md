# Illustrations

32 illustrations for empty states, dialogs, onboarding and status moments, each with a mini spot for small places and more scenes of the same subject. Each one can move, and you control when and how fast. Search, pick an accent, then copy the SVG or download it.

Docs: https://orbit.bintangyoga.dev/docs/illustrations

## Gallery

Search by any word, such as *pay*, *mail* or *offline*. Every illustration follows your theme until you pick an accent. Copy SVG and Download give you a plain file with the colours filled in, ready for Figma or any app. A card with a scenes badge has more scenes of the same subject: open them with See more scenes to copy or download any one. Motion sets when the illustrations move, and Pause and Speed try the controls that the `paused` and `speed` props give you.

## Mini spots

Each illustration has a mini spot: a square version with only the main object, so it still reads at 32 to 96px in list rows, toasts and small cards. Use the full illustration from about 120px up.

```tsx
<Illustration name="no-results" variant="mini-spot" className="size-24" />
<Illustration name="no-results" variant="mini-spot" className="size-16" />
<Illustration name="no-results" variant="mini-spot" className="size-12" />
<Illustration name="no-results" variant="mini-spot" className="size-8" />
```

## Scenes

An illustration can have 5 more scenes: the same subject in another moment, such as a folder with files, a stack of folders or a locked folder. Each scene has a mini spot too, and follows the same accent and theme. Pick one with `scene`: 0 is the main scene, 1 to 5 are the others.

```tsx
<Illustration name="folder" scene={2} />
<Illustration name="folder" scene={2} variant="mini-spot" className="size-12" />
```

`illustrationScenes` lists the labels of each illustration's extra scenes, as shown under Search keywords below.

## In context

An illustration on top of an empty state, and mini spots in list rows and a toast. Keep the text short, and give people one clear next step.

```tsx
<div className="flex flex-col items-center gap-3 text-center">
  <Illustration name="empty-cart" className="w-full max-w-[180px]" />
  <p className="font-semibold">Your cart is empty</p>
  <p className="text-sm text-muted-foreground">Items you add show up here.</p>
  <Button>Browse products</Button>
</div>
```

```tsx
<div className="flex items-center gap-3">
  <Illustration name="no-messages" variant="mini-spot" className="size-12" />
  <div>
    <p className="text-sm font-semibold">No messages yet</p>
    <p className="text-xs text-muted-foreground">Start a chat and it shows up here.</p>
  </div>
</div>

<Illustration name="email-sent" variant="mini-spot" accent="green" className="size-8" />
```

## Installation

```bash
npx glass-orbit add illustration
```

This copies three files: `illustration.tsx` with the main drawings, `illustration-scenes.tsx` with the extra scenes, and `illustration-parts.tsx` with the pieces both share. It needs no other package.

## Usage

```tsx
import { Illustration } from "@/components/glass-orbit/illustration"

<Illustration name="no-results" className="w-48" />
<Illustration name="empty-cart" variant="mini-spot" className="size-12" />
<Illustration name="success" accent="green" title="Payment received" />
```

Size it with `className` or `width`. Without `title` the illustration is hidden from screen readers, which is right when the text next to it already says the same thing.

## Recolour

The illustrations use your theme's primary colour and gradient by default, and pick their surfaces and lines from the theme too, so they work in light and dark mode. Pass `accent` with a preset name (blue, green, red, orange, grey, ocean, sunset, emerald or aurora) or any CSS colour. `accent2` sets the second colour of the gradient. To change all of them at once, set these variables in your global CSS.

```css
/* Every illustration follows these, so one line recolours them all */
:root {
  --orbit-illustration-accent: #0090fe;    /* default: --orbit-primary */
  --orbit-illustration-accent-2: #7c3aed;  /* default: --orbit-gradient-highlight */
}
```

## Animation

Add `animate` and the illustration moves: the main object floats and its details move on their own, like a gear that turns or a check that draws itself. It loops by default. `animate="hover"` plays while the pointer is over it or it has focus, and `animate="in-view"` plays once it is on screen. Without `animate` nothing moves and no extra CSS is added.

```tsx
<Illustration name="success" animate />
<Illustration name="no-results" animate="hover" />
<Illustration name="email-sent" animate="in-view" loop={false} />
```

`loop={false}` plays the entrance once and stops in the rest pose. `paused` holds the current frame, and `speed` scales every motion (2 is twice as fast). For hover on a whole card, put `data-illustration-trigger` on the card, as this page's gallery does; otherwise the parent element is used. Motion stops for people who ask for reduced motion, and you can switch it off or change its speed everywhere with CSS.

```css
/* Slow every illustration down, or speed it up */
:root { --orbit-illustration-speed: 0.8; }

/* Turn motion off for a part of the page, or the whole app */
<body data-orbit-motion="off">
```

The SVG carries `data-state` (idle, playing or paused) for your own styles, and each moving part has `data-part` and `data-motion`, so you can restyle or retime one part. A downloaded SVG of an animated illustration keeps its motion and always plays.

```tsx
import { Move } from "@/components/glass-orbit/illustration-parts"

// In your own drawing: wrap a part to give it one of the built-in motions
<Move motion="spin" part="gear">
  <circle cx="120" cy="90" r="18" />
</Move>
// spin, swing, wiggle, bob, pulse, blink, pop, draw, sweep, rise, twinkle
```

## Search keywords

Every illustration has 10 or more keywords, so people find it by what they mean, not by its exact name. `searchIllustrations` is the same search this page uses: each word has to match the name, label, use or a keyword, and whole words rank first. `illustrationScenes` gives the labels of each illustration's extra scenes, scene 1 first, for your own pickers.

```tsx
import { illustrations, illustrationScenes, searchIllustrations } from "@/components/glass-orbit/illustration"

searchIllustrations("pay")
// → success, no-payments, error, …

illustrations.find((i) => i.name === "inbox-zero")?.keywords
// → ["inbox", "email", "mail", "tray", "inbox zero", …]

illustrationScenes.folder
// → ["With files", "Stack of folders", "Searching a folder", "New folder", "Locked folder"]
```

## Copy and download

`illustrationToSvg` turns a rendered illustration into a standalone SVG string, with the theme colours filled in as real values, and `downloadIllustration` saves it as a file. Both run in the browser. A scene's file is named after it, such as `folder-scene-2.svg`.

```
const ref = useRef<SVGSVGElement>(null)

<Illustration ref={ref} name="upload" accent="ocean" />
<Button onClick={() => navigator.clipboard.writeText(illustrationToSvg(ref.current!))}>Copy SVG</Button>
<Button onClick={() => downloadIllustration(ref.current!)}>Download</Button>
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `name` | `IllustrationName` | which drawing; see the gallery for all 32 |
| `variant` | `"illustration" \| "mini-spot"` | default illustration (240 × 180); mini-spot is square, for 32 to 96px |
| `scene` | `number` | default 0. 0 is the main scene; 1 to 5 show the same subject in another moment |
| `accent` | `string` | a preset name or any CSS colour; default the theme's primary |
| `accent2` | `string` | the gradient's second colour; default the preset's, or a tint of accent |
| `title` | `string` | accessible name; without it the illustration is decorative |
| `animate` | `boolean \| "hover" \| "in-view"` | default false. true plays now; hover plays on hover or focus; in-view plays once on screen |
| `loop` | `boolean` | default true. false plays the entrance once and rests |
| `paused` | `boolean` | default false. holds the current frame |
| `speed` | `number` | default 1. 2 is twice as fast, 0.5 half as fast |

## Every illustration

Pass one of these as `name`. 32 in total; `searchIllustrations(query)` finds them by keyword.

| name | Shows | Use it for | Keywords |
| --- | --- | --- | --- |
| `folder` | Folder | An empty folder or project | folder, directory, project, workspace, files, storage |
| `no-results` | No results | A search or filter found nothing | search, no results, not found, filter, query, lookup |
| `no-messages` | No messages | An empty inbox or chat | messages, chat, conversation, inbox, comments, replies |
| `empty` | Empty | Nothing here yet, in general | empty, box, nothing, blank, no items, no content |
| `no-events` | No events | An empty calendar or schedule | calendar, events, schedule, agenda, booking, appointment |
| `not-found` | 404 | A page that does not exist | 404, not found, missing page, lost, broken link, error page |
| `no-connection` | No connection | Offline or a failed request | offline, no connection, no internet, wifi, network, disconnected |
| `upload` | Upload | A drop zone or first upload | upload, cloud, drop zone, import, attach, file |
| `trash` | Trash | An empty bin, or before deleting | trash, delete, bin, remove, recycle, garbage |
| `get-started` | Get started | Onboarding and first steps | get started, onboarding, welcome, launch, rocket, start |
| `no-data` | No data | A chart or report with no data yet | chart, data, analytics, report, statistics, graph |
| `locked` | Locked | No access, or sign in to see this | locked, lock, private, no access, permission, sign in |
| `success` | Success | Done, saved or paid | success, done, complete, check, saved, paid |
| `warning` | Warning | Something needs attention | warning, alert, caution, attention, problem, risk |
| `celebrate` | Celebrate | A milestone or a finished setup | celebrate, party, congrats, congratulations, milestone, achievement |
| `no-notifications` | No notifications | All caught up | notifications, bell, alerts, all caught up, quiet, updates |
| `no-users` | No users | No members, contacts or customers yet | users, team, members, people, contacts, customers |
| `no-documents` | No documents | No files, notes or reports yet | documents, files, notes, paper, report, pdf |
| `empty-cart` | Empty cart | A shopping cart with nothing in it | cart, shopping, empty cart, basket, store, shop |
| `no-payments` | No payments | No transactions, cards or billing yet | payments, card, wallet, billing, transactions, money |
| `no-tasks` | No tasks | An empty to-do list or checklist | tasks, to-do, todo, checklist, list, clipboard |
| `no-images` | No images | No photos or media yet | images, photos, pictures, gallery, media, album |
| `maintenance` | Maintenance | Under maintenance or being set up | maintenance, settings, gear, wrench, tools, repair |
| `server-error` | Server error | Something broke on our side | server error, 500, crash, server, database, backend |
| `no-favorites` | No favourites | Nothing saved or starred yet | favourites, favorites, star, saved, bookmark, like |
| `inbox-zero` | Inbox zero | An empty inbox or tray | inbox, email, mail, tray, inbox zero, all read |
| `email-sent` | Email sent | A message or invite was sent | email sent, sent, send, paper plane, mail, message sent |
| `no-location` | No location | No address, place or map result | location, map, pin, place, address, gps |
| `secure` | Secure | Protected, verified or private | secure, security, shield, protected, privacy, safe |
| `expired` | Expired | A link, code or trial ran out of time | expired, time, hourglass, timeout, wait, pending |
| `error` | Error | Something failed | error, failed, fail, cancel, wrong, denied |
| `no-integrations` | No integrations | No apps or plugins connected yet | integrations, apps, plugins, connect, extensions, puzzle |
