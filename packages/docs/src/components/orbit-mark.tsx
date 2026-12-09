import type { SVGProps } from "react";

// The Glass Orbit symbol: an orbit ring with one component tile riding on it.
// This is the small-size cut (thicker ring, bigger gap), drawn for 32px and below.
// It fills with currentColor, so set the colour with `color` or a text class.
const SMALL_CUT =
  "M143.156 36.243A93 93 0 1 0 219.757 112.844A54.284 54.284 0 0 0 178.888 131.373A51 51 0 1 1 124.627 77.112A54.284 54.284 0 0 0 143.156 36.243ZM158.912 44.088H198.912A13 13 0 0 1 211.912 57.088V97.088A13 13 0 0 1 198.912 110.088H158.912A13 13 0 0 1 145.912 97.088V57.088A13 13 0 0 1 158.912 44.088Z";

export function OrbitMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="28 28 200 200" fill="currentColor" aria-hidden focusable="false" {...props}>
      <path d={SMALL_CUT} />
    </svg>
  );
}
