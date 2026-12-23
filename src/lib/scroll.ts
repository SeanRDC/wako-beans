"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
let held = false;

export const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Run a setup now, and again whenever the visitor turns reduced motion on or off with the page open.
 * The setup returns its own cleanup. Returns the stop function.
 */
export function watchMotion(setup: (still: boolean) => (() => void) | undefined) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  let stop = setup(query.matches);
  const change = () => {
    stop?.();
    stop = setup(query.matches);
  };
  query.addEventListener("change", change);
  return () => {
    query.removeEventListener("change", change);
    stop?.();
  };
}

/** Smooth scrolling while motion is welcome. Returns the stop function. */
export const startScroll = () => watchMotion((still) => (still ? undefined : smoothScroll()));

/** Start smooth scrolling and keep ScrollTrigger on the same clock. Returns the stop function. */
function smoothScroll() {
  const instance = new Lenis({ lerp: 0.11, wheelMultiplier: 1, touchMultiplier: 1.2 });
  lenis = instance;
  if (held) instance.stop(); // the bag may already be open
  instance.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => instance.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    instance.destroy();
    lenis = null;
  };
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo(0, 0);
}

export function scrollToTarget(target: string | HTMLElement, offset = 0) {
  if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
  else (typeof target === "string" ? document.querySelector(target) : target)?.scrollIntoView();
}

/** Jump to a scroll position at once (the scrollbar's drag). */
export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo(0, y);
}

/** Hold the page still while a layer such as the bag drawer is open. */
export function lockScroll(locked: boolean) {
  held = locked;
  if (locked) lenis?.stop();
  else lenis?.start();
  document.documentElement.style.overflow = locked ? "hidden" : "";
}

export { gsap, ScrollTrigger };
