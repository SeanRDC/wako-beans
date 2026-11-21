"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/scroll";

const FRAMES = 24;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The bag, turnable. A sharp still shows at rest; dragging sideways (or the arrow
 * keys) plays 24 rendered frames of a full turn, and scrolling the page turns it once.
 * If the frames cannot load, the still simply stays.
 */
export function Spin({ slug, name, scrollWith }: { slug: string; name: string; scrollWith?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [resting, setResting] = useState(true);
  const [drag, setDrag] = useState(false);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!el || !cv || !ctx) return;

    let alive = true;
    const frames: HTMLImageElement[] = [];
    let loaded = 0;
    for (let i = 0; i < FRAMES; i++) {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        loaded += 1;
        if (loaded === FRAMES && alive) setReady(true);
      };
      frames.push(img);
    }
    // the frames wait until the page itself has loaded, so they never compete with the still
    const fetchFrames = () => frames.forEach((img, i) => (img.src = `/images/spin/${slug}/${pad(i)}.webp`));
    const waitToFetch = setTimeout(fetchFrames, 1500);

    const state = { drag: 0, scroll: 0, shown: -1 };
    const turn = { v: 0 }; // in frames, eased toward drag + scroll
    const draw = () => {
      const index = ((Math.round(turn.v) % FRAMES) + FRAMES) % FRAMES;
      const atRest = index === 0 && Math.abs(turn.v - Math.round(turn.v)) < 0.02;
      setResting(atRest || loaded < FRAMES);
      if (index === state.shown || loaded < FRAMES) return;
      state.shown = index;
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(frames[index], 0, 0, cv.width, cv.height);
    };
    const to = gsap.quickTo(turn, "v", { duration: 0.7, ease: "power3.out", onUpdate: draw });
    const aim = () => to(state.drag + state.scroll);

    // drag sideways to turn; let go and it settles on the nearest frame
    let startX = 0;
    let startDrag = 0;
    let active = false;
    const down = (event: PointerEvent) => {
      active = true;
      startX = event.clientX;
      startDrag = state.drag;
      el.setPointerCapture(event.pointerId);
      setDrag(true);
    };
    const move = (event: PointerEvent) => {
      if (!active) return;
      state.drag = startDrag + ((event.clientX - startX) / el.clientWidth) * FRAMES * 0.9;
      aim();
    };
    const up = () => {
      if (!active) return;
      active = false;
      state.drag = Math.round(state.drag);
      aim();
      setDrag(false);
    };
    const keys = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      state.drag += event.key === "ArrowLeft" ? -2 : 2;
      aim();
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("keydown", keys);

    // one full turn over the length of the page beside it
    let trigger: ScrollTrigger | undefined;
    const target = scrollWith ? document.querySelector(scrollWith) : null;
    if (target && window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      trigger = ScrollTrigger.create({
        trigger: target,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          state.scroll = Math.round(self.progress * FRAMES);
          aim();
        },
      });
    }

    return () => {
      alive = false;
      clearTimeout(waitToFetch);
      trigger?.kill();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("keydown", keys);
    };
  }, [slug, scrollWith]);

  return (
    <div
      ref={root}
      className="spin"
      data-cursor="Drag"
      data-drag={drag}
      tabIndex={0}
      role="img"
      aria-label={`The ${name} bag. Drag sideways or use the left and right arrow keys to turn it.`}
    >
      <canvas ref={canvas} width={720} height={1080} style={{ opacity: resting ? 0 : 1 }} aria-hidden="true" />
      <img
        src={`/images/bags/${slug}.webp`}
        alt=""
        width={1000}
        height={1500}
        fetchPriority="high"
        style={{ opacity: resting ? 1 : 0 }}
        draggable={false}
      />
      {ready && <p className="spin-hint">Drag to turn the bag</p>}
    </div>
  );
}
