import type { CSSProperties } from "react";
import { species } from "@/content/home";
import "@/styles/home/species.css";

/*
 * Four species, as a specimen plate.
 *
 * One bean of each species, modelled and rendered in Blender, turning about its long axis. Every
 * frame of all four was rendered by the same camera at the same distance, FRAME_MM wide, so the
 * beans keep their true sizes against one another and the ruler under them reads in millimetres.
 *
 * The four plates stack, and each shows its first frame.
 */
const FRAME_MM = 21;
const MAX_CAFFEINE = 2.5;
const frameSrc = (kind: string, f: number) => `/images/specimen/${kind}/${String(f).padStart(2, "0")}.webp`;

export function Species() {
  return (
    <section id="species" className="species" data-field aria-labelledby="species-title">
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
