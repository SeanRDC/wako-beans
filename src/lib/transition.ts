"use client";

import { gsap, reducedMotion } from "./scroll";

/** Page change: a sheet of colour rises over the page, the route swaps under it, and it leaves by the top. */

let busy = false;
let waiting = false;
let fallback: ReturnType<typeof setTimeout> | undefined;

const sheet = () => document.querySelector<HTMLElement>(".sheet");

export function leave(push: () => void, colour = "#1e1c1b") {
  const el = sheet();
  if (!el || reducedMotion()) {
    push();
    return;
  }
  if (busy) return;
  busy = true;
  el.style.setProperty("--sheet", colour);
  // The stylesheet parks the sheet below the screen with translateY(101%). GSAP reads that as a
  // pixel offset (y) and would add yPercent on top of it, so the sheet would rise only to just
  // below the screen and the new page would show at once. Clear y so yPercent alone places it.
  gsap.fromTo(
    el,
    { y: 0, yPercent: 101, autoAlpha: 1 },
    {
      yPercent: 0,
      duration: 0.6,
      ease: "power3.inOut",
      onComplete: () => {
        waiting = true;
        push();
        // if the route never changes (same page, a failed load), do not leave the sheet up
        fallback = setTimeout(arrive, 2500);
      },
    },
  );
}

export function arrive() {
  const el = sheet();
  if (!el || !waiting) return;
  waiting = false;
  clearTimeout(fallback);

  // Going from one page to another on the same colour (a coffee's page from its own band):
  // the sheet fades instead of leaving, so the field seems to stay and only what is on it changes.
  const field = document.querySelector<HTMLElement>("main [data-field]");
  const same = field && getComputedStyle(field).backgroundColor === getComputedStyle(el).backgroundColor;
  if (same) {
    gsap.to(el, {
      autoAlpha: 0,
      duration: 0.35,
      ease: "power1.out",
      delay: 0.1,
      onComplete: () => {
        gsap.set(el, { yPercent: 101, autoAlpha: 1 });
        busy = false;
      },
    });
    return;
  }

  gsap.to(el, {
    yPercent: -101,
    duration: 0.7,
    ease: "power3.inOut",
    delay: 0.12,
    onComplete: () => {
      gsap.set(el, { yPercent: 101 });
      busy = false;
    },
  });
}
