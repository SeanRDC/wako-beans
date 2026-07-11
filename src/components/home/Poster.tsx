import { coffees, fieldStyle } from "@/content/coffees";
import { formatNumber } from "@/lib/format";
import "@/styles/home/poster.css";

const TITLE = ["Wako", "Beans"];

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
 * The poster: five sheets of colour, one for each coffee, highest farm first.
 */
export function Poster() {
  return (
    <section className="poster" aria-label="The five coffees, from the highest farm to the lowest">
      <div className="poster-stage">
        {coffees.map((coffee, i) => (
          <article className="panel" key={coffee.slug} style={fieldStyle(coffee)} data-field data-bar="clear">
            <Title first={i === 0} />

            <div className="panel-bagw">
              <img
                className="panel-bag"
                src={`/images/bags/${coffee.slug}.webp`}
                alt={`A 250 g bag of ${coffee.name}, ${coffee.species.toLowerCase()} coffee from ${coffee.place}`}
                width={1000}
                height={1500}
                fetchPriority={i === 0 ? "high" : "low"}
                decoding={i === 0 ? "sync" : "async"}
              />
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
          </article>
        ))}
      </div>
    </section>
  );
}
