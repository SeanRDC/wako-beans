import { fieldStyle, type Coffee } from "@/content/coffees";
import { formatNumber } from "@/lib/format";
import { Spin } from "./Spin";
import "@/styles/shop/coffee.css";

export function CoffeeView({ coffee }: { coffee: Coffee }) {
  return (
    <>
      <div className="coffee field" style={fieldStyle(coffee)} data-field data-bar="clear">
        <div className="coffee-stage">
          <Spin slug={coffee.slug} name={coffee.name} />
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
        </div>
      </div>
    </>
  );
}
