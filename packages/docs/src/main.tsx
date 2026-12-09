import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { App } from "@/App";
import "@/styles/globals.css";

const container = document.getElementById("root")!;
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// Built pages arrive prerendered, so hydrate them. The dev server sends an empty shell.
// The Phone tab's iframe (?frame=) renders differently from the prerendered page, so it starts fresh.
const isFrame = new URLSearchParams(window.location.search).has("frame");
if (container.firstElementChild && !isFrame) {
  hydrateRoot(container, app);
} else {
  container.replaceChildren();
  createRoot(container).render(app);
}
