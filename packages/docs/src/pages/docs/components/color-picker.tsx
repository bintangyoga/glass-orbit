import * as React from "react";
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerContent,
  ColorPickerEyeDropper,
  ColorPickerHue,
  ColorPickerInput,
  ColorPickerSwatches,
  ColorPickerSwatchTrigger,
  ColorPickerTrigger,
} from "@registry/color-picker";
import { Field, FieldLabel } from "@registry/field";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const PRESETS = [
  { color: "#3087ed", label: "Blue" },
  { color: "#e11d48", label: "Rose" },
  { color: "#16a34a", label: "Green" },
  { color: "#f97316", label: "Orange" },
  { color: "#7c3aed", label: "Violet" },
  { color: "#0f172a", label: "Ink" },
  { color: "#ffffff", label: "White" },
];

function Default() {
  const [color, setColor] = React.useState("#3087ed");
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="brand-color">Brand colour</FieldLabel>
      <ColorPicker value={color} onValueChange={setColor}>
        <ColorPickerTrigger id="brand-color" />
        <ColorPickerContent title="Brand colour" swatches={PRESETS} />
      </ColorPicker>
    </Field>
  );
}

function Swatch() {
  const [color, setColor] = React.useState("#e11d48");
  return (
    <div className="flex items-center gap-3">
      <ColorPicker value={color} onValueChange={setColor}>
        <ColorPickerSwatchTrigger aria-label="Accent colour" />
        <ColorPickerContent title="Accent colour">
          <ColorPickerArea />
          <ColorPickerHue />
          <ColorPickerInput formats={["hex"]} />
        </ColorPickerContent>
      </ColorPicker>
      <span className="font-mono text-sm text-[var(--orbit-muted-foreground)]">{color.toUpperCase()}</span>
    </div>
  );
}

function Inline() {
  const [color, setColor] = React.useState("#16a34a");
  return (
    <div className="grid w-full max-w-xs gap-3.5 rounded-[calc(var(--orbit-radius)*1.25)] border border-[var(--orbit-border)] bg-[var(--orbit-card)] p-4">
      <ColorPicker inline value={color} onValueChange={setColor}>
        <ColorPickerArea />
        <ColorPickerHue />
        <div className="flex items-center gap-2">
          <ColorPickerEyeDropper />
          <ColorPickerInput />
        </div>
        <ColorPickerSwatches colors={PRESETS.slice(0, 5)} />
      </ColorPicker>
    </div>
  );
}

export default function ColorPickerPage() {
  return (
    <DocPage
      usage={{ use: ["Letting people choose a brand or accent colour", "A colour with a saturation field, hue slider and hex input"], avoid: ["A fixed list of colours: use swatches or Radio Group", "Text input"] }}
      accessibility={["The field and sliders respond to arrow keys.", "The hex input accepts typing and paste.", "The trigger is read with its label and the current colour.", "Swatches are 44px to tap on phones, and read by the name you give them or else their hex."]}
      title="Color Picker"
      description="Pick a colour in glass: a saturation and brightness area, a hue slider, hex or RGB fields, the browser's eyedropper and preset swatches. A bottom sheet on phones, a glass panel by its trigger from 768px up."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<Field>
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
</Field>`}
        >
          <Default />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Swatch trigger and your own parts"
        description="ColorPickerSwatchTrigger is a round button in the current colour. Inside ColorPickerContent, put only the parts you want."
      >
        <ComponentPreview
          code={`<ColorPicker value={color} onValueChange={setColor}>
  <ColorPickerSwatchTrigger aria-label="Accent colour" />
  <ColorPickerContent title="Accent colour">
    <ColorPickerArea />
    <ColorPickerHue />
    <ColorPickerInput formats={["hex"]} />
  </ColorPickerContent>
</ColorPicker>`}
        >
          <Swatch />
        </ComponentPreview>
      </DocSection>

      <DocSection title="Inline" description="inline drops the popover, so the parts sit straight in your page.">
        <ComponentPreview
          code={`<ColorPicker inline value={color} onValueChange={setColor}>
  <ColorPickerArea />
  <ColorPickerHue />
  <div className="flex items-center gap-2">
    <ColorPickerEyeDropper />
    <ColorPickerInput />
  </div>
  <ColorPickerSwatches colors={presets} />
</ColorPicker>`}
        >
          <Inline />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Another language"
        description="labels on ColorPicker changes every built-in word, most of them only for screen readers. The ones you leave out stay in English."
      >
        <CodeBlock>{`<ColorPicker
  labels={{
    trigger: "Pilih warna",
    area: "Saturasi dan kecerahan",
    areaRole: "penggeser 2D",
    areaValue: (s, v) => \`Saturasi \${s}%, kecerahan \${v}%\`,
    hue: "Rona",
    hueValue: (degrees) => \`\${degrees} derajat\`,
    hex: "Warna hex",
    red: "Merah",
    green: "Hijau",
    blue: "Biru",
    switchFormat: (format) => \`Tampilkan \${format}\`,
    eyeDropper: "Ambil warna dari layar",
    swatches: "Pilihan warna",
  }}
>`}</CodeBlock>
      </DocSection>

      <DocSection title="Keyboard">
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          Tab to the area thumb: Left and Right change saturation, Up and Down change brightness. On the hue thumb, the
          arrows change the hue. Hold Shift to move 10 times as far. The eyedropper button only shows in browsers that have
          one (Chrome and Edge today).
        </p>
      </DocSection>

      <InstallSection name="color-picker" />

      <DocSection title="Usage">
        <CodeBlock>{`import {
  ColorPicker,
  ColorPickerTrigger,
  ColorPickerContent,
} from "@/components/glass-orbit/color-picker"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "ColorPickerTrigger shape", type: '"rounded" | "pill"', description: "corner shape of the trigger field" },
          { name: "ColorPicker value / defaultValue", type: "string", description: 'a 6-digit hex, e.g. "#3087ed"' },
          { name: "ColorPicker onValueChange", type: "(hex: string) => void", description: "every change, also while dragging" },
          { name: "ColorPicker onValueCommit", type: "(hex: string) => void", description: "when a drag, key press, swatch or field edit is finished" },
          { name: "ColorPicker inline", type: "boolean", description: "no popover; the parts render in place" },
          { name: "ColorPicker name / disabled", type: "string / boolean", description: "hidden input for forms, not sent while disabled; turn every part off, as a disabled Field does" },
          { name: "ColorPicker labels", type: "Partial<ColorPickerLabels>", description: "your words for the built-in labels" },
          { name: "ColorPickerTrigger variant / size", type: "glass | solid / sm | default | lg", description: "same heights as Input" },
          { name: "ColorPickerSwatchTrigger rainbow", type: "boolean", description: "show a rainbow instead of the colour" },
          { name: "ColorPickerContent title / swatches / layout", type: 'ReactNode / (string | { color, label })[] / "responsive" | "popover" | "sheet"', description: "no children shows every part" },
          { name: "ColorPickerInput formats", type: '("hex" | "rgb")[]', description: 'default ["hex", "rgb"], with a switch between them' },
          { name: "ColorPickerSwatches colors", type: "(string | { color, label })[]", description: "or ColorPickerSwatch children, which take color and label" },
          { name: "normalizeHex, hexToRgb, rgbToHex, rgbToHsv, hsvToRgb", type: "functions", description: "the colour maths, exported" },
        ]}
      />
    </DocPage>
  );
}
