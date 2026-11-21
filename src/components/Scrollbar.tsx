"use client";

import { useEffect, useRef } from "react";
import { fieldAt } from "@/lib/field";
import { scrollToY } from "@/lib/scroll";
import "@/styles/scrollbar.css";

/*
 * A thin scrollbar on the right edge, in the ink of the field beside it. It widens while the page
 * moves or the pointer is near, and settles back to a faint line when left alone. It can be dragged,
 * or clicked to jump. Mouse screens only; elsewhere, and without script, the system scrollbar stays.
 */
const PAD = 8; // the thumb keeps this far from the top and bottom of the window
const MIN = 48;

export function Scrollbar() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const thumb = el.querySelector<HTMLElement>(".scrollbar-thumb")!;
    const root = document.documentElement;
    root.classList.add("has-scrollbar");

    let frame = 0, idle = 0, settle = 0;
    let size = MIN, track = 0, range = 1;
    let drag: number | null = null; // where on the thumb it was caught

    const measure = () => {
      const view = window.innerHeight;
      const page = root.scrollHeight;
      range = Math.max(1, page - view);
      track = view - PAD * 2;
      size = Math.max(MIN, Math.round((view / page) * track));
      thumb.style.height = `${size}px`;
      el.hidden = page <= view + 1;
    };
    const place = () => {
      frame = 0;
      const top = PAD + (window.scrollY / range) * (track - size);
      thumb.style.transform = `translateY(${top}px)`;
      const c = fieldAt(window.innerWidth - 10, top + size / 2);
      if (c) el.style.setProperty("--scrollbar-ink", c.ink);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(place);
    };
    // awake while the page moves, then back to a faint line
    const wake = () => {
      el.dataset.awake = "true";
      clearTimeout(idle);
      idle = window.setTimeout(() => {
        if (drag === null) el.dataset.awake = "false";
      }, 1100);
    };
    const scrolled = () => {
      queue();
      wake();
      // a colour field can change a moment after the scroll that caused it: look again once it settles
      clearTimeout(settle);
      settle = window.setTimeout(queue, 380);
    };

    const toScroll = (pointerY: number, grab: number) => {
      const top = Math.min(Math.max(pointerY - grab, PAD), PAD + track - size);
      scrollToY(((top - PAD) / Math.max(1, track - size)) * range);
    };
    const down = (event: PointerEvent) => {
      if (event.button !== 0) return;
      event.preventDefault();
      const box = thumb.getBoundingClientRect();
      // caught on the thumb: keep its place under the pointer; on the track: jump the thumb's middle there
      drag = event.clientY >= box.top && event.clientY <= box.bottom ? event.clientY - box.top : size / 2;
      el.setPointerCapture(event.pointerId);
      el.dataset.dragging = "true";
      toScroll(event.clientY, drag);
      wake();
    };
    const move = (event: PointerEvent) => {
      if (drag === null) return;
      toScroll(event.clientY, drag);
      wake();
    };
    const up = (event: PointerEvent) => {
      if (drag === null) return;
      drag = null;
      el.releasePointerCapture(event.pointerId);
      el.dataset.dragging = "false";
      wake();
    };

    measure();
    place();
    const resized = new ResizeObserver(() => {
      measure();
      queue();
    });
    resized.observe(document.body);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", scrolled, { passive: true });
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerenter", wake);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(idle);
      clearTimeout(settle);
      resized.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", scrolled);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerenter", wake);
      root.classList.remove("has-scrollbar");
    };
  }, []);

  return (
    <div ref={ref} className="scrollbar" data-awake="false" aria-hidden="true">
      <div className="scrollbar-thumb" />
    </div>
  );
}
