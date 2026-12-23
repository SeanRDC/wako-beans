"use client";

import { useEffect, useRef } from "react";
import { fieldAt } from "@/lib/field";
import { gsap, watchMotion } from "@/lib/scroll";
import "@/styles/cursor.css";

/*
 * The pointer is a roasted coffee bean, flat, in the ink of whatever colour field is under it.
 *
 * It trails the mouse a little, turns its long side to the way it moves and stretches with speed,
 * then settles back to rest at an angle. Over links and buttons it grows; a press squashes it.
 * Over things that do more than they look ("Drag" on the turning bag, "View" on pictures that lead
 * to a coffee) it gives way to a square with the word, in the field's own colours. Over text fields
 * the system's text cursor comes back. Mouse only: on touch screens, and without script, the
 * system pointer is untouched. With reduced motion the bean follows at once and does not turn.
 */
const LINKS = "a, button, [role='button'], label, summary, select, .chip";
const TEXT = "input:not([type='radio']):not([type='checkbox']):not([type='button']):not([type='submit']), textarea, [contenteditable='true']";
const REST = -28; // the angle the bean settles at

export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const bean = el.querySelector<HTMLElement>(".cursor-bean")!;
    const word = el.querySelector<HTMLElement>(".cursor-word")!;
    return watchMotion((still) => {
      document.documentElement.classList.add("has-bean");

      const toX = gsap.quickTo(el, "x", { duration: still ? 0.01 : 0.22, ease: "power3.out" });
      const toY = gsap.quickTo(el, "y", { duration: still ? 0.01 : 0.22, ease: "power3.out" });

      let x = -100, y = -100, lastX = 0, lastY = 0, lastT = 0;
      let angle = REST, stretch = 1, speed = 0, heading = REST;
      let state = "";
      let pressed = false;
      let frame = 0, sampled = false, settle = 0;

      const set = (next: string, label = "") => {
        if (label && word.textContent !== label) word.textContent = label;
        if (next === state) return;
        state = next;
        el.dataset.state = next;
      };

      // what the pointer is over, and the colours under it
      const look = (target: Element | null) => {
        if (!target) return;
        const tagged = target.closest<HTMLElement>("[data-cursor]");
        if (tagged) set("word", tagged.dataset.cursor);
        else if (target.closest(TEXT)) set("text");
        else if (target.closest(LINKS)) set("link");
        else set("bean");
      };
      const paint = () => {
        sampled = true;
        const c = fieldAt(x, y);
        if (!c) return;
        el.style.setProperty("--cursor-ink", c.ink);
        el.style.setProperty("--cursor-ground", c.ground);
      };

      // one frame loop: the turn and the stretch ease toward where the pointer is heading
      const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        if (!sampled) paint();
        if (still) return;
        const idle = now - lastT > 140;
        if (idle) speed *= 0.86;
        const target = idle && speed < 60 ? REST : heading;
        // the bean is symmetric end to end, so turn the short way round within half a circle
        let d = target - angle;
        d = ((((d + 90) % 180) + 180) % 180) - 90;
        angle += d * 0.18;
        stretch += (1 + Math.min(speed / 2600, 0.28) - stretch) * 0.2;
        const press = pressed ? 0.72 : 1;
        gsap.set(bean, { rotate: angle, scaleX: stretch * (pressed ? 1.18 : 1), scaleY: (1 / Math.sqrt(stretch)) * press });
      };

      const move = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        x = event.clientX;
        y = event.clientY;
        const dt = Math.max(1, event.timeStamp - lastT);
        const dx = x - lastX, dy = y - lastY;
        const v = Math.hypot(dx, dy) / dt * 1000;
        speed += (v - speed) * 0.3;
        if (Math.hypot(dx, dy) > 1.5) heading = (Math.atan2(dy, dx) * 180) / Math.PI;
        lastX = x; lastY = y; lastT = event.timeStamp;
        toX(x);
        toY(y);
        el.dataset.shown = "true";
        look(event.target as Element | null);
        sampled = false;
      };
      // the page can move under a still pointer: look again
      const scrolled = () => {
        sampled = false;
        look(document.elementFromPoint(x, y));
        // a colour field can change a moment after the scroll that caused it: look again once it settles
        clearTimeout(settle);
        settle = window.setTimeout(() => (sampled = false), 380);
      };
      const down = (event: PointerEvent) => {
        if (event.pointerType === "mouse") pressed = true;
        if (still) gsap.fromTo(bean, { scale: 0.8 }, { scale: 1, duration: 0.2 });
      };
      const up = () => (pressed = false);
      const leave = () => (el.dataset.shown = "false");

      frame = requestAnimationFrame(tick);
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("pointerdown", down, { passive: true });
      window.addEventListener("pointerup", up, { passive: true });
      window.addEventListener("scroll", scrolled, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
      return () => {
        cancelAnimationFrame(frame);
        clearTimeout(settle);
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerdown", down);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("scroll", scrolled);
        document.documentElement.removeEventListener("pointerleave", leave);
        document.documentElement.classList.remove("has-bean");
        gsap.set(bean, { clearProps: "transform" });
      };
    });
  }, []);

  return (
    <div ref={ref} className="cursor" data-state="bean" data-shown="false" aria-hidden="true">
      <div className="cursor-bean">
        <svg viewBox="0 0 28 19" width="28" height="19">
          <path className="cursor-body" d="M14 1.2c7.3 0 12.8 3.6 12.8 8.3S21.3 17.8 14 17.8 1.2 14.2 1.2 9.5 6.7 1.2 14 1.2Z" />
          <path className="cursor-crease" d="M3.4 10.4c2.6-2.7 5.1-3.1 7.6-1.7s5 2.5 7.4 1.1 4.3-2.3 6.2-1.6" />
        </svg>
      </div>
      <div className="cursor-word" />
    </div>
  );
}
