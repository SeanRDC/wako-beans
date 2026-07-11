import { TLink } from "@/components/TLink";

export default function NotFound() {
  return (
    <section className="plain field" data-field>
      <h1 className="display">Off the map</h1>
      <p className="lead">There is no page at this address. The five coffees are all still where you left them.</p>
      <TLink href="/shop" className="button">
        See the five coffees
      </TLink>
    </section>
  );
}
