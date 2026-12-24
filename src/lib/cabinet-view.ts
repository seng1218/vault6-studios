import { useEffect, useLayoutEffect, useState } from "react";
import type { Filters } from "@/lib/figures";

type View = { filters: Filters; showAll: boolean };

// How the cabinet looked when a box was clicked, so going back finds her on the same shelf
let last: (View & { scroll: number }) | null = null;

/** Call this as a figure's page is about to open. */
export function rememberCabinet(view: View) {
  last = { ...view, scroll: window.scrollY };
  // We scroll back ourselves, or the browser would move the figure's page first
  history.scrollRestoration = "manual";
}

/** The remembered view, once. Puts the page back where it was scrolled. */
export function useRememberedCabinet() {
  const [view] = useState(() => last);
  useLayoutEffect(() => {
    if (view) window.scrollTo({ top: view.scroll, behavior: "instant" });
    history.scrollRestoration = "auto";
    last = null;
  }, [view]);
  return view;
}

let onFigurePage = false;
let passing = false;

/** For a figure's page. True when there is a shelf to go back to. */
export function useWayBack() {
  const [cameFromCabinet] = useState(() => last !== null);
  useEffect(() => {
    history.scrollRestoration = "auto";
    onFigurePage = true;
    return () => { onFigurePage = false; };
  }, []);
  return cameFromCabinet;
}

// React skips animations when the browser's back button is used, so the trip back to the shelf is
// played here. This has to be listening before Next.js is, which is why the root layout loads this
// file (through the cart provider).
if (typeof window !== "undefined") {
  window.addEventListener("popstate", (e) => {
    // A swipe already has the browser's own animation
    const swiped = (e as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition;
    if (passing || swiped || !last || !onFigurePage || location.pathname !== "/collection") return;
    const from = document.querySelector<HTMLElement>("[data-box]");
    if (!from || !document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    e.stopImmediatePropagation();
    const name = (el: HTMLElement, value: string, kind = "") => {
      el.style.setProperty("view-transition-name", value);
      el.style.setProperty("view-transition-class", kind);
    };
    let to: HTMLElement | null = null;
    name(from, "going-back", "box");
    const trip = document.startViewTransition(async () => {
      passing = true;
      window.dispatchEvent(new PopStateEvent("popstate", { state: e.state }));
      passing = false;
      // The cabinet is normally there straight away; if it is slow, carry on without the animation
      for (let i = 0; i < 20 && onFigurePage; i++) await new Promise((done) => setTimeout(done, 15));
      name(from, "");
      to = document.querySelector<HTMLElement>(`[data-box="${from.dataset.box}"]`);
      if (to) name(to, "going-back", from.tagName === "IMG" && to.classList.contains("front") ? "box closing" : "box");
    });
    trip.ready.catch(() => {});
    trip.finished.finally(() => { if (to) name(to, ""); });
  }, true);
}
