import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CoffeeView } from "@/components/shop/CoffeeView";
import { coffeeBySlug, coffees } from "@/content/coffees";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return coffees.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const coffee = coffeeBySlug(slug);
  if (!coffee) return {};
  return {
    title: `${coffee.name}, ${coffee.species.toLowerCase()} from ${coffee.place}`,
    description: coffee.line,
  };
}

export default async function CoffeePage({ params }: Props) {
  const { slug } = await params;
  const coffee = coffeeBySlug(slug);
  if (!coffee) notFound();
  return <CoffeeView key={coffee.slug} coffee={coffee} />;
}
