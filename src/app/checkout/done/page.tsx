"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Summary } from "@/components/shop/Summary";
import { TLink } from "@/components/TLink";
import type { Order } from "@/lib/checkout";
import { useOrders } from "@/lib/orders";
import { formatDay, nextRoast } from "@/lib/roast";
import "@/styles/shop/done.css";

function Confirmation() {
  const orders = useOrders();
  const wanted = useSearchParams().get("order");
  const [order, setOrder] = useState<Order | null | undefined>(undefined);

  // a named order, or the newest one when the address names none
  useEffect(() => {
    if (orders) setOrder((wanted ? orders.find((o) => o.id === wanted) : orders[0]) ?? null);
  }, [orders, wanted]);

  if (order === undefined) return <section className="done field" data-field aria-busy="true" />;

  if (!order) {
    return (
      <section className="plain field" data-field>
        <h1 className="display">No order here</h1>
        <p className="lead">Orders are kept in the browser they were placed in, and this one isn't in it.</p>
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
        <TLink href="/orders" className="link">
          All your orders
        </TLink>
      </div>

      <div className="done-list" aria-label="What you ordered">
        <Summary lines={order.lines} discount={order.discount ?? 0} shipping={order.shipping} total={order.total} />
      </div>
    </section>
  );
}

export default function Done() {
  return (
    <Suspense fallback={<section className="done field" data-field aria-busy="true" />}>
      <Confirmation />
    </Suspense>
  );
}
