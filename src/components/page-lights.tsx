"use client";

import { useEffect, useState, ViewTransition } from "react";
import { usePathname, useRouter } from "next/navigation";

/** How long a mouse rests on a link before its page starts loading */
const REST = 80;
/** Give up on the line if the page never opens */
const PATIENCE = 12_000;

/** The page a click on this would open, when it is another page of the shop */
function pageBehind(target: EventTarget | null): string | null {
  const link = target instanceof Element ? target.closest<HTMLAnchorElement>("a[href]") : null;
  if (!link || link.target || link.hasAttribute("download") || link.origin !== location.origin) return null;
  return link.pathname === location.pathname || /^\/(api|admin)\b/.test(link.pathname) ? null : link.pathname + link.search;
}

/**
 * The lights go down on one page and come up on the next (see "Page switch" in shop.css).
 * A page starts loading when someone reaches for its link, and a line lights up the moment they press it.
 */
export function PageLights({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  /** Where the line is, from pressing a link until its page opens */
  const [line, setLine] = useState<number | null>(null);
  const [shown, setShown] = useState(path);
  if (shown !== path) {
    setShown(path);
    setLine(null);
  }

  useEffect(() => {
    let rest: ReturnType<typeof setTimeout> | undefined;
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const load = (e: Event) => {
      clearTimeout(rest);
      const page = saving ? null : pageBehind(e.target);
      if (page) rest = setTimeout(() => router.prefetch(page, { kind: "full" }), e.type === "pointerover" ? REST : 0);
    };
    const press = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !pageBehind(e.target)) return;
      setLine(Math.max(0, document.querySelector(".site-head")?.getBoundingClientRect().bottom ?? 0));
    };
    const options = { capture: true, passive: true };
    document.addEventListener("pointerover", load, options);
    document.addEventListener("touchstart", load, options);
    document.addEventListener("focusin", load, options);
    document.addEventListener("click", press, true);
    return () => {
      clearTimeout(rest);
      document.removeEventListener("pointerover", load, options);
      document.removeEventListener("touchstart", load, options);
      document.removeEventListener("focusin", load, options);
      document.removeEventListener("click", press, true);
    };
  }, [router]);

  useEffect(() => {
    if (line === null) return;
    const stop = setTimeout(() => setLine(null), PATIENCE);
    return () => clearTimeout(stop);
  }, [line]);

  return (
    <>
      {/* The key makes each page its own room, so only a change of page moves the lights */}
      <ViewTransition key={path} enter="room" exit="room" default="none">{children}</ViewTransition>
      {line !== null && <div className="page-line" style={{ top: line }} aria-hidden="true" />}
    </>
  );
}
