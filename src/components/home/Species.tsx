"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { species } from "@/content/home";
import { gsap, reducedMotion, ScrollTrigger } from "@/lib/scroll";
import "@/styles/home/species.css";

/*
 * Four species, as a specimen plate.
 *
 * One bean of each species, modelled and rendered in Blender, turning about its long axis. Every
 * frame of all four was rendered by the same camera at the same distance, FRAME_MM wide, so the
 * beans keep their true sizes against one another and the ruler under them reads in millimetres.
 *
 * The four plates stack, and on a phone each bean turns as it crosses the screen. With reduced
 * motion, or without script, the plates stack and each shows its first frame.
 */
const FRAMES = 24;
const FRAME_MM = 21;
const MAX_CAFFEINE = 2.5;
const frameSrc = (kind: string, f: number) => `/images/specimen/${kind}/${String(f).padStart(2, "0")}.webp`;

export function Species() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || reducedMotion()) return;

    const plates = Array.from(el.querySelectorAll<HTMLElement>(".plate"));
    const canvases = plates.map((p) => p.querySelector("canvas")!);
    const images: HTMLImageElement[][] = species.map(() => []);
    const drawn = species.map(() => -1);

    function draw(i: number, f: number) {
      const img = images[i][f];
      if (!img?.complete || !img.naturalWidth || drawn[i] === f) return;
      const c = canvases[i];
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      drawn[i] = f;
      plates[i].classList.add("has-frames");
    }

    // fetch the frames only when the plate is near
    let loaded = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || loaded) return;
        loaded = true;
        species.forEach((s, i) => {
          for (let f = 0; f < FRAMES; f++) {
            const img = new Image();
            img.decoding = "async";
            img.src = frameSrc(s.kind, f);
            if (f === 0) img.onload = () => draw(i, 0);
            images[i][f] = img;
          }
        });
      },
      { rootMargin: "150% 0px" },
    );
    near.observe(el);

    const mm = gsap.matchMedia();

    // narrow screens: four plates in a column, each bean turning as it crosses the screen
    mm.add("(max-width: 899px), (max-height: 619px)", () => {
      const triggers = plates.map((p, i) =>
        ScrollTrigger.create({
          trigger: p,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => draw(i, Math.floor(self.progress * (FRAMES - 0.001))),
        }),
      );
      return () => triggers.forEach((t) => t.kill());
    });

    return () => {
      near.disconnect();
      mm.revert();
    };
  }, []);

  return (
    <section ref={root} id="species" className="species" data-field aria-labelledby="species-title">
      <div className="species-stage">
        <div className="species-head">
          <h2 id="species-title" className="species-title display">
            Four species
          </h2>
          <p className="species-intro">Nearly all the world&apos;s coffee comes from two species. The Philippines grows all four, and we roast them all. Here they are at their true sizes, highest-grown first.</p>
        </div>

        <div className="plates">
          {species.map((s) => (
            <article key={s.kind} className="plate" data-field style={{ "--plate-ground": s.tile, "--plate-ink": s.ink } as CSSProperties} aria-labelledby={`plate-${s.kind}`}>
              <div className="plate-specimen">
                <div className="plate-bean">
                  <img src={frameSrc(s.kind, 0)} alt={`A single roasted ${s.name.toLowerCase()} bean, at its true size against the others`} width={1200} height={800} loading="lazy" />
                  <canvas width={1200} height={800} aria-hidden="true" />
                </div>
                <div className="plate-ruler" aria-hidden="true">
                  <div className="plate-ticks" />
                  <div className="plate-span" style={{ width: `${(s.length / FRAME_MM) * 100}%` }} />
                </div>
                <p className="plate-length">
                  <span className="num">
                    {s.length.toFixed(1)}
                  </span>{" "}
                  mm long
                </p>
              </div>

              <h3 id={`plate-${s.kind}`} className="plate-name display">
                <span>{s.name}</span>
              </h3>

              <div className="plate-facts">
                <p className="plate-where">{s.where}</p>
                <p className="plate-text">{s.text}</p>
                <dl className="plate-stats">
                  <div>
                    <dt>Caffeine</dt>
                    <dd>
                      <span className="num">
                        {s.caffeine.toFixed(1)}
                      </span>
                      % of the bean
                      <span className="plate-bar" aria-hidden="true">
                        <span style={{ width: `${(s.caffeine / MAX_CAFFEINE) * 100}%` }} />
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt>Grown</dt>
                    <dd>
                      <span className="num">
                        {s.grown[0].toLocaleString("en-PH")}
                      </span>{" "}
                      to{" "}
                      <span className="num">
                        {s.grown[1].toLocaleString("en-PH")}
                      </span>{" "}
                      m up
                    </dd>
                  </div>
                  <div>
                    <dt>Of the world&apos;s coffee</dt>
                    <dd>{s.share}</dd>
                  </div>
                </dl>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
