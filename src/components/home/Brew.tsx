"use client";

import { useState } from "react";
import { brews } from "@/content/brew";
import "@/styles/home/brew.css";

/**
 * Pick a brewer: the row opens with its recipe.
 */
export function Brew() {
  const [open, setOpen] = useState(0);


  return (
    <section id="brew" className="brew field" data-field aria-labelledby="brew-title">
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
