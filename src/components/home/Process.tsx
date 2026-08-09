"use client";

import { useEffect, useRef } from "react";
import film from "@/content/film.json";
import { steps } from "@/content/home";
import { gsap, reducedMotion, ScrollTrigger } from "@/lib/scroll";
import "@/styles/home/process.css";

/*
 * Grow, pick, dry, roast: one film from tree to roaster, pinned full screen and played by the scroll.
 *
 * Each verb has a screen of its own laid over the film and holds the centre while its screen
 * passes, as before. The film is scrubbed so that its chapter for a verb plays while that verb's
 * screen is in the middle. Scroll, in screen heights from the moment the section's top reaches
 * the middle of the window, is the number of verb screens that have crossed the middle, so it
 * maps to film time piecewise:
 *
 *   0 → Grow starts   1 → Pick   2 → Dry   3 → Roast   4 → the last frame
 *
 * After the four screens a tail of 1.5 screens keeps the last frame pinned while the brewer
 * section, pulled up over it, rises like a sheet; the frame darkens and sinks back as it goes.
 */
const KNOTS = [0, 1, 2, 3, 4];
const TIMES = [0, ...film.chapters.slice(1).map((c) => c.start), film.duration - 0.05];

function timeAt(screens: number) {
  if (screens <= KNOTS[0]) return TIMES[0];
  for (let i = 1; i < KNOTS.length; i++) {
    if (screens <= KNOTS[i]) {
      const k = (screens - KNOTS[i - 1]) / (KNOTS[i] - KNOTS[i - 1]);
      return TIMES[i - 1] + k * (TIMES[i] - TIMES[i - 1]);
    }
  }
  return TIMES[TIMES.length - 1];
}

export function Process() {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = root.current;
    const v = video.current;
    if (!el || !v) return;

    // fetch the film only as the section comes near, and a lighter copy on narrow screens
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        v.preload = "auto";
        v.src = window.matchMedia("(max-width: 760px)").matches ? film.small : film.src;
        v.load();
      },
      { rootMargin: "200% 0px" },
    );
    near.observe(el);

    let target = 0;
    let frame = 0;
    // seek toward the scroll's time, never queueing a second seek while one is running
    const follow = () => {
      frame = requestAnimationFrame(follow);
      if (v.readyState < 1 || v.seeking) return;
      if (Math.abs(v.currentTime - target) > 1 / 48) v.currentTime = target;
    };

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top center",
      end: () => `+=${window.innerHeight * 4}`,
      onUpdate: (self) => {
        const screens = self.progress * 4;
        // with reduced motion the film does not run: it cuts to the middle of each chapter
        if (reducedMotion()) {
          const i = Math.max(0, Math.min(3, Math.floor(screens)));
          const c = film.chapters[i];
          target = (c.start + c.end) / 2;
        } else {
          target = timeAt(screens);
        }
      },
    });
    frame = requestAnimationFrame(follow);

    // the brewer rises over the last frame: the frame darkens and sinks back
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const next = el.nextElementSibling;
      if (!next) return;
      gsap.fromTo(
        el.querySelector(".process-film"),
        { scale: 1 },
        { scale: 0.92, ease: "none", scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true } },
      );
      gsap.fromTo(
        el.querySelector(".process-dusk"),
        { opacity: 0 },
        { opacity: 1, ease: "none", scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true } },
      );
    });

    return () => {
      near.disconnect();
      cancelAnimationFrame(frame);
      trigger.kill();
      mm.revert();
    };
  }, []);

  return (
    <section ref={root} id="process" className="process" aria-label="From the tree to the bag: grow, pick, dry, roast">
      <div className="process-stage" aria-hidden="true">
        <div className="process-film">
          <video ref={video} poster={film.poster} muted playsInline preload="none" disablePictureInPicture />
        </div>
        <div className="process-dusk" />
      </div>

      <div className="process-steps">
        {steps.map((step) => (
          <article className="step" key={step.verb} data-field data-bar="clear" data-bar-ink="#ffffff">
            <div className="step-track">
              <h2 className="step-verb display">{step.verb}</h2>
            </div>
            <p className="step-text">
              {step.text}
              <span className="sr"> On screen: {step.alt}.</span>
            </p>
          </article>
        ))}
        <div className="process-tail" />
      </div>
    </section>
  );
}
