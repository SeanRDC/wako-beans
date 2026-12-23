"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { species } from "@/content/home";
import { gsap, ScrollTrigger } from "@/lib/scroll";
import "@/styles/home/species.css";

/*
 * Four species, as a specimen plate.
 *
 * One bean of each species, modelled and rendered in Blender, turning about its long axis. Every
 * frame of all four was rendered by the same camera at the same distance, FRAME_MM wide, so the
 * beans keep their true sizes against one another and the ruler under them reads in millimetres.
 *
 * On a wide screen the plate pins. Each species has one screen of scroll, in which its bean turns
 * once; at the change the bean scales to the next one's size as it hands over, the ground wipes
 * up in the next colour, the name slides in and the figures count to their new values.
 * On a phone the four plates stack and each bean turns as it crosses the screen. With reduced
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
    if (!el) return;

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

    // every part asks for motion in its query, so the section follows the setting while the page is open
    const mm = gsap.matchMedia();
    const motion = "(prefers-reduced-motion: no-preference)";

    mm.add(motion, () => {
      near.observe(el);
      if (loaded) plates.forEach((_, i) => draw(i, 0));
      return () => {
        near.unobserve(el);
        // back to the still picture of each bean
        plates.forEach((p) => p.classList.remove("has-frames"));
        drawn.fill(-1);
      };
    });

    // wide screens: the plate pins and plays the four species in turn
    mm.add(`${motion} and (min-width: 900px) and (min-height: 620px)`, () => {
      el.classList.add("is-pinned");
      const stage = el.querySelector<HTMLElement>(".species-stage")!;
      const grounds = Array.from(el.querySelectorAll<HTMLElement>(".species-ground"));
      const rows = Array.from(el.querySelectorAll<HTMLElement>(".species-index li"));
      const beans = plates.map((p) => p.querySelector<HTMLElement>(".plate-bean")!);
      let active = -1;

      const show = (next: number, instant = false) => {
        if (next === active) return;
        const prev = active;
        active = next;
        const d = instant ? 0 : 0.7;
        stage.style.setProperty("--ink", species[next].ink);
        rows.forEach((r, i) => r.toggleAttribute("data-on", i === next));
        // each ground covers the ones before it: rising when we go down, falling when we go back
        grounds.forEach((g, i) => {
          gsap.to(g, { clipPath: i <= next ? "inset(0% 0 0 0)" : "inset(100% 0 0 0)", duration: d, ease: "power3.inOut" });
          // a ground clipped away still answers to hit-testing: take it out, so the bar and the
          // pointer read their colours from the ground that shows
          g.toggleAttribute("data-off", i > next);
        });
        plates.forEach((p, i) => {
          p.toggleAttribute("data-on", i === next);
          gsap.to(p.querySelectorAll(".plate-name span"), { yPercent: i === next ? 0 : i < next ? -105 : 105, duration: d, ease: "power3.out" });
          gsap.to(p.querySelectorAll(".plate-fade"), { autoAlpha: i === next ? 1 : 0, y: i === next ? 0 : 16, duration: d * 0.8, ease: "power2.out", delay: i === next ? d * 0.25 : 0, stagger: 0.06 });
        });
        // the bean hands over at true scale: the old one grows or shrinks to the new one's size as it goes
        if (prev >= 0) {
          const ratio = species[next].length / species[prev].length;
          gsap.fromTo(beans[prev], { scale: 1, autoAlpha: 1 }, { scale: ratio, autoAlpha: 0, duration: d, ease: "power3.inOut" });
          gsap.fromTo(beans[next], { scale: 1 / ratio, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: d, ease: "power3.inOut" });
        } else {
          beans.forEach((b, i) => gsap.set(b, { autoAlpha: i === next ? 1 : 0, scale: 1 }));
        }
        // the figures count to their new values
        plates[next].querySelectorAll<HTMLElement>("[data-count]").forEach((n) => {
          const to = Number(n.dataset.count);
          const digits = Number(n.dataset.digits ?? 0);
          const box = { v: prev >= 0 ? Number(plates[prev].querySelector<HTMLElement>(`[data-count-key="${n.dataset.countKey}"]`)?.dataset.count ?? to) : to };
          gsap.to(box, { v: to, duration: d * 1.2, ease: "power2.out", onUpdate: () => (n.textContent = box.v.toLocaleString("en-PH", { minimumFractionDigits: digits, maximumFractionDigits: digits })) });
        });
      };

      show(0, true);
      const trigger = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const x = Math.min(self.progress * species.length, species.length - 0.0001);
          const i = Math.floor(x);
          show(i);
          draw(i, Math.floor((x - i) * FRAMES) % FRAMES);
        },
      });

      return () => {
        trigger.kill();
        el.classList.remove("is-pinned");
        // clear only what the animation set: the grounds keep their colours from the markup
        gsap.set(grounds, { clearProps: "clipPath" });
        grounds.forEach((g) => g.removeAttribute("data-off"));
        gsap.set([...beans, ...el.querySelectorAll(".plate-name span, .plate-fade")], { clearProps: "transform,opacity,visibility" });
        rows.forEach((r) => r.removeAttribute("data-on"));
        plates.forEach((p) => p.removeAttribute("data-on"));
        stage.style.removeProperty("--ink");
      };
    });

    // narrow screens: four plates in a column, each bean turning as it crosses the screen
    mm.add(`${motion} and (max-width: 899px), ${motion} and (max-height: 619px)`, () => {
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
        {species.map((s, i) => (
          <div key={s.kind} className="species-ground" data-field style={{ background: s.tile, zIndex: i, "--ground": s.tile, "--ink": s.ink } as CSSProperties} aria-hidden="true" />
        ))}

        <div className="species-head">
          <h2 id="species-title" className="species-title display">
            Four species
          </h2>
          <p className="species-intro">Nearly all the world&apos;s coffee comes from two species. The Philippines grows all four, and we roast them all. Here they are at their true sizes, highest-grown first.</p>
          <ol className="species-index" aria-hidden="true">
            {species.map((s) => (
              <li key={s.kind}>
                {s.name}
              </li>
            ))}
          </ol>
        </div>

        <div className="plates">
          {species.map((s) => (
            <article key={s.kind} className="plate" data-field style={{ "--plate-ground": s.tile, "--plate-ink": s.ink } as CSSProperties} aria-labelledby={`plate-${s.kind}`}>
              <div className="plate-specimen">
                <div className="plate-bean">
                  <img src={frameSrc(s.kind, 0)} alt={`A single roasted ${s.name.toLowerCase()} bean, at its true size against the others`} width={1200} height={800} loading="lazy" />
                  <canvas width={1200} height={800} aria-hidden="true" />
                </div>
                <div className="plate-ruler plate-fade" aria-hidden="true">
                  <div className="plate-ticks" />
                  <div className="plate-span" style={{ width: `${(s.length / FRAME_MM) * 100}%` }} />
                </div>
                <p className="plate-length plate-fade">
                  <span className="num" data-count={s.length} data-count-key="length" data-digits="1">
                    {s.length.toFixed(1)}
                  </span>{" "}
                  mm long
                </p>
              </div>

              <h3 id={`plate-${s.kind}`} className="plate-name display">
                <span>{s.name}</span>
              </h3>

              <div className="plate-facts">
                <p className="plate-where plate-fade">{s.where}</p>
                <p className="plate-text plate-fade">{s.text}</p>
                <dl className="plate-stats plate-fade">
                  <div>
                    <dt>Caffeine</dt>
                    <dd>
                      <span className="num" data-count={s.caffeine} data-count-key="caffeine" data-digits="1">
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
                      <span className="num" data-count={s.grown[0]} data-count-key="low">
                        {s.grown[0].toLocaleString("en-PH")}
                      </span>{" "}
                      to{" "}
                      <span className="num" data-count={s.grown[1]} data-count-key="high">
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
