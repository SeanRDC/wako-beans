"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, reducedMotion } from "@/lib/scroll";
import "@/styles/notice.css";

const CLOSED = "wako-beans-notice"; // closed with the ×: it does not come back in this browser
const SHOWN = "wako-beans-notice-shown"; // shown in this visit already
const DELAY = 2600; // after the home page's loader has lifted
const STAY = 5; // seconds before it leaves by itself

/**
 * Says plainly that this is a portfolio project: a small card that rises once a visit,
 * bottom left (across the bottom on a phone), and leaves after five seconds or at the ×.
 * Hovering it or moving focus into it holds the countdown, so no one loses it mid-sentence.
 */
export function Notice() {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let skip = false;
    try {
      skip = localStorage.getItem(CLOSED) === "1" || sessionStorage.getItem(SHOWN) === "1";
    } catch {}
    if (skip) return;
    const t = setTimeout(() => {
      try {
        sessionStorage.setItem(SHOWN, "1");
      } catch {}
      setOpen(true);
    }, DELAY);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !open) return;
    const still = reducedMotion();
    const bar = el.querySelector<HTMLElement>(".notice-time");

    const leave = () => {
      if (still) return setOpen(false);
      gsap.to(el, { yPercent: 130, autoAlpha: 0, duration: 0.45, ease: "power2.in", onComplete: () => setOpen(false) });
    };
    // the card starts hidden in the stylesheet, so it never flashes before it rises
    if (still) gsap.set(el, { autoAlpha: 1 });
    else gsap.fromTo(el, { yPercent: 130, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.7, ease: "power3.out" });
    // the countdown is the bar running out; when it is empty the card leaves
    const timer = gsap.fromTo(bar, { scaleX: 1 }, { scaleX: 0, duration: STAY, ease: "none", delay: still ? 0 : 0.5, onComplete: leave });

    const hold = () => timer.pause();
    const go = () => {
      if (!el.matches(":hover") && !el.contains(document.activeElement)) timer.resume();
    };
    el.addEventListener("pointerenter", hold);
    el.addEventListener("pointerleave", go);
    el.addEventListener("focusin", hold);
    el.addEventListener("focusout", go);
    return () => {
      timer.kill();
      gsap.killTweensOf(el);
      el.removeEventListener("pointerenter", hold);
      el.removeEventListener("pointerleave", go);
      el.removeEventListener("focusin", hold);
      el.removeEventListener("focusout", go);
    };
  }, [open]);

  function close() {
    try {
      localStorage.setItem(CLOSED, "1");
    } catch {}
    const el = ref.current;
    if (!el || reducedMotion()) return setOpen(false);
    gsap.killTweensOf(el);
    gsap.to(el, { yPercent: 130, autoAlpha: 0, duration: 0.4, ease: "power2.in", onComplete: () => setOpen(false) });
  }

  if (!open) return null;
  return (
    <aside ref={ref} className="notice" aria-label="About this site" data-ink="#ffffff" data-ground="#1e1c1b">
      <p>
        <strong>A portfolio project</strong>
        by Sean Rhani Dela Cruz. The shop works, but nothing is charged and no coffee ships.
      </p>
      <button type="button" className="notice-close" onClick={close} aria-label="Close this note">
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" fill="none" />
        </svg>
      </button>
      <span className="notice-time" aria-hidden="true" />
    </aside>
  );
}
