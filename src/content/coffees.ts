import type { CSSProperties } from "react";
import data from "./coffees.json";

export type Colors = {
  ground: string;
  ink: string;
  soft: string;
  bag: string;
  print: string;
  button: string;
  buttonInk: string;
};

export type Coffee = {
  slug: string;
  name: string;
  species: string;
  speciesNote: string;
  place: string;
  island: string;
  altitude: number;
  process: string;
  roast: string;
  roastLevel: number;
  notes: string[];
  price: number;
  line: string;
  story: string;
  body: number;
  acidity: number;
  sweetness: number;
  best: string;
  /** mg in one 15 g serving, approximate */
  caffeine: number;
  colors: Colors;
};

/** Highest farm first: the order of the home page's descent. */
export const coffees: Coffee[] = data;

export const coffeeBySlug = (slug: string) => coffees.find((c) => c.slug === slug);

export const sizes = [
  { id: "250", label: "250 g", grams: 250, factor: 1 },
  { id: "500", label: "500 g", grams: 500, factor: 1.9 },
  { id: "1000", label: "1 kg", grams: 1000, factor: 3.6 },
] as const;

export const grinds = [
  { id: "whole", label: "Whole bean" },
  { id: "filter", label: "Filter" },
  { id: "press", label: "French press" },
  { id: "moka", label: "Moka pot" },
  { id: "espresso", label: "Espresso" },
] as const;

export type SizeId = (typeof sizes)[number]["id"];
export type GrindId = (typeof grinds)[number]["id"];

export const sizeLabel = (id: SizeId) => sizes.find((s) => s.id === id)?.label ?? id;
export const grindLabel = (id: GrindId) => grinds.find((g) => g.id === id)?.label ?? id;

/** Price of one bag in pesos, rounded to the nearest ten. */
export function priceOf(coffee: Coffee, size: SizeId) {
  const factor = sizes.find((s) => s.id === size)?.factor ?? 1;
  return Math.round((coffee.price * factor) / 10) * 10;
}

/** CSS custom properties that paint a block in a coffee's own colours. */
export function fieldStyle(coffee: Coffee): CSSProperties {
  const c = coffee.colors;
  return {
    "--ground": c.ground,
    "--ink": c.ink,
    "--soft": c.soft,
    "--button": c.button,
    "--button-ink": c.buttonInk,
  } as CSSProperties;
}
