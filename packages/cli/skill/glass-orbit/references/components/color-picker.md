# Color Picker

Pick a colour in glass: a saturation and brightness area, a hue slider, hex or RGB fields, the browser's eyedropper and preset swatches. A bottom sheet on phones, a glass panel by its trigger from 768px up.

Docs: https://orbit.bintangyoga.dev/docs/components/color-picker

- Add: `npx glass-orbit add color-picker`
- Import from: `@/components/glass-orbit/color-picker` (use the project's own components alias)
- Brings along: `utils`, `popover`
- npm packages: `@base-ui/react`, `class-variance-authority`, `lucide-react`

Exports of `color-picker.tsx`:

- Components and helpers: `ColorPicker`, `ColorPickerTrigger`, `ColorPickerSwatchTrigger`, `ColorPickerContent`, `ColorPickerArea`, `ColorPickerHue`, `ColorPickerInput`, `ColorPickerEyeDropper`, `ColorPickerSwatches`, `ColorPickerSwatch`, `useColorPicker`, `normalizeHex`, `hexToRgb`, `rgbToHex`, `rgbToHsv`, `hsvToRgb`

## Default

```tsx
<Field>
  <FieldLabel htmlFor="brand-color">Brand colour</FieldLabel>
  <ColorPicker value={color} onValueChange={setColor}>
    <ColorPickerTrigger id="brand-color" />
    <ColorPickerContent
      title="Brand colour"
      swatches={[
        { color: "#3087ed", label: "Blue" },
        { color: "#e11d48", label: "Rose" },
        "#16a34a", // read as its hex
      ]}
    />
  </ColorPicker>
</Field>
```

## Swatch trigger and your own parts

ColorPickerSwatchTrigger is a round button in the current colour. Inside ColorPickerContent, put only the parts you want.

```tsx
<ColorPicker value={color} onValueChange={setColor}>
  <ColorPickerSwatchTrigger aria-label="Accent colour" />
  <ColorPickerContent title="Accent colour">
    <ColorPickerArea />
    <ColorPickerHue />
    <ColorPickerInput formats={["hex"]} />
  </ColorPickerContent>
</ColorPicker>
```

## Inline

inline drops the popover, so the parts sit straight in your page.

```tsx
<ColorPicker inline value={color} onValueChange={setColor}>
  <ColorPickerArea />
  <ColorPickerHue />
  <div className="flex items-center gap-2">
    <ColorPickerEyeDropper />
    <ColorPickerInput />
  </div>
  <ColorPickerSwatches colors={presets} />
</ColorPicker>
```

## Another language

labels on ColorPicker changes every built-in word, most of them only for screen readers. The ones you leave out stay in English.

```tsx
<ColorPicker
  labels={{
    trigger: "Pilih warna",
    area: "Saturasi dan kecerahan",
    areaRole: "penggeser 2D",
    areaValue: (s, v) => `Saturasi ${s}%, kecerahan ${v}%`,
    hue: "Rona",
    hueValue: (degrees) => `${degrees} derajat`,
    hex: "Warna hex",
    red: "Merah",
    green: "Hijau",
    blue: "Biru",
    switchFormat: (format) => `Tampilkan ${format}`,
    eyeDropper: "Ambil warna dari layar",
    swatches: "Pilihan warna",
  }}
>
```

## Keyboard

Tab to the area thumb: Left and Right change saturation, Up and Down change brightness. On the hue thumb, the arrows change the hue. Hold Shift to move 10 times as far. The eyedropper button only shows in browsers that have one (Chrome and Edge today).

## Installation

```bash
npx glass-orbit add color-picker
```

## Usage

```tsx
import {
  ColorPicker,
  ColorPickerTrigger,
  ColorPickerContent,
} from "@/components/glass-orbit/color-picker"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `ColorPickerTrigger shape` | `"rounded" \| "pill"` | corner shape of the trigger field |
| `ColorPicker value / defaultValue` | `string` | a 6-digit hex, e.g. "#3087ed" |
| `ColorPicker onValueChange` | `(hex: string) => void` | every change, also while dragging |
| `ColorPicker onValueCommit` | `(hex: string) => void` | when a drag, key press, swatch or field edit is finished |
| `ColorPicker inline` | `boolean` | no popover; the parts render in place |
| `ColorPicker name / disabled` | `string / boolean` | hidden input for forms, not sent while disabled; turn every part off, as a disabled Field does |
| `ColorPicker labels` | `Partial<ColorPickerLabels>` | your words for the built-in labels |
| `ColorPickerTrigger variant / size` | `glass \| solid / sm \| default \| lg` | same heights as Input |
| `ColorPickerSwatchTrigger rainbow` | `boolean` | show a rainbow instead of the colour |
| `ColorPickerContent title / swatches / layout` | `ReactNode / (string \| { color, label })[] / "responsive" \| "popover" \| "sheet"` | no children shows every part |
| `ColorPickerInput formats` | `("hex" \| "rgb")[]` | default ["hex", "rgb"], with a switch between them |
| `ColorPickerSwatches colors` | `(string \| { color, label })[]` | or ColorPickerSwatch children, which take color and label |
| `normalizeHex, hexToRgb, rgbToHex, rgbToHsv, hsvToRgb` | `functions` | the colour maths, exported |
