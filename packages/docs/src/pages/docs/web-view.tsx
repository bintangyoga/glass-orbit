import { Badge } from "@registry/badge";
import { Button } from "@registry/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@registry/card";
import { Input } from "@registry/input";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@registry/dialog";
import { useSafeArea, useViewport, useWebView } from "@registry/webview";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-1.5 text-sm">
      <span className="text-[var(--orbit-muted-foreground)]">{label}</span>
      <span className="font-mono text-[var(--orbit-foreground)]">{value}</span>
    </div>
  );
}

/** What this device reports, live. Open the page inside an app to see it change. */
function LiveReadout() {
  const info = useWebView();
  const safe = useSafeArea();
  const viewport = useViewport();
  const kind = info ? info.kind : "…";

  return (
    <Card className="w-full max-w-md text-left">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          This device
          <Badge variant={info?.isWebView ? "default" : "secondary"}>{kind}</Badge>
        </CardTitle>
        <CardDescription>Tap the field to open the keyboard and watch the numbers.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="divide-y divide-[var(--orbit-border)]">
          <Row label="Platform" value={info?.platform ?? "…"} />
          <Row label="App" value={info?.app ?? info?.bridge ?? "none"} />
          <Row
            label="Safe area (t r b l)"
            value={`${safe.top} ${safe.right} ${safe.bottom} ${safe.left}`}
          />
          <Row label="Viewport" value={`${viewport.width} × ${viewport.height}`} />
          <Row label="Keyboard inset" value={`${viewport.keyboardInset}px`} />
          <Row label="Keyboard open" value={viewport.keyboardOpen ? "yes" : "no"} />
        </div>
        <Input placeholder="Tap to type" aria-label="Try the keyboard" />
      </CardContent>
    </Card>
  );
}

const setup = `// main.tsx or app/layout.tsx
import { WebViewSetup } from "@/components/glass-orbit/webview";

export default function App() {
  return (
    <>
      <WebViewSetup />
      <Routes />
    </>
  );
}`;

const viewportMeta = `<meta
  name="viewport"
  content="width=device-width, initial-scale=1, viewport-fit=cover"
/>`;

const safeAreaCss = `/* Variables, for your own layout */
.app-header {
  padding-top: calc(var(--orbit-safe-top) + 0.75rem);
}

/* Or the ready-made classes */
<header className="orbit-safe-top">…</header>
<nav className="fixed inset-x-0 bottom-0 orbit-safe-bottom">…</nav>
<main className="orbit-safe-x">…</main>

/* Tailwind works too */
<footer className="pb-[calc(var(--orbit-safe-bottom)+1rem)]">…</footer>`;

const statusBar = `import { SafeArea, StatusBarSpacer } from "@/components/glass-orbit/webview";

<StatusBarSpacer />                        {/* top, glass, sticky */}
<StatusBarSpacer variant="solid" />

<nav className="fixed inset-x-0 bottom-0">
  <TabBarItems />
  <SafeArea position="bottom" />           {/* space for the home indicator */}
</nav>`;

const multipleCss = `/* The app already pads the web view: don't add the space twice */
:root { --orbit-safe-area-multiple: 0; }`;

const nativeInsets = `// In your app root, once
import { setSafeAreaInsets } from "@/components/glass-orbit/webview";
window.orbitSetSafeArea = setSafeAreaInsets;

// Android (Kotlin), in CSS pixels (dp), after reading WindowInsets
webView.evaluateJavascript("orbitSetSafeArea({ top: 32, bottom: 24 })", null)`;

const useSafeAreaCode = `const { top, bottom } = useSafeArea(); // pixels`;

const keyboardCode = `const { height, keyboardOpen, keyboardInset } = useViewport();

// Hide the tab bar while typing
{!keyboardOpen && <TabBar />}`;

const keyboardCss = `/* A screen that fits exactly, also when the keyboard is up */
<div className="orbit-h-screen flex flex-col">…</div>

/* A chat composer that sits on top of the keyboard */
<form className="fixed inset-x-0 bottom-0 orbit-keyboard-bottom">…</form>

/* Or style by state */
html[data-orbit-keyboard="open"] .tab-bar { display: none; }`;

const detectCode = `import { detectWebView, useWebView } from "@/components/glass-orbit/webview";

const info = useWebView(); // null until mounted
if (info?.app === "instagram") {
  // In-app browsers block some features: offer "Open in browser"
}

detectWebView(userAgent) // test any user agent string`;

const themeColorCode = `import { useThemeColor, setThemeColor } from "@/components/glass-orbit/webview";

useThemeColor(open ? "#0a0a0f" : undefined); // while a sheet is open
const restore = setThemeColor("#e11d48");     // later: restore()`;

