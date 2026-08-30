import type { Metadata } from "next";
import { RoastClock } from "@/components/home/RoastClock";
import { Bands } from "@/components/shop/Bands";

export const metadata: Metadata = {
  title: "Shop the five coffees",
  description: "Atok, Apo, Kulaman, Amadeo and Lipa: five Philippine coffees in 250 g, 500 g and 1 kg bags, roasted to order every Tuesday.",
};

export default function Shop() {
  return (
    <>
      <section className="page-top shop-top field" data-field data-bar="clear">
        <h1 className="shop-title display lines is-in">
          <span className="l">
            <span>Five</span>
          </span>
          <span className="l">
            <span>coffees</span>
          </span>
        </h1>
        <div className="shop-say">
          <p>From 1,800 metres down to 310. Every bag is roasted to order, whole bean or ground for your brewer.</p>
          <RoastClock />
        </div>
      </section>
      <Bands />
    </>
  );
}
