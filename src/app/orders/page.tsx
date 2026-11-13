"use client";

import { Summary } from "@/components/shop/Summary";
import { TLink } from "@/components/TLink";
import { useOrders } from "@/lib/orders";
import { formatDay } from "@/lib/roast";
import "@/styles/shop/done.css";

/** Every order placed in this browser, newest first. */
export default function Orders() {
  const orders = useOrders();

  if (orders === undefined) return <section className="plain field" data-field aria-busy="true" />;

  if (orders.length === 0) {
    return (
      <section className="plain field" data-field>
        <h1 className="display">No orders yet</h1>
        <p className="lead">Orders you place in this browser are listed here.</p>
        <TLink href="/shop" className="button">
          See the five coffees
        </TLink>
      </section>
    );
  }

  return (
    <section className="orders field" data-field>
      <h1 className="display">Your orders</h1>
      {orders.map((order) => (
        <article className="order" key={order.id}>
          <header>
            <h2 className="order-id num">{order.id}</h2>
            <p>
              Placed on {formatDay(new Date(order.placed))}, for {order.form.name} in {order.form.city}
            </p>
            <TLink href={`/checkout/done?order=${order.id}`} className="link">
              Open this order
            </TLink>
          </header>
          <div className="done-list">
            <Summary lines={order.lines} discount={order.discount ?? 0} shipping={order.shipping} total={order.total} />
          </div>
        </article>
      ))}
    </section>
  );
}