const scrollLockCode = `import { useScrollLock } from "@/components/glass-orbit/webview";

const panelRef = useRef<HTMLDivElement>(null);
useScrollLock(menuOpen, panelRef); // the panel itself can still scroll`;

const dialogExample = `<Dialog>
  <DialogTrigger render={<Button />}>Leave a note</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Leave a note</DialogTitle>
    </DialogHeader>
    <Input placeholder="Write something" />
    <DialogFooter>…</DialogFooter>
  </DialogContent>
</Dialog>`;

export default function WebViewPage() {
  return (
    <DocPage
      title="Web View"
      description="Helpers for apps shown inside a native web view, an in-app browser like Instagram or TikTok, or an installed PWA: safe areas for the notch and status bar, a screen height that follows the keyboard, web view detection, theme color and a scroll lock that holds on iOS."
    >
      <DocSection
        title="On this device"
        description="Open this page in an app's web view or a social app's browser to see what it reports. In Safari or Chrome the top inset is 0, because the browser bar covers that area."
      >
        <div className="flex justify-center">
          <LiveReadout />
        </div>
      </DocSection>

      <InstallSection name="webview" />

      <DocSection
        id="setup"
        title="Setup"
        description={
          <>
            Two things. First, add <code>viewport-fit=cover</code> to the viewport meta tag, so the
            page can draw under the notch and the safe area reads as more than 0.
          </>
        }
      >
        <CodeBlock title="index.html">{viewportMeta}</CodeBlock>
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          Then mount <code>WebViewSetup</code> once near the root. It renders nothing. It keeps{" "}
          <code>--orbit-viewport-height</code> and <code>--orbit-keyboard-inset</code> up to date on{" "}
          <code>&lt;html&gt;</code>, marks it with <code>data-orbit-webview</code>,{" "}
          <code>data-orbit-standalone</code> and <code>data-orbit-keyboard</code>, and keeps the
          focused field in view when the keyboard opens.
        </p>
        <CodeBlock title="main.tsx">{setup}</CodeBlock>
      </DocSection>

      <DocSection
        id="safe-area"
        title="Safe area"
        description="The notch, status bar and home indicator. Four variables, with matching classes, hold the insets. Dialog and Dropdown Menu already use them."
      >
        <CodeBlock title="CSS">{safeAreaCss}</CodeBlock>
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          <code>SafeArea</code> is a block as tall as the top or bottom inset, 0px where there is
          none. <code>StatusBarSpacer</code> is the top one, glass and sticky, so content does not
          scroll under the clock.
        </p>
        <CodeBlock title="tsx">{statusBar}</CodeBlock>
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          If the native app already keeps its web view clear of the status bar and home indicator,
          set <code>--orbit-safe-area-multiple</code> to 0 and every inset becomes 0.
        </p>
        <CodeBlock title="CSS">{multipleCss}</CodeBlock>
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          Need the numbers in JavaScript? <code>useSafeArea()</code> returns them in pixels.
        </p>
        <CodeBlock title="tsx">{useSafeAreaCode}</CodeBlock>
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          Some Android web views report the safe area as 0 even when the app draws edge to edge. Let
          the native side pass the real insets in with <code>setSafeAreaInsets</code>; everything
          that reads the variables follows.
        </p>
        <CodeBlock title="tsx">{nativeInsets}</CodeBlock>
      </DocSection>

      <DocSection
        id="keyboard"
        title="Viewport height and keyboard"
        description={
          <>
            <code>100vh</code> is taller than the screen in most mobile browsers, and on iOS the
            keyboard covers fixed elements instead of pushing them up. <code>useViewport()</code>{" "}
            reads the visible area and how much of it the keyboard takes.
          </>
        }
      >
        <CodeBlock title="tsx">{keyboardCode}</CodeBlock>
        <CodeBlock>{keyboardCss}</CodeBlock>
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          With <code>WebViewSetup</code> mounted, the Dialog sheet moves up above the keyboard and
          shrinks to fit, and the field you tapped scrolls into view. Try it on a phone:
        </p>
        <ComponentPreview code={dialogExample}>
          <Dialog>
            <DialogTrigger render={<Button />}>Leave a note</DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Leave a note</DialogTitle>
                <DialogDescription>Tap the field: the sheet stays above the keyboard.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-3">
                <Input placeholder="Your name" aria-label="Your name" />
                <Input placeholder="Write something" aria-label="Note" />
              </div>
              <DialogFooter>
                <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
                <DialogClose render={<Button />}>Send</DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </ComponentPreview>
      </DocSection>

      <DocSection
        id="detection"
        title="Detecting a web view"
        description="Tells a normal browser from a native app's web view (iOS WKWebView, Android WebView, Capacitor, React Native, Flutter, Cordova), a social app's in-app browser and an installed PWA. It reads the user agent, so treat it as a strong hint, not a guarantee."
      >
        <CodeBlock title="tsx">{detectCode}</CodeBlock>
        <div className="text-sm text-[var(--orbit-muted-foreground)] space-y-1">
          <p>
            <code>kind</code>: <code>browser</code>, <code>standalone</code> (installed PWA),{" "}
            <code>webview</code> (a native app) or <code>in-app-browser</code>.
          </p>
          <p>
            <code>app</code>: instagram, facebook, tiktok, line, wechat, linkedin, snapchat,
            pinterest, twitter, telegram or google, when the user agent names it.
          </p>
          <p>
            <code>bridge</code>: capacitor, react-native, flutter, cordova or telegram, when found on{" "}
            <code>window</code>.
          </p>
        </div>
      </DocSection>

      <DocSection
        id="status-bar"
        title="Status bar color"
        description="useThemeColor sets the theme-color meta tag: the status bar color in Android Chrome and installed PWAs, and Safari's bar color. It puts the old color back when the component unmounts."
      >
        <CodeBlock title="tsx">{themeColorCode}</CodeBlock>
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          Inside a native app, the status bar belongs to the app: set its color and icon style on the
          native side (for example with your framework's status bar plugin), make it transparent, and
          use <code>StatusBarSpacer</code> or <code>--orbit-safe-top</code> for the space under it.
        </p>
      </DocSection>

      <DocSection
        id="scroll-lock"
        title="Scroll lock"
        description="Stops the page behind your own overlay from scrolling. overflow: hidden alone is ignored on iOS, so this pins the body, blocks touches that would drag or bounce the page, and puts the scroll position back on unlock. Pass the overlay so scrolling inside it still works. Nested locks are counted. Dialog and Dropdown Menu already lock scrolling."
      >
        <CodeBlock title="tsx">{scrollLockCode}</CodeBlock>
      </DocSection>

      <DocSection
        id="resets"
        title="Touch resets"
        description="Added with the styles. Everywhere: no grey flash on tap and no text resizing on rotation. Inside a web view or installed app only: no bounce or pull to refresh on the page, and no text selection or long-press menu on buttons, links, tabs and menu items. Use .orbit-no-select for anything else."
      >
        <CodeBlock title="tsx">{`<div className="orbit-no-select">…</div>`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "<WebViewSetup />", type: "{ keepFocusedInView?: boolean; markDocument?: boolean }", description: "Mount once. Both default to true." },
          { name: "useViewport()", type: "{ width, height, keyboardInset, keyboardOpen }", description: "Visible size in pixels and keyboard state." },
          { name: "useKeyboardOpen()", type: "boolean", description: "True while the on-screen keyboard is up." },
          { name: "useSafeArea()", type: "{ top, right, bottom, left }", description: "Safe area insets in pixels." },
          { name: "setSafeAreaInsets(insets)", type: "Partial<Insets> | null", description: "Insets from native code, in CSS pixels. null goes back to the browser's values." },
          { name: "useWebView() / detectWebView(ua?)", type: "WebViewInfo | null / WebViewInfo", description: "platform, kind, isWebView, isStandalone, app, bridge." },
          { name: "<SafeArea />", type: '{ position: "top" | "bottom"; variant?: "glass" | "solid" | "transparent"; sticky?: boolean }', description: "A block as tall as the inset. Defaults: transparent, not sticky." },
          { name: "<StatusBarSpacer />", type: '{ variant?; sticky? }', description: "A top SafeArea, glass and sticky by default." },
          { name: "useThemeColor(color) / setThemeColor(color)", type: "string | undefined / () => void", description: "Sets the theme-color meta tag; setThemeColor returns restore." },
          { name: "useScrollLock(locked, ref?) / lockScroll(element?)", type: "boolean, RefObject / () => void", description: "Scroll lock that holds on iOS; the element you pass can still scroll; lockScroll returns unlock." },
          { name: "CSS variables", type: "--orbit-safe-top | -right | -bottom | -left, --orbit-safe-area-multiple, --orbit-viewport-height, --orbit-keyboard-inset" },
          { name: "CSS classes", type: ".orbit-safe(-top|-bottom|-x), .orbit-h-screen, .orbit-min-h-screen, .orbit-keyboard-bottom, .orbit-no-select" },
        ]}
      />
    </DocPage>
  );
}
