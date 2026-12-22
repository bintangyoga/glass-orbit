import { useCallback, useEffect, useRef, useState } from "react";
import { Badge } from "@registry/badge";
import { Button } from "@registry/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@registry/card";
import { DocPage, DocSection } from "@/components/doc-page";

type Info = { supported: boolean; secure: boolean; coarse: boolean; active: boolean | null; sticky: boolean | null };

function read(): Info {
  const ua = (navigator as Navigator & { userActivation?: { isActive: boolean; hasBeenActive: boolean } }).userActivation;
  return {
    supported: typeof navigator.vibrate === "function",
    secure: window.isSecureContext,
    coarse: window.matchMedia("(pointer: coarse)").matches,
    active: ua ? ua.isActive : null,
    sticky: ua ? ua.hasBeenActive : null,
  };
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-1.5 text-sm">
      <span className="text-[var(--orbit-muted-foreground)]">{label}</span>
      <span className="font-mono text-[var(--orbit-foreground)]">{value}</span>
    </div>
  );
}

const yn = (v: boolean | null) => (v == null ? "unknown" : v ? "yes" : "no");

function VibrationTest() {
  const [info, setInfo] = useState<Info | null>(null);
  const [last, setLast] = useState("nothing yet");
  const [steps, setSteps] = useState(0);
  const origin = useRef<number | null>(null);

  const refresh = useCallback(() => setInfo(read()), []);
  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 500);
    return () => clearInterval(id);
  }, [refresh]);

  const buzz = (label: string, pattern: number | number[]) => {
    const before = read();
    const ok = navigator.vibrate?.(pattern);
    setLast(
      `${label}: vibrate() returned ${String(ok)} (activation: ${before.active ? "active" : "not active"}, used before: ${yn(before.sticky)})`,
    );
    refresh();
  };

  const delayed = () => {
    setLast("waiting 3 seconds, do not touch the screen…");
    setTimeout(() => buzz("after 3 s", 200), 3000);
  };

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (origin.current == null) return;
    const step = Math.floor((e.clientX - origin.current) / 24);
    if (step !== steps) {
      setSteps(step);
      navigator.vibrate?.(8);
    }
  };

  return (
    <div className="grid w-full max-w-xl gap-4 text-left">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            This device
            <Badge variant={info?.supported ? "default" : "secondary"}>{info ? (info.supported ? "vibrate() exists" : "no vibrate()") : "…"}</Badge>
          </CardTitle>
          <CardDescription>Updates live. Open this page on the phone you test with.</CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-[var(--orbit-border)]">
          <Row label="navigator.vibrate" value={info ? yn(info.supported) : "…"} />
          <Row label="Secure context (https)" value={info ? yn(info.secure) : "…"} />
          <Row label="Touch screen (pointer: coarse)" value={info ? yn(info.coarse) : "…"} />
          <Row label="Touched or tapped before" value={info ? yn(info.sticky) : "…"} />
          <Row label="Activation active right now" value={info ? yn(info.active) : "…"} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Buzz</CardTitle>
          <CardDescription>Tap a button, lift your finger. Each result is written below.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button className="min-h-11" onClick={() => buzz("200 ms", 200)}>Buzz 200 ms</Button>
          <Button className="min-h-11" variant="outline" onClick={() => buzz("8 ms", 8)}>Buzz 8 ms (the chart)</Button>
          <Button className="min-h-11" variant="outline" onClick={() => buzz("pattern", [100, 60, 100, 60, 300])}>Pattern</Button>
          <Button className="min-h-11" variant="outline" onClick={delayed}>Buzz in 3 s</Button>
          <Button className="min-h-11" variant="ghost" onClick={() => buzz("stop", 0)}>Stop</Button>
          <p className="w-full pt-2 font-mono text-xs text-[var(--orbit-muted-foreground)]" role="status">{last}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Drag</CardTitle>
          <CardDescription>Hold and drag sideways. It buzzes 8 ms every 24 px, like the chart tooltip.</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className="flex h-24 touch-none select-none items-center justify-center rounded-[var(--orbit-radius)] border border-dashed border-[var(--orbit-border)] font-mono text-sm"
            onPointerDown={(e) => {
              origin.current = e.clientX;
              setSteps(0);
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={move}
            onPointerUp={() => (origin.current = null)}
            onPointerCancel={() => (origin.current = null)}
          >
            steps: {steps}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function HapticsPage() {
  return (
    <DocPage
      title="Haptics test"
      description="Check if your phone vibrates, and why not. Built for the haptic prop on the charts."
      accessibility={[
        "Vibration is an extra: nothing depends on it, and the charts work the same without it.",
        "People who turn vibration off in their system settings will not feel it. That is expected.",
      ]}
    >
      <DocSection title="Test">
        <VibrationTest />
      </DocSection>

      <DocSection title="If nothing buzzes">
        <ul className="list-disc space-y-2 pl-5 text-sm text-[var(--orbit-muted-foreground)]">
          <li>
            <strong>"no vibrate()"</strong> in the card: the browser does not support it. Safari on iPhone never does. Use Chrome or Edge on Android.
          </li>
          <li>
            <strong>Returns true but no buzz:</strong> the phone is on silent or Do Not Disturb, or touch vibration is off in Android settings (Sound and vibration, Vibration and haptics).
          </li>
          <li>
            <strong>Returns false:</strong> the browser blocked the call. It needs a tap or touch on this page first, so tap once, lift your finger, then try again.
          </li>
          <li>
            <strong>Works for buttons, not for Drag:</strong> the first touch on a fresh page counts only when you lift your finger, so tap once before dragging.
          </li>
          <li>Battery saver and some browser data savers also switch vibration off.</li>
        </ul>
      </DocSection>
    </DocPage>
  );
}
