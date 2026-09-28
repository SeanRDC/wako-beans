"use client";

import { RoastClock } from "@/components/home/RoastClock";
import { coffeeBySlug, grindLabel, sizeLabel } from "@/content/coffees";
import { provinces } from "@/lib/checkout";
import { formatPeso } from "@/lib/format";
import { lineKey, linePrice, planLabel, totals, useCart } from "@/store/cart";
import "@/styles/shop/checkout.css";

const fields = [
  { name: "name", label: "Full name", type: "text", auto: "name", wide: true },
  { name: "email", label: "Email", type: "email", auto: "email", wide: false },
  { name: "phone", label: "Mobile number", type: "tel", auto: "tel", wide: false },
] as const;

export default function Checkout() {
  const lines = useCart((s) => s.lines);
  const { discount, shipping, total } = totals(lines);

  const text = (name: string, label: string, type: string, auto: string, wide: boolean, extra?: Record<string, string>) => {
    return (
      <div className={`fieldrow${wide ? " fieldrow--wide" : ""}`} key={name}>
        <label htmlFor={name}>{label}</label>
        <input id={name} name={name} type={type} autoComplete={auto} {...extra} />
      </div>
    );
  };

  return (
    <section className="checkout field" data-field>
      <h1 className="display">Check out</h1>

      <form className="checkout-form" onSubmit={(e) => e.preventDefault()}>
        <fieldset>
          <legend>Who it's for</legend>
          {fields.map((f) => text(f.name, f.label, f.type, f.auto, f.wide))}
        </fieldset>

        <fieldset>
          <legend>Where it goes</legend>
          {text("address", "House number and street", "text", "street-address", true)}
          {text("city", "City or town", "text", "address-level2", false)}
          <div className="fieldrow">
            <label htmlFor="province">Province</label>
            <select id="province" name="province" defaultValue="" autoComplete="address-level1">
              <option value="" disabled>
                Choose one
              </option>
              {provinces.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
          {text("postal", "Postal code", "text", "postal-code", false, { inputMode: "numeric", maxLength: "4" })}
        </fieldset>

        <button type="submit" className="button">
          Place the order · {formatPeso(total)}
        </button>
      </form>

      <aside className="checkout-side" aria-label="Your order">
        <h2>Your order</h2>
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
        <RoastClock className="small" />
      </aside>
    </section>
  );
}
