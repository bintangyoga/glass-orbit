// The only motion.dev code the landing uses. Imported lazily from home.tsx after
// first paint, so it never blocks the prerendered page. ~7 KB gzip:
// the WAAPI-based `animate` from motion/mini plus `scroll` and `inView`.
export { animate } from "motion/mini";
export { scroll, inView } from "motion";
