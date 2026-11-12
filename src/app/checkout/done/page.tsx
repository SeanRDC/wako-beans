"use client";

import { useEffect, useState } from "react";
import { TLink } from "@/components/TLink";
import { coffeeBySlug, grindLabel, sizeLabel } from "@/content/coffees";
import type { Order } from "@/lib/checkout";
import { formatPeso } from "@/lib/format";
import { formatDay, nextRoast } from "@/lib/roast";
import { lineKey, linePrice, planLabel } from "@/store/cart";
import "@/styles/shop/done.css";

export default function Done() {
  const [order, setOrder] = useState<Order | null | undefined>(undefined);

  useEffect(() => {
    const saved = sessionStorage.getItem("wako-beans-order");
    setOrder(saved ? (JSON.parse(saved) as Order) : null);
  }, []);

  if (order === undefined) return <section className="done field" data-field aria-busy="true" />;

  if (!order) {
    return (
      <section className="plain field" data-field>
        <h1 className="display">No order here</h1>
        <p className="lead">An order is kept in the tab it was placed in, and there is none in this one.</p>
        <TLink href="/shop" className="button">
          See the five coffees
        </TLink>
      </section>
    );
  }

  const { roast, ships } = nextRoast(new Date(order.placed));
  const first = order.form.name.split(" ")[0];

  return (
    <section className="done field" data-field>
      <h1 className="display lines is-in">
        <span className="l">
          <span>It's in,</span>
        </span>
        <span className="l">
          <span>{first.length <= 10 ? first : "thank you"}</span>
        </span>
      </h1>

      <div className="done-say">
        <p className="lead">
          Order <span className="num">{order.id}</span> goes into the roast on {formatDay(roast)} and would leave for {order.form.city} on {formatDay(ships)}.
        </p>
        <p>A confirmation would go to {order.form.email}. This is a portfolio concept, so nothing was charged and nothing will ship.</p>
        <TLink href="/" className="button">
          Back to the top of the hill
        </TLink>
      </div>

      <div className="done-list" aria-label="What you ordered">
        {order.lines.map((line) => {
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
        {order.discount > 0 && (
          <div className="sum">
            <span>The whole hill, all five together</span>
            <span className="num">−{formatPeso(order.discount)}</span>
          </div>
        )}
        <div className="sum">
          <span>Shipping</span>
          <span className="num">{order.shipping ? formatPeso(order.shipping) : "Free"}</span>
        </div>
        <div className="sum sum--total">
          <span>Total</span>
          <span className="num">{formatPeso(order.total)}</span>
        </div>
      </div>
    </section>
  );
}
