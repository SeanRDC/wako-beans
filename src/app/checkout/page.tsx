"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { RoastClock } from "@/components/home/RoastClock";
import { TLink } from "@/components/TLink";
import { Summary } from "@/components/shop/Summary";
import { orderId, payments, provinces, validate, type Order, type OrderErrors } from "@/lib/checkout";
import { formatPeso } from "@/lib/format";
import { saveOrder } from "@/lib/orders";
import { leave } from "@/lib/transition";
import { totals, useCart } from "@/store/cart";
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
  const { subtotal, discount, shipping, total, count } = totals(lines);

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
    saveOrder(order);
    leave(() => {
      router.push(`/checkout/done?order=${order.id}`);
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

  if (count === 0 && !sending) {
    return (
      <section className="plain field checkout" data-field style={{ display: "grid" }}>
        <h1 className="display" style={{ gridColumn: "1 / -1" }}>
          Your bag is empty
        </h1>
        <p className="lead" style={{ gridColumn: "1 / -1" }}>
          Add a coffee or two and come back.
        </p>
        <TLink href="/shop" className="button" style={{ gridColumn: "1 / -1", justifySelf: "start" }}>
          See the five coffees
        </TLink>
      </section>
    );
  }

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
        <Summary lines={lines} discount={discount} shipping={shipping} total={total} />
        <RoastClock className="small" />
      </aside>
    </section>
  );
}
