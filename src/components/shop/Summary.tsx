import { coffeeBySlug, grindLabel, sizeLabel } from "@/content/coffees";
import { formatPeso } from "@/lib/format";
import { lineKey, linePrice, planLabel, type Line } from "@/store/cart";

type Props = { lines: Line[]; discount: number; shipping: number; total: number };

/** The lines of an order and its sums, as shown at checkout, on the confirmation and in past orders. */
export function Summary({ lines, discount, shipping, total }: Props) {
  return (
    <>
      {lines.map((line) => {
        const coffee = coffeeBySlug(line.slug);
        if (!coffee) return null;
        return (
          <div className="sum" key={lineKey(line)}>
            <span>
              {line.qty} × {coffee.name}, {sizeLabel(line.size)}, {grindLabel(line.grind).toLowerCase()}
              {line.plan && line.plan !== "once" ? `, ${planLabel(line).toLowerCase()}` : ""}
            </span>
            <span className="num">{formatPeso(linePrice(line))}</span>
          </div>
        );
      })}
      {discount > 0 && (
        <div className="sum">
          <span>The whole hill, all five together</span>
          <span className="num">−{formatPeso(discount)}</span>
        </div>
      )}
      <div className="sum">
        <span>Shipping</span>
        <span className="num">{shipping ? formatPeso(shipping) : "Free"}</span>
      </div>
      <div className="sum sum--total">
        <span>Total</span>
        <span className="num">{formatPeso(total)}</span>
      </div>
    </>
  );
}
