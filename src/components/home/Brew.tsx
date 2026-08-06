"use client";

import { useState } from "react";
import { brews } from "@/content/brew";
import { coffees } from "@/content/coffees";
import "@/styles/home/brew.css";

/**
 * Pick a brewer: the row opens with its recipe, the bag beside it changes to the
 * coffee we would brew that way, and the cups stepper works out the dose.
 */
export function Brew() {
  const [open, setOpen] = useState(0);
  const [cups, setCups] = useState(2);

  const brew = brews[open];
  const water = brew.cup * cups;
  const dose = Math.round((water / brew.ratio) * 10) / 10;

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
        <h2 id="brew-title" className="head">
          Pick your brewer
        </h2>
        <ul className="brew-list">
          {brews.map((b, i) => {
            const on = i === open;
            return (
              <li className="brew-row" key={b.id} data-on={on} data-reveal style={{ "--i": i } as React.CSSProperties}>
                <button
                  type="button"
                  className="brew-name"
                  aria-expanded={on}
                  aria-controls={`brew-${b.id}`}
                  onMouseEnter={() => setOpen(i)}
                  onFocus={() => setOpen(i)}
                  onClick={() => setOpen(i)}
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
