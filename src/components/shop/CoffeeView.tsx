"use client";

import { useEffect, useRef, useState } from "react";
import { AddToBag } from "@/components/cart/AddToBag";
import { TLink } from "@/components/TLink";
import { brewById } from "@/content/brew";
import { coffees, fieldStyle, grinds, sizes, type Coffee, type GrindId, type SizeId } from "@/content/coffees";
import { formatNumber, formatPeso } from "@/lib/format";
import { gsap } from "@/lib/scroll";
import { MAX_QTY, plans, unitPrice, type Plan } from "@/store/cart";
import { RoastClock } from "../home/RoastClock";
import { Spin } from "./Spin";
import "@/styles/shop/coffee.css";

const scales = [
  ["Body", "body"],
  ["Acidity", "acidity"],
  ["Sweetness", "sweetness"],
  ["Roast", "roastLevel"],
] as const;

export function CoffeeView({ coffee }: { coffee: Coffee }) {
  const [size, setSize] = useState<SizeId>("250");
  const [grind, setGrind] = useState<GrindId>("whole");
  const [qty, setQty] = useState(1);
  const [plan, setPlan] = useState<Plan>("once");
  const [cups, setCups] = useState(2);

  const price = unitPrice({ slug: coffee.slug, size, plan }) * qty;
  const brew = brewById(coffee.best);
  const water = brew.cup * cups;
  const dose = Math.round((water / brew.ratio) * 10) / 10;
  const next = coffees[(coffees.indexOf(coffee) + 1) % coffees.length];
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap
        .timeline({ defaults: { ease: "power4.out" }, delay: 0.25 })
        // the bag only moves: it is the page's main picture, so it is never hidden while it loads
        .fromTo(el.querySelector(".spin"), { yPercent: 16, rotate: 6 }, { yPercent: 0, rotate: 0, duration: 1.3 }, 0)
        .fromTo(el.querySelector(".coffee-name .l > span"), { yPercent: 108 }, { yPercent: 0, duration: 1.0 }, 0.1)
        .fromTo(el.querySelectorAll(".coffee-head > p, .buy > *"), { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.07 }, 0.35);
    });
    return () => mm.revert();
  }, []);

  return (
    <>
      <div ref={root} className="coffee field" style={fieldStyle(coffee)} data-field data-bar="clear">
        <div className="coffee-stage">
          <Spin slug={coffee.slug} name={coffee.name} scrollWith=".coffee-main" />
        </div>

        <div className="coffee-main">
          <header className="coffee-head">
            <h1 className="coffee-name display lines is-in" style={{ "--n": coffee.name.length } as React.CSSProperties}>
              <span className="l">
                <span>{coffee.name}</span>
              </span>
            </h1>
            <p className="lead coffee-line">{coffee.line}</p>
            <p>
              {coffee.species} from {coffee.place}, grown at {formatNumber(coffee.altitude)} metres.
            </p>
          </header>

          <form className="buy" onSubmit={(e) => e.preventDefault()} aria-label={`Buy ${coffee.name}`}>
            <fieldset>
              <legend>Size</legend>
              <div className="chips">
                {sizes.map((s) => (
                  <label className="chip" key={s.id}>
                    <input type="radio" name="size" value={s.id} checked={size === s.id} onChange={() => setSize(s.id)} />
                    <span>
                      {s.label} · {formatPeso(unitPrice({ slug: coffee.slug, size: s.id, plan }))}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>Grind</legend>
              <div className="chips">
                {grinds.map((g) => (
                  <label className="chip" key={g.id}>
                    <input type="radio" name="grind" value={g.id} checked={grind === g.id} onChange={() => setGrind(g.id)} />
                    <span>{g.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>How often</legend>
              <div className="chips">
                {plans.map((p) => (
                  <label className="chip" key={p.id}>
                    <input type="radio" name="plan" value={p.id} checked={plan === p.id} onChange={() => setPlan(p.id)} />
                    <span>{p.label}</span>
                  </label>
                ))}
              </div>
              <p className="small" aria-live="polite">
                {plan === "once"
                  ? "A standing order is 10% cheaper and can be stopped at any time."
                  : "10% off every bag. It goes into the roast on a Tuesday, and you can stop it at any time."}
              </p>
            </fieldset>
            <div className="buy-row">
              <div className="stepper stepper--ink" role="group" aria-label="How many bags">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="One bag fewer">
                  −
                </button>
                <output>{qty}</output>
                <button type="button" onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))} aria-label="One bag more">
                  +
                </button>
              </div>
              <AddToBag slugs={[coffee.slug]} size={size} grind={grind} qty={qty} plan={plan} label={`Add to bag · ${formatPeso(price)}`} />
            </div>
            <RoastClock className="small" />
          </form>

          <section className="taste" aria-label="How it tastes" data-reveal>
            <h2 className="coffee-sub">{coffee.notes.join(", ")}</h2>
            {scales.map(([label, key]) => (
              <div className="taste-row" key={key}>
                <span>{label}</span>
                <span className="taste-bar" role="img" aria-label={`${coffee[key]} out of 5`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <i key={n} data-on={n <= coffee[key]} style={{ "--k": n } as React.CSSProperties} />
                  ))}
                </span>
              </div>
            ))}
          </section>

          <section className="origin" aria-label="Where it comes from">
            <div className="origin-tile" data-reveal="mask">
              <div>
                <img
                  src={`/images/beans/${coffee.species.toLowerCase()}.webp`}
                  alt={`Roasted ${coffee.species.toLowerCase()} beans`}
                  width={960}
                  height={1200}
                  loading="lazy"
                />
              </div>
            </div>
            <p className="coffee-story" data-reveal>
              {coffee.story}
            </p>
          </section>

          <dl className="facts" data-reveal>
            <div>
              <dt>Species</dt>
              <dd>{coffee.species}</dd>
            </div>
            <div>
              <dt>Grown at</dt>
              <dd className="num">{formatNumber(coffee.altitude)} m</dd>
            </div>
            <div>
              <dt>Process</dt>
              <dd>{coffee.process}</dd>
            </div>
            <div>
              <dt>Roast</dt>
              <dd>{coffee.roast}</dd>
            </div>
            <div>
              <dt>Variety</dt>
              <dd>{coffee.speciesNote}</dd>
            </div>
            <div>
              <dt>Island</dt>
              <dd>{coffee.island}</dd>
            </div>
          </dl>

          <section className="nutrition" aria-labelledby="nutrition-title" data-reveal>
            <h2 id="nutrition-title" className="coffee-sub">
              Nutrition facts
            </h2>
            <p className="small">Serving size 15 g, one 250 ml cup. About {Math.floor(250 / 15)} servings in a 250 g bag.</p>
            <table>
              <caption className="sr">Amount per serving, brewed and black</caption>
              <tbody>
                <tr>
                  <th scope="row">Calories</th>
                  <td>2 kcal</td>
                </tr>
                <tr>
                  <th scope="row">Total fat</th>
                  <td>0 g</td>
                </tr>
                <tr>
                  <th scope="row">Sodium</th>
                  <td>5 mg</td>
                </tr>
                <tr>
                  <th scope="row">Total carbohydrates</th>
                  <td>0 g</td>
                </tr>
                <tr>
                  <th scope="row">Sugars</th>
                  <td>0 g</td>
                </tr>
                <tr>
                  <th scope="row">Protein</th>
                  <td>0 g</td>
                </tr>
                <tr>
                  <th scope="row">Caffeine</th>
                  <td>about {coffee.caffeine} mg</td>
                </tr>
              </tbody>
            </table>
            <p className="small">
              Ingredients: 100% roasted {coffee.species.toLowerCase()} coffee beans. Values are for black coffee; milk and sugar add to them.
            </p>
          </section>

          <section className="recipe" aria-labelledby="recipe-title" data-reveal>
            <h2 id="recipe-title">Best as {brew.name.toLowerCase()}</h2>
            <p className="coffee-story">{brew.how}</p>
            <div className="brew-calc">
              <div className="stepper stepper--ink" role="group" aria-label="Cups to brew">
                <button type="button" onClick={() => setCups((c) => Math.max(1, c - 1))} aria-label="One cup fewer">
                  −
                </button>
                <output>{cups}</output>
                <button type="button" onClick={() => setCups((c) => Math.min(8, c + 1))} aria-label="One cup more">
                  +
                </button>
              </div>
              <p className="num" aria-live="polite">
                {cups} {cups === 1 ? "cup" : "cups"}: <strong>{dose} g</strong> of coffee, <strong>{water} g</strong> of water, {brew.time}
              </p>
            </div>
          </section>
        </div>
      </div>

      <div className="coffee-band" data-field data-bar="clear" data-bar-ink="#ffffff">
        <img src="/images/beans/bed.webp" alt="Roasted coffee beans, seen close" width={1920} height={1080} loading="lazy" />
      </div>

      <TLink href={`/coffee/${next.slug}`} className="next field" style={fieldStyle(next)} sheet={next.colors.ground} data-field data-cursor="View">
        <span className="next-name display" style={{ "--n": next.name.length } as React.CSSProperties}>
          {next.name}
          <img src={`/images/bags/${next.slug}-sm.webp`} alt="" width={500} height={750} loading="lazy" />
        </span>
        <span className="next-say">
          {coffees.indexOf(next) === 0 ? "Back to the top of the mountain" : "Next down the mountain"}, at {formatNumber(next.altitude)} metres
        </span>
      </TLink>
    </>
  );
}
