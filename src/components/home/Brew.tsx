"use client";

import { useEffect, useRef, useState } from "react";
import { TLink } from "@/components/TLink";
import { brews } from "@/content/brew";
import { coffeeBySlug, coffees } from "@/content/coffees";
import "@/styles/home/brew.css";

/**
 * Pick a brewer: the row opens with its recipe, the bag beside it changes to the
 * coffee we would brew that way, and the cups stepper works out the dose.
 *
 * `active` is the highlighted row and the bag beside the list; `open` is the row whose recipe
 * is showing. With a mouse they move together. On a phone the row nearest the middle of the
 * screen becomes active as you scroll, which changes only the bag and the highlight, so nothing
 * on the page moves under the thumb; a recipe opens when its row is tapped.
 */
export function Brew() {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(0);
  const [cups, setCups] = useState(2);
  const list = useRef<HTMLUListElement>(null);
  const hovering = useRef(false);

  const choose = (i: number) => {
    setActive(i);
    setOpen(i);
  };

  // On a phone there is no hover: the row nearest the middle of the screen is the active one.
  useEffect(() => {
    const el = list.current;
    if (!el || window.matchMedia("(hover: hover)").matches) return;
    const rows = Array.from(el.querySelectorAll<HTMLElement>(".brew-row"));
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hovering.current) setActive(rows.indexOf(entry.target as HTMLElement));
        }
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    rows.forEach((row) => seen.observe(row));
    return () => seen.disconnect();
  }, []);

  const brew = brews[active];
  const recipe = brews[open];
  const water = recipe.cup * cups;
  const dose = Math.round((water / recipe.ratio) * 10) / 10;

  return (
    <section id="brew" className="brew field" data-field aria-labelledby="brew-title">
      <div className="brew-side">
        <div className="brew-frame">
          {coffees.map((coffee) => {
            const on = coffee.slug === brew.coffee;
            return (
              <div className="brew-tile" key={coffee.slug} data-on={on} style={{ background: coffee.colors.ground }} aria-hidden={!on}>
                <img src={`/images/bags/${coffee.slug}.webp`} alt={on ? `The ${coffee.name} bag` : ""} width={1000} height={1500} loading="lazy" />
              </div>
            );
          })}
        </div>
      </div>

      <div className="brew-main">
        <h2 id="brew-title" className="head lines" data-lines>
          <span className="l">
            <span>Pick your brewer</span>
          </span>
        </h2>
        <ul ref={list} className="brew-list">
          {brews.map((b, i) => {
            const on = i === open;
            const coffee = coffeeBySlug(b.coffee);
            return (
              <li className="brew-row" key={b.id} data-on={on} data-active={i === active} data-reveal style={{ "--i": i } as React.CSSProperties}>
                <button
                  type="button"
                  className="brew-name"
                  aria-expanded={on}
                  aria-controls={`brew-${b.id}`}
                  onMouseEnter={() => choose(i)}
                  onFocus={() => choose(i)}
                  onClick={() => choose(i)}
                >
                  <span>{b.name}</span>
                  <span className="brew-meta num">
                    1 to {b.ratio}, {b.time}
                  </span>
                </button>
                <div className="brew-more" id={`brew-${b.id}`} inert={!on}>
                  <div>
                    <p>{b.how}</p>
                    <p className="brew-fact">
                      {b.grind}. Water at {b.temp.toLowerCase()}.
                    </p>
                    <div className="brew-calc">
                      <div className="stepper" role="group" aria-label="Cups to brew">
                        <button type="button" onClick={() => setCups((c) => Math.max(1, c - 1))} aria-label="One cup fewer">
                          −
                        </button>
                        <output>{cups}</output>
                        <button type="button" onClick={() => setCups((c) => Math.min(8, c + 1))} aria-label="One cup more">
                          +
                        </button>
                      </div>
                      <p className="num" aria-live="polite">
                        {cups} {cups === 1 ? "cup" : "cups"}: <strong>{dose} g</strong> of coffee, <strong>{water} g</strong> of water
                      </p>
                    </div>
                    {coffee && (
                      <TLink href={`/coffee/${coffee.slug}`} className="link" sheet={coffee.colors.ground}>
                        Brew it with {coffee.name}
                      </TLink>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
