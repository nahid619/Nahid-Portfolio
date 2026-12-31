"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Icon from "./Icons";

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;
let lastPath = null; // the page before this one
let wentBack = false; // Back and Forward return to the old place, so they are left alone

if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => { wentBack = true; });
  document.addEventListener("click", () => { wentBack = false; }, true);
}

/**
 * A page that was just opened stays at its top until the visitor scrolls on purpose.
 * The wheel or the touchpad often still rolls for a moment after the click, and that belonged to the page before.
 */
function holdTop() {
  const start = performance.now();
  let lastWheel = start, held = true, frame = 0;
  const top = () => { if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: "instant" }); };
  const wheel = event => {
    const now = performance.now();
    if (now - lastWheel > 160 || now - start > 1500) return free(); // a pause: this is a new movement
    lastWheel = now;
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  function free() {
    held = false;
    cancelAnimationFrame(frame);
    window.removeEventListener("wheel", wheel, true);
    ["keydown", "pointerdown", "touchstart"].forEach(name => window.removeEventListener(name, free, true));
  }
  function step() {
    if (!held) return;
    top();
    const now = performance.now();
    if (now - start > 400 && now - lastWheel > 160) free();
    else frame = requestAnimationFrame(step);
  }
  window.addEventListener("wheel", wheel, { capture: true, passive: false });
  ["keydown", "pointerdown", "touchstart"].forEach(name => window.addEventListener(name, free, { capture: true, passive: true }));
  step();
  return free;
}

/** The wheel glides instead of jumping. Phones and tablets already do that well by themselves. */
export default function Smooth() {
  const path = usePathname();

  useBeforePaint(() => {
    const opened = lastPath !== null && lastPath !== path && !wentBack && !window.location.hash;
    lastPath = path;
    wentBack = false;
    if (opened) return holdTop();
  }, [path]);

  // Ends before the next page is shown, so an unfinished glide cannot move that page
  useBeforePaint(() => {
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
  }, [path]);
  return <ToTop />;
}

function ToTop() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const look = () => setShown(window.scrollY > 500);
    look();
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, []);
  function up() {
    if (window.glide) window.glide(0, { duration: 1.2 });
    else window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  return <button type="button" className={shown ? "to-top shown" : "to-top"} onClick={up} aria-label="Back to the top" title="Back to the top"><Icon name="up" size={22} /></button>;
}
