import { AddToBag } from "@/components/cart/AddToBag";
import { coffees } from "@/content/coffees";
import { formatPeso } from "@/lib/format";
import { RoastClock } from "./RoastClock";
import "@/styles/home/closing.css";

const setPrice = coffees.reduce((sum, c) => sum + c.price, 0);

/** The last picture: all five in a row, stepping down, and one button for the whole shelf. */
export function Closing() {
  return (
    <section className="closing field" data-field aria-labelledby="closing-title">
      <div className="closing-media">
        <img
          className="closing-img"
          src="/images/row.webp"
          alt="The five Wako Beans bags standing in a row, from Atok at 1,800 metres down to Lipa at 310"
          width={2000}
          height={900}
          loading="lazy"
        />
      </div>
      <h2 id="closing-title" className="head">
        Take the whole hill
      </h2>
      <div className="closing-text">
        <p data-reveal>
          One bag of each, 250 g apiece: four species and 1,490 metres between the first cup and the last.
        </p>
        <div data-reveal style={{ "--i": 1 } as React.CSSProperties}>
          <RoastClock />
        </div>
        <div data-reveal style={{ "--i": 2 } as React.CSSProperties}>
          <AddToBag slugs={coffees.map((c) => c.slug)} label={`Add all five · ${formatPeso(setPrice)}`} />
        </div>
      </div>
    </section>
  );
}
