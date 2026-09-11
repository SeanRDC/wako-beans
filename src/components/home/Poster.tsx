"use client";

import { useEffect, useRef } from "react";
import { AddToBag } from "@/components/cart/AddToBag";
import { TLink } from "@/components/TLink";
import { coffees, fieldStyle } from "@/content/coffees";
import { formatNumber, formatPeso } from "@/lib/format";
import { gsap } from "@/lib/scroll";
import "@/styles/home/poster.css";

const TITLE = ["Wako", "Beans"];

/** The loader plays once for each visit, not every time the home page is opened again. */
let seen = false;

function Title({ first }: { first: boolean }) {
  const letters = TITLE.map((word, w) => (
    <span className="word" key={word}>
      {word.split("").map((ch, i) => (
        <span className="ch" key={i} style={{ "--i": w * 4 + i } as React.CSSProperties}>
          {ch}
        </span>
      ))}
    </span>
  ));
  // One real heading; the copies on the other sheets only exist to change its colour at the wipe.
  return first ? (
    <h1 className="panel-title display" aria-label="Wako Beans">
      {letters}
    </h1>
  ) : (
    <p className="panel-title display" aria-hidden="true">
      {letters}
    </p>
  );
}

/**
 * The pinned poster. The title holds its place while five sheets of colour rise
 * over one another, highest farm first, and the altitude counts down with the scroll.
 */
export function Poster() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const panels = gsap.utils.toArray<HTMLElement>(".panel", el);
      const bags = panels.map((p) => p.querySelector<HTMLElement>(".panel-bag"));
      const readouts = gsap.utils.toArray<HTMLElement>(".panel-alt-n", el);
      const height = { v: coffees[0].altitude };
      const write = () => {
        const text = formatNumber(height.v);
        for (const node of readouts) node.textContent = text;
      };

      // arrival: letters rise, the bag settles, the corners follow
      const intro = gsap.timeline({ paused: true, defaults: { ease: "power4.out" } });
      intro
        .fromTo(".panel:first-child .ch", { y: 0, yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.045 }, 0.15)
        .fromTo(bags[0], { yPercent: 22, rotate: 6 }, { yPercent: 0, rotate: 0, duration: 1.4 }, 0.25)
        .fromTo(".panel:first-child [data-in]", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.09 }, 0.75);

      // First visit: a sheet counts up to the top of the mountain while the first bag and the
      // fonts arrive, then lifts, and the arrival plays on a page that is ready for it.
      const loader = el.querySelector<HTMLElement>(".loader");
      const count = el.querySelector<HTMLElement>(".loader-n");
      let cancelled = false;
      if (loader && count && !seen) {
        seen = true;
        const first = bags[0] as HTMLImageElement | null;
        const ready = Promise.all([
          first?.decode ? first.decode().catch(() => {}) : Promise.resolve(),
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 900)),
        ]);
        const patience = new Promise((resolve) => setTimeout(resolve, 4000));
        const climb = { v: 0 };
        const up = gsap.to(climb, {
          v: coffees[0].altitude,
          duration: 1.6,
          ease: "power2.out",
          onUpdate: () => {
            count.textContent = formatNumber(climb.v);
          },
        });
        Promise.race([ready, patience]).then(() => {
          if (cancelled) return;
          up.progress(1);
          gsap.to(loader, {
            clipPath: "inset(0% 0% 100% 0%)",
            duration: 0.9,
            ease: "power3.inOut",
            delay: 0.15,
            onComplete: () => gsap.set(loader, { display: "none" }),
          });
          intro.play(0).delay(0.5);
        });
      } else {
        if (loader) gsap.set(loader, { display: "none" });
        intro.play(0);
      }

      const story = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true },
      });
      // One screen of scroll for each coffee: a sheet rises during the middle 70% of its
      // screen and rests at either end, so every full screen shows one coffee, settled.
      // A sheet exists only while it is on show: it appears as its wipe starts, and the
      // one beneath is taken out as soon as it is fully covered.
      panels.forEach((panel, i) => {
        if (i === 0) return;
        const at = i - 1 + 0.15;
        story
          .set(panel, { visibility: "visible" }, at)
          .fromTo(panel, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power2.inOut" }, at)
          .fromTo(bags[i], { yPercent: 24, rotate: 7 }, { yPercent: 0, rotate: 0, duration: 0.7, ease: "power2.out" }, at)
          .to(bags[i - 1], { yPercent: -12, scale: 0.9, rotate: -4, duration: 0.7, ease: "power1.in" }, at)
          .to(height, { v: coffees[i].altitude, duration: 0.7, ease: "power2.inOut", onUpdate: write }, at)
          .set(panels[i - 1], { visibility: "hidden" }, at + 0.7);
      });
      story.to({}, { duration: 0.15 });

      // the bag leans a little toward the pointer
      const wraps = gsap.utils.toArray<HTMLElement>(".panel-bagw", el);
      const toX = wraps.map((w) => gsap.quickTo(w, "x", { duration: 0.9, ease: "power3.out" }));
      const toR = wraps.map((w) => gsap.quickTo(w, "rotation", { duration: 0.9, ease: "power3.out" }));
      const move = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        const k = event.clientX / window.innerWidth - 0.5;
        toX.forEach((fn) => fn(k * 36));
        toR.forEach((fn) => fn(k * 3));
      };
      el.addEventListener("pointermove", move);
      return () => {
        cancelled = true;
        el.removeEventListener("pointermove", move);
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="poster" aria-label="The five coffees, from the highest farm to the lowest">
      <div className="loader" aria-hidden="true">
        <p className="loader-n display num">0</p>
        <p>metres above sea level</p>
      </div>
      <div className="poster-stage">
        {coffees.map((coffee, i) => (
          <article className="panel" key={coffee.slug} style={fieldStyle(coffee)} data-field data-bar="clear">
            <Title first={i === 0} />

            <div className="panel-bagw">
              <picture>
                <source media="(max-width: 860px)" srcSet={`/images/bags/${coffee.slug}-phone.webp`} width={800} height={1200} />
                <img
                className="panel-bag"
                src={`/images/bags/${coffee.slug}.webp`}
                alt={`A 250 g bag of ${coffee.name}, ${coffee.species.toLowerCase()} coffee from ${coffee.place}`}
                width={1000}
                height={1500}
                fetchPriority={i === 0 ? "high" : "low"}
                decoding={i === 0 ? "sync" : "async"}
              />
              </picture>
            </div>

            <div className="panel-alt" data-in>
              <p className="panel-alt-n display num">{formatNumber(coffee.altitude)}</p>
              <p>metres above sea level</p>
            </div>

            <div className="panel-facts" data-in>
              <h2 className="panel-name display">{coffee.name}</h2>
              <p>
                {coffee.species} from {coffee.place}
              </p>
              <p>
                {coffee.process}, {coffee.roast.toLowerCase()} roast
              </p>
              <p>{coffee.notes.join(", ")}</p>
            </div>

            <p className="panel-say" data-in>
              Five coffees from five heights of the Philippines, roasted every Tuesday. Scroll down the mountain.
            </p>

            <div className="panel-buy" data-in>
              <TLink href={`/coffee/${coffee.slug}`} className="link" sheet={coffee.colors.ground}>
                About {coffee.name}
              </TLink>
              <AddToBag slugs={[coffee.slug]} label={`Add ${coffee.name} · ${formatPeso(coffee.price)}`} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
