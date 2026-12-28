"use client";

import { useEffect } from "react";

declare global {
  interface Window { v6Ready?: (() => void) | null }
}

/** Says that the page now answers, so taps made before that can count. Goes last in the page. See lib/early-taps.ts. */
export function EarlyTaps() {
  useEffect(() => {
    const timer = setTimeout(() => window.v6Ready?.(), 0);
    return () => clearTimeout(timer);
  }, []);
  return null;
}
