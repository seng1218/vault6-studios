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

// React skips animations while the browser is reporting its back button. Passing the same news on a
// moment later lets React carry the box back to her shelf. This has to be listening before Next.js
// is, which is why the root layout loads this file (through the cart provider).
if (typeof window !== "undefined") {
  window.addEventListener("popstate", (e) => {
    // A swipe already has the browser's own animation
    const swiped = (e as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition;
    if (passing || swiped || !last || !onFigurePage || location.pathname !== "/collection") return;
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    e.stopImmediatePropagation();
    setTimeout(() => {
      passing = true;
      window.dispatchEvent(new PopStateEvent("popstate", { state: e.state }));
      passing = false;
    });
  }, true);
}
