import { useEffect, useState } from "react";
import { Progress, ProgressCircle, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue } from "@registry/progress";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function ProgressPage() {
  const [value, setValue] = useState(35);
  useEffect(() => {
    const id = setInterval(() => setValue((v) => (v >= 100 ? 0 : Math.min(100, v + 5))), 900);
    return () => clearInterval(id);
  }, []);

  return (
    <DocPage
      usage={{
        use: ["Showing how far an upload, import or task has come", "Waiting that has no known end: leave the value out for an indeterminate bar"],
        avoid: ["A step by step flow with named steps: show the steps as a list", "A value that is not a progress, such as a score: use a Chart or Stat Card"],
      }}
      accessibility={[
        "It is a progressbar with aria-valuenow, aria-valuemin and aria-valuemax. Name it with a ProgressLabel or aria-label.",
        "Without a value it is indeterminate and has no aria-valuenow, so screen readers say it is working.",
        "The indeterminate pulse and the width change stop with reduced motion.",
      ]}
      title="Progress"
      description="A progress bar and ring built from parts. With no children it draws the bar; with children you place the label, the value and the bar yourself. Built on Base UI Progress."
    >
      <DocSection title="Default">
        <ComponentPreview code={`<Progress value={value} aria-label="Uploading report.pdf" />`}>
          <Progress value={value} aria-label="Uploading report.pdf" className="max-w-md" />
        </ComponentPreview>
      </DocSection>

      <DocSection title="Label and value">
        <ComponentPreview
          code={`<Progress value={value}>
  <div className="flex justify-between">
    <ProgressLabel>Uploading report.pdf</ProgressLabel>
    <ProgressValue />
  </div>
  <ProgressTrack>
    <ProgressIndicator />
  </ProgressTrack>
</Progress>`}
        >
          <Progress value={value} className="max-w-md">
            <div className="flex justify-between">
              <ProgressLabel>Uploading report.pdf</ProgressLabel>
              <ProgressValue />
            </div>
            <ProgressTrack>
              <ProgressIndicator />
            </ProgressTrack>
          </Progress>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Sizes and tones">
        <ComponentPreview
          code={`<Progress size="sm" value={60} aria-label="Small" />
<Progress size="md" value={60} aria-label="Medium" />
<Progress size="lg" value={60} aria-label="Large" />
<Progress tone="success" value={100} aria-label="Done" />
<Progress tone="danger" value={40} aria-label="Failed" />`}
        >
          <div className="grid w-full max-w-md gap-4">
            <Progress size="sm" value={60} aria-label="Small" />
            <Progress size="md" value={60} aria-label="Medium" />
            <Progress size="lg" value={60} aria-label="Large" />
            <Progress tone="success" value={100} aria-label="Done" />
            <Progress tone="danger" value={40} aria-label="Failed" />
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Indeterminate">
        <ComponentPreview code={`<Progress value={null} aria-label="Preparing" />`}>
          <Progress value={null} aria-label="Preparing" className="max-w-md" />
        </ComponentPreview>
      </DocSection>

      <DocSection title="Ring">
        <ComponentPreview
          code={`<ProgressCircle value={value} diameter={64} thickness={6}>{value}%</ProgressCircle>
<ProgressCircle value={value} />
<ProgressCircle tone="success" value={100} diameter={24} thickness={3} />
<ProgressCircle />   {/* indeterminate */}`}
        >
          <div className="flex flex-wrap items-center gap-6">
            <ProgressCircle value={value} diameter={64} thickness={6} aria-label="Uploading">
              {value}%
            </ProgressCircle>
            <ProgressCircle value={value} aria-label="Uploading" />
            <ProgressCircle tone="success" value={100} diameter={24} thickness={3} aria-label="Done" />
            <ProgressCircle aria-label="Preparing" />
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Glass off">
        <ComponentPreview code={`<Progress glass={false} value={value} aria-label="Uploading" />`}>
          <Progress glass={false} value={value} aria-label="Uploading" className="max-w-md" />
        </ComponentPreview>
      </DocSection>

      <InstallSection name="progress" />

      <DocSection title="Usage">
        <CodeBlock>{`import {
  Progress, ProgressTrack, ProgressIndicator, ProgressLabel, ProgressValue, ProgressCircle,
} from "@/components/glass-orbit/progress"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "value", type: "number | null", description: "0 to 100 (or min to max); null is indeterminate" },
          { name: "min, max", type: "number", description: "the range; default 0 and 100" },
          { name: "size", type: '"sm" | "md" | "lg"', description: "4px, 6px (default) or 10px tall" },
          { name: "tone", type: '"default" | "success" | "danger"', description: "colour of the indicator" },
          { name: "glass", type: "boolean", description: "false gives a solid track" },
          { name: "format, locale, getAriaValueText", type: "from Base UI", description: "how ProgressValue and aria-valuetext are written" },
          { name: "ProgressTrack, ProgressIndicator", type: "parts", description: "the bar; Progress draws them when it has no children" },
          { name: "ProgressLabel, ProgressValue", type: "parts", description: "the name (it labels the bar) and the formatted value" },
          { name: "ProgressCircle value", type: "number | null", description: "the ring; null spins" },
          { name: "ProgressCircle diameter, thickness", type: "number", description: "px, default 40 and 4; children go in the middle" },
        ]}
      />
    </DocPage>
  );
}
