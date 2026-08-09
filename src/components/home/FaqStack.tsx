import type { CSSProperties } from "react";
import { faqs } from "@/content/home";
import "@/styles/home/faq-stack.css";

/*
 * Good to know, as a stack of cards.
 *
 * Each question is a card in a coffee's colours (the last in white), held at the top of the screen
 * a little lower than the one before, so the tops of the older cards stay in view like a stack.
 * The final card carries all five bags in a row.
 */

/** the cards' colours: four coffees' fields, then sage and white, so no card is lost on the charcoal */
const CARDS = [
  { ground: "#9c1220", ink: "#ffffff", bag: "atok" },
  { ground: "#0f3d30", ink: "#ffffff", bag: "apo" },
  { ground: "#f2b632", ink: "#1e1c1b", bag: "kulaman" },
  { ground: "#ffd9dc", ink: "#9c1220", bag: "amadeo" },
  { ground: "#b5d1c5", ink: "#0f3d30", bag: "lipa" },
  { ground: "#ffffff", ink: "#9c1220", bag: null },
] as const;

export function FaqStack() {
  return (
    <section id="faq" className="stack" aria-labelledby="faq-title">
      <div className="stack-head field" data-field>
        <h2 id="faq-title" className="stack-title display" data-reveal>
          Good to know
        </h2>
        <p className="stack-intro" data-reveal style={{ "--i": 1 } as CSSProperties}>
          Six things people ask before their first bag, one card each.
        </p>
      </div>

      {faqs.map((item, i) => {
        const c = CARDS[i];
        return (
          <article
            className="card"
            key={item.q}
            data-field
            style={{ "--ground": c.ground, "--ink": c.ink, "--n": i } as CSSProperties}
            aria-labelledby={`card-q-${i}`}
          >
            <div className="card-inner">
              <h3 id={`card-q-${i}`} className="card-q" data-reveal>
                {item.q}
              </h3>
              <p className="card-a" data-reveal style={{ "--i": 1 } as CSSProperties}>
                {item.a}
              </p>
              {c.bag ? (
                <img className="card-bag" src={`/images/bags/${c.bag}-sm.webp`} alt="" width={500} height={750} loading="lazy" decoding="async" aria-hidden="true" />
              ) : (
                <img className="card-row" src="/images/row.webp" alt="" width={2000} height={900} loading="lazy" decoding="async" aria-hidden="true" />
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
