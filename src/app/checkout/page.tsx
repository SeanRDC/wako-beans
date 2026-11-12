"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { RoastClock } from "@/components/home/RoastClock";
import { coffeeBySlug, grindLabel, sizeLabel } from "@/content/coffees";
import { orderId, payments, provinces, validate, type Order, type OrderErrors } from "@/lib/checkout";
import { formatPeso } from "@/lib/format";
import { leave } from "@/lib/transition";
import { lineKey, linePrice, planLabel, totals, useCart } from "@/store/cart";
import "@/styles/shop/checkout.css";

const fields = [
  { name: "name", label: "Full name", type: "text", auto: "name", wide: true },
  { name: "email", label: "Email", type: "email", auto: "email", wide: false },
  { name: "phone", label: "Mobile number", type: "tel", auto: "tel", wide: false },
] as const;

export default function Checkout() {
  const router = useRouter();
  const lines = useCart((s) => s.lines);
  const clear = useCart((s) => s.clear);
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<OrderErrors>({});
  const [sending, setSending] = useState(false);
  const { subtotal, discount, shipping, total } = totals(lines);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const result = validate(values);
    if (!result.ok) {
      setErrors(result.errors);
      const first = Object.keys(result.errors)[0];
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    setSending(true);
    const order: Order = { id: orderId(), placed: new Date().toISOString(), form: result.data, lines, subtotal, discount, shipping, total };
    sessionStorage.setItem("wako-beans-order", JSON.stringify(order));
    leave(() => {
      router.push("/checkout/done");
      clear();
    }, "#9c1220");
  }

  const text = (name: string, label: string, type: string, auto: string, wide: boolean, extra?: Record<string, string>) => {
    const error = errors[name as keyof OrderErrors];
    return (
      <div className={`fieldrow${wide ? " fieldrow--wide" : ""}`} data-bad={Boolean(error)} key={name}>
        <label htmlFor={name}>{label}</label>
        <input id={name} name={name} type={type} autoComplete={auto} aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined} {...extra} />
        {error && (
          <p className="error" id={`${name}-error`}>
            {error}
          </p>
        )}
      </div>
    );
  };

  return (
    <section className="checkout field" data-field>
      <h1 className="display">Check out</h1>

      <form ref={form} className="checkout-form" onSubmit={submit} noValidate>
        <p className="checkout-note">Wako Beans is a portfolio concept. Nothing here is charged or shipped, so there is no card form: fill it in and see the order through.</p>

        <fieldset>
          <legend>Who it's for</legend>
          {fields.map((f) => text(f.name, f.label, f.type, f.auto, f.wide))}
        </fieldset>

        <fieldset>
          <legend>Where it goes</legend>
          {text("address", "House number and street", "text", "street-address", true)}
          {text("city", "City or town", "text", "address-level2", false)}
          <div className="fieldrow" data-bad={Boolean(errors.province)}>
            <label htmlFor="province">Province</label>
            <select id="province" name="province" defaultValue="" autoComplete="address-level1" aria-invalid={Boolean(errors.province)}>
              <option value="" disabled>
                Choose one
              </option>
              {provinces.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
            {errors.province && <p className="error">{errors.province}</p>}
          </div>
          {text("postal", "Postal code", "text", "postal-code", false, { inputMode: "numeric", maxLength: "4" })}
        </fieldset>

        <fieldset>
          <legend>How you'd pay</legend>
          <div className="pay">
            {payments.map((p, i) => (
              <label key={p.id}>
                <input type="radio" name="payment" value={p.id} defaultChecked={i === 0} />
                {p.label}
              </label>
            ))}
          </div>
        </fieldset>

        <button type="submit" className="button" disabled={sending}>
          {sending ? "Placing your order" : `Place the order · ${formatPeso(total)}`}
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
