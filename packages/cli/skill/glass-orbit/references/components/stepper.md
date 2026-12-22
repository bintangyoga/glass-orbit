# Stepper

A long form in a few steps. A row of steps on desktop; on phones the step you are on, a progress bar, and Back and Next at the bottom of the screen.

Docs: https://orbit.bintangyoga.dev/docs/components/stepper

- Add: `npx glass-orbit add stepper`
- Import from: `@/components/glass-orbit/stepper` (use the project's own components alias)
- Brings along: `utils`, `button`, `dialog`, `progress`
- npm packages: `class-variance-authority`, `lucide-react`

Exports of `stepper.tsx`:

- Components and helpers: `Stepper`, `StepperList`, `StepperItem`, `StepperTitle`, `StepperDescription`, `StepperPanel`, `StepperActions`, `StepperBack`, `StepperNext`, `stepperStatus`, `canGoToStep`

## A form in steps

Press Next without a country to see the error state. Done steps are buttons; on phones the title opens a sheet with all the steps.

```tsx
const [step, setStep] = useState("shop");
const [name, setName] = useState("Paper Lantern");
const [country, setCountry] = useState<string | null>(null);
const [checked, setChecked] = useState(false);

const missing = { name: !name.trim(), country: !country };
const mistakes = checked ? Number(missing.name) + Number(missing.country) : 0;

<Stepper value={step} onValueChange={setStep}>
  <StepperList aria-label="Open a shop">
    <StepperItem value="account">
      <StepperTitle>Account</StepperTitle>
      <StepperDescription>Name and email</StepperDescription>
    </StepperItem>
    <StepperItem value="shop" status={mistakes > 0 ? "error" : undefined}>
      <StepperTitle>Shop details</StepperTitle>
      <StepperDescription>
        {mistakes > 0 ? `${mistakes} ${mistakes === 1 ? "field" : "fields"} to fix` : "What you sell"}
      </StepperDescription>
    </StepperItem>
    <StepperItem value="shipping">
      <StepperTitle>Shipping</StepperTitle>
      <StepperDescription>Where and how much</StepperDescription>
    </StepperItem>
    <StepperItem value="review">
      <StepperTitle>Review</StepperTitle>
      <StepperDescription>Check and open</StepperDescription>
    </StepperItem>
  </StepperList>
  <hr className="max-md:hidden" />

  <StepperPanel value="account" className="grid gap-4">
    <h3 className="font-semibold max-md:hidden">Account</h3>
    <Field>
      <FieldLabel>Email</FieldLabel>
      <Input type="email" defaultValue="ada@example.com" />
    </Field>
  </StepperPanel>

  <StepperPanel value="shop" className="grid gap-4 md:grid-cols-2">
    <h3 className="font-semibold max-md:hidden md:col-span-2">Shop details</h3>
    <Field invalid={checked && missing.name}>
      <FieldLabel required>Shop name</FieldLabel>
      <Input value={name} onChange={(event) => setName(event.target.value)} />
      <FieldError match={checked && missing.name}>Give your shop a name</FieldError>
    </Field>
    <Field invalid={checked && missing.country}>
      <FieldLabel required>Country</FieldLabel>
      <Select value={country} onValueChange={setCountry}>
        <SelectTrigger><SelectValue placeholder="Choose a country" /></SelectTrigger>
        <SelectContent title="Country">
          {countries.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
        </SelectContent>
      </Select>
      <FieldError match={checked && missing.country}>Choose a country</FieldError>
    </Field>
    <Field className="md:col-span-2">
      <FieldLabel>About the shop</FieldLabel>
      <Textarea defaultValue="Handmade lamps and lanterns for small homes." />
    </Field>
  </StepperPanel>

  <StepperPanel value="shipping" className="grid gap-4">
    <h3 className="font-semibold max-md:hidden">Shipping</h3>
    <Field>
      <FieldLabel>Delivery price</FieldLabel>
      <Input inputMode="decimal" defaultValue="10.00" />
    </Field>
  </StepperPanel>

  <StepperPanel value="review" className="grid gap-2 text-sm">
    <h3 className="text-base font-semibold max-md:hidden">Review</h3>
    <p>{name}, {country}</p>
  </StepperPanel>

  <StepperActions>
    <StepperBack />
    <StepperNext
      onClick={(event) => {
        if (step !== "shop") return;
        const wrong = missing.name || missing.country;
        setChecked(wrong);
        // Stays on this step; focus goes to the first wrong field
        if (wrong) event.preventDefault();
      }}
    >
      {step === "review" ? "Open shop" : undefined}
    </StepperNext>
  </StepperActions>
</Stepper>
```

## Only progress

Give it a `value` and no `onValueChange`, and nothing can be pressed. Leave out `StepperDescription` for titles only.

```tsx
<Stepper value="shipping">
  <StepperList aria-label="Order progress">
    <StepperItem value="account"><StepperTitle>Account</StepperTitle></StepperItem>
    <StepperItem value="shop"><StepperTitle>Shop details</StepperTitle></StepperItem>
    <StepperItem value="shipping"><StepperTitle>Shipping</StepperTitle></StepperItem>
    <StepperItem value="review"><StepperTitle>Review</StepperTitle></StepperItem>
  </StepperList>
</Stepper>
```

## Steps in any order

The steps after the current one are locked. `linear={false}` opens them all, except the ones with `disabled`, which Back and Next skip too.

```tsx
<Stepper defaultValue="shop" linear={false}>
  <StepperList aria-label="Shop settings">
    <StepperItem value="account"><StepperTitle>Account</StepperTitle></StepperItem>
    <StepperItem value="shop"><StepperTitle>Shop details</StepperTitle></StepperItem>
    <StepperItem value="shipping"><StepperTitle>Shipping</StepperTitle></StepperItem>
    <StepperItem value="review" disabled><StepperTitle>Review</StepperTitle></StepperItem>
  </StepperList>
</Stepper>
```

## All done

Pass `status="done"` to the last step once everything is finished.

```tsx
<Stepper value="review">
  <StepperList aria-label="Shop setup">
    <StepperItem value="account"><StepperTitle>Account</StepperTitle></StepperItem>
    <StepperItem value="shop"><StepperTitle>Shop details</StepperTitle></StepperItem>
    <StepperItem value="shipping"><StepperTitle>Shipping</StepperTitle></StepperItem>
    <StepperItem value="review" status="done"><StepperTitle>Review</StepperTitle></StepperItem>
  </StepperList>
</Stepper>
```

## Checking a step

`StepperNext` goes on by itself. To stay, call `event.preventDefault()` in its `onClick`, or leave `value` as it is in `onValueChange`. Mark the wrong fields as invalid and focus goes to the first one, also when the answer comes later from your server. Keep that error state in the component that renders Stepper, or above it. In a `<form>`, use `type="submit"`: the browser checks the fields first, and your `onSubmit` changes the step.

```tsx
<form onSubmit={(event) => { event.preventDefault(); setStep("shipping"); }}>
  <StepperPanel value="shop">…</StepperPanel>
  <StepperActions>
    <StepperBack />
    <StepperNext type="submit" />
  </StepperActions>
</form>
```

A panel leaves the page when another step shows. Keep what was typed in your own state, or pass `keepMounted` to hide it instead. Hidden fields are sent with the form, but the browser can't show its own message on a hidden required one.

## On phones

Below 768px `StepperActions` is a bar at the bottom of the screen, above the keyboard (with `<WebViewSetup />` on the page) and the home indicator, with space kept free for it at the end of the form. A parent with a blur or a transform, such as a glass Card or a dialog, holds a fixed bar inside itself: there, use `position="static"` to put the buttons under the form. The row of steps also turns into the phone form when its container gets too narrow: below 27rem for 3 steps, 36rem for 4, 45rem for 5 and 58rem for 6 or more.

## Your own words

```tsx
<Stepper
  labels={{
    steps: "Langkah",
    step: (step, total) => `Langkah ${step} dari ${total}`,
    position: (step, total) => `${step} dari ${total}`,
    upNext: (title) => <>Berikutnya: {title}</>,
    allSteps: "Semua langkah",
    done: "Selesai", current: "Sekarang", upcoming: "Berikutnya", error: "Perlu diperbaiki",
    here: "Anda di sini",
    opensAfter: (step) => `Terbuka setelah langkah ${step}`,
    unavailable: "Tidak tersedia",
    close: "Tutup",
    back: "Kembali", next: "Lanjut", finish: "Selesai",
  }}
>
```

## Installation

```bash
npx glass-orbit add stepper
```

## Usage

```tsx
import {
  Stepper, StepperList, StepperItem, StepperTitle, StepperDescription,
  StepperPanel, StepperActions, StepperBack, StepperNext,
} from "@/components/glass-orbit/stepper"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `Stepper value` | `string` | the current step; steps before it are done, steps after it upcoming |
| `Stepper defaultValue` | `string` | the step to start on when you don't keep value yourself (default the first) |
| `Stepper onValueChange` | `(value: string) => void` | a step, Back or Next was pressed. With value and without this, it only shows progress |
| `Stepper linear` | `boolean` | lock the steps after the current one (default true) |
| `Stepper onComplete` | `() => void` | StepperNext was pressed on the last step |
| `Stepper labels` | `Partial<StepperLabels>` | every built-in word |
| `StepperList` | `part` | a nav with the ordered list, and the phone form. Name it with aria-label (default "Steps"). StepperItems go right inside it |
| `StepperItem value` | `string` | names the step |
| `StepperItem status` | `"done" \| "current" \| "upcoming" \| "error"` | worked out from value; pass error for a step with mistakes. A step after the current one with done can be pressed too |
| `StepperItem disabled` | `boolean` | can't be pressed; Back and Next skip it |
| `StepperTitle, StepperDescription` | `part` | the words of a step. On phones the description of an error step shows after "Step 2 of 4" |
| `StepperPanel value` | `string` | the step it belongs to |
| `StepperPanel keepMounted` | `boolean` | hide it instead of removing it while another step shows (default false) |
| `StepperActions position` | `"fixed" \| "static"` | on phones: at the bottom of the screen (default) or under the form |
| `StepperBack, StepperNext` | `Button props` | 48px tall on phones; children replace the label. No Back on the first step; Next says Finish on the last |
