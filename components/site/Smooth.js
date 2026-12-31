"use client";

import { useEffect } from "react";

/** The wheel glides instead of jumping. Phones and tablets already do that well by themselves. */
export default function Smooth() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let lenis, gone = false;
    import("lenis").then(({ default: Lenis }) => {
      if (gone) return;
      lenis = new Lenis({ autoRaf: true, lerp: 0.11 });
      window.glide = (target, options) => lenis.scrollTo(target, options);
    }).catch(() => {}); // without it the page scrolls the normal way
    return () => {
      gone = true;
      delete window.glide;
      lenis?.destroy();
    };
  }, []);
  return null;
}
