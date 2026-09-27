"use client";

import { provinces } from "@/lib/checkout";
import "@/styles/shop/checkout.css";

const fields = [
  { name: "name", label: "Full name", type: "text", auto: "name", wide: true },
  { name: "email", label: "Email", type: "email", auto: "email", wide: false },
  { name: "phone", label: "Mobile number", type: "tel", auto: "tel", wide: false },
] as const;

export default function Checkout() {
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
          Place the order
        </button>
      </form>
    </section>
  );
}
